// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {
  releaseArrowPayloadPages,
  takeArrowTableRows,
  type ArrowPayloadPage
} from '@math.gl/core/arrow';
import {Table, type Schema} from 'apache-arrow';
import {
  bindArrowJoinKeys,
  gatherArrowJoin,
  makeArrowJoinSchema,
  normalizeJoinKey,
  type ArrowQueryJoin
} from './relational-query';
import type {ArrowSQLSpillOptions} from './arrow-sql-spill-sort';
import type {ArrowExpressionValue} from './types';

/** Left and right key bindings and the qualified output prefix. */
type SpilledJoin = Omit<ArrowQueryJoin, 'table'>;

/**
 * Hashes input streams into spill pages and joins one pair of pages at a time.
 * Left, semi, and anti results track matches across the full right partition.
 * @internal
 */
export async function* joinSpilledArrowBatches(
  left: AsyncIterable<Table>,
  right: AsyncIterable<Table>,
  leftSchema: Schema,
  rightSchema: Schema,
  join: SpilledJoin,
  options: ArrowSQLSpillOptions,
  signal?: AbortSignal
): AsyncGenerator<Table> {
  /** Schema-only inputs bind compatible key types before opening either stream. */
  const emptyLeft = new Table(leftSchema, []);
  /** Provides right schema even when the right stream yields no batches. */
  const emptyRight = new Table(rightSchema, []);
  bindArrowJoinKeys(emptyLeft, emptyRight, join.left, join.right);
  /** Existence joins publish only the original left fields. */
  const existence = join.type === 'semi' || join.type === 'anti';
  /** Matched and unmatched payloads share the declared right nullability. */
  const schema = existence
    ? leftSchema
    : makeArrowJoinSchema(emptyLeft, emptyRight, join.rightPrefix, join.type === 'left');
  /** Bounds host payload pages and result chunks. */
  const {spill, pageRows, partitions = 16} = options;
  /** Tracks each committed page until retirement. */
  const live = new Set<ArrowPayloadPage>();
  /** Reads one stream and writes bounded key-partitioned payload pages. */
  const partition = async (input: AsyncIterable<Table>, name: string) => {
    /** Page order is stable within each partition. */
    const output = Array.from({length: partitions}, () => [] as ArrowPayloadPage[]);
    for await (const batch of input) {
      for (let first = 0; first < batch.numRows; first += pageRows) {
        signal?.throwIfAborted();
        /** Slice before allocating temporary partition row IDs. */
        const page = batch.slice(first, first + pageRows);
        /** Logical key access works with independent Arrow dictionary encodings. */
        const key = page.getChild(name)!;
        /** Each row enters exactly one hash partition. */
        const buckets = Array.from({length: partitions}, () => [] as number[]);
        for (let row = 0; row < page.numRows; row++) {
          /** The same scalar normalization is used in the CPU hash probe. */
          const hash = hashArrowJoinKey(normalizeJoinKey(key.get(row)));
          buckets[hash % partitions]!.push(row);
        }
        for (const [index, rows] of buckets.entries()) {
          if (!rows.length) continue;
          signal?.throwIfAborted();
          /** Own a compact copy so the source batch can be released. */
          const handle = await spill.write(takeArrowTableRows(page, Int32Array.from(rows)));
          live.add(handle);
          output[index]!.push(handle);
        }
      }
    }
    return output;
  };

  try {
    /** Build partition handles without retaining their Arrow buffers. */
    const leftPartitions = await partition(left, join.left);
    /** Matching values hash to the same partition on both sides. */
    const rightPartitions = await partition(right, join.right);
    for (const [index, leftPages] of leftPartitions.entries()) {
      /** Probe only pages in the matching right partition. */
      const rightPages = rightPartitions[index]!;
      for (const handle of leftPages) {
        signal?.throwIfAborted();
        /** Keep a single left page resident while scanning the right pages. */
        const leftPage = await handle.read();
        /** Match state persists for left-outer and existence semantics. */
        const matched = new Uint8Array(leftPage.numRows);
        for (const rightHandle of rightPages) {
          signal?.throwIfAborted();
          /** Load the right page for this probe and release it before the next. */
          const rightPage = await rightHandle.read();
          /** Bind the actual page vectors after reading their logical keys. */
          const {leftKey, rightKey} = bindArrowJoinKeys(leftPage, rightPage, join.left, join.right);
          /** Single-page CPU hash index keeps duplicate right rows in their source order. */
          const matches = new Map<ArrowExpressionValue, number[]>();
          for (let row = 0; row < rightPage.numRows; row++) {
            /** Null and NaN keys never produce matches. */
            const key = normalizeJoinKey(rightKey.get(row));
            if (key === null || Number.isNaN(key)) continue;
            /** Local right candidate IDs for this exact normalized key. */
            const candidates = matches.get(key);
            if (candidates) candidates.push(row);
            else matches.set(key, [row]);
          }
          /** Pair chunks are bounded even for one heavily repeated key. */
          let leftRows: number[] = [];
          /** Right page-local identities parallel to leftRows. */
          let rightRows: number[] = [];
          for (let row = 0; row < leftPage.numRows; row++) {
            signal?.throwIfAborted();
            /** Null and NaN cannot occur in the right hash map. */
            const candidates = matches.get(normalizeJoinKey(leftKey.get(row)));
            if (!candidates) continue;
            matched[row] = 1;
            if (existence) continue;
            for (const rightRow of candidates) {
              leftRows.push(row);
              rightRows.push(rightRow);
              if (leftRows.length === pageRows) {
                yield gatherArrowJoin(leftPage, rightPage, leftRows, rightRows, schema);
                signal?.throwIfAborted();
                leftRows = [];
                rightRows = [];
              }
            }
          }
          if (leftRows.length)
            yield gatherArrowJoin(leftPage, rightPage, leftRows, rightRows, schema);
        }
        if (join.type === 'left' || existence) {
          signal?.throwIfAborted();
          /** Emitted only after every potentially matching right page was processed. */
          const rows: number[] = [];
          for (let row = 0; row < matched.length; row++) {
            if (Boolean(matched[row]) === (join.type === 'semi')) rows.push(row);
          }
          if (rows.length) {
            yield existence
              ? takeArrowTableRows(leftPage, Int32Array.from(rows))
              : gatherArrowJoin(leftPage, emptyRight, rows, Array(rows.length).fill(-1), schema);
          }
        }
        await releaseArrowPayloadPages([handle], live);
      }
      await releaseArrowPayloadPages(rightPages, live);
    }
  } finally {
    await releaseArrowPayloadPages(live, live);
  }
}

/** Hashes exact normalized scalar keys without narrowing bigint values. */
function hashArrowJoinKey(value: ArrowExpressionValue): number {
  /** Include the scalar category so numeric and textual representations remain separate. */
  const text = typeof value + ':' + String(value);
  /** FNV-1a over UTF-16 code units. Exact equality is checked after hashing. */
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++)
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  return hash >>> 0;
}
