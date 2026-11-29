// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {
  releaseArrowPayloadPages,
  takeArrowTableRows,
  type ArrowPayloadPage,
  type ArrowPayloadSpill
} from '@math.gl/core/arrow';
import {Table} from 'apache-arrow';
import {
  bindArrowOrderKeys,
  compareArrowOrderRows,
  orderArrowTable,
  type ArrowQueryOrder
} from './relational-query';

/** Bounds a spilled CPU Arrow SQL plan independently of producer batch sizes. */
export type ArrowSQLSpillOptions = {
  /** Storage for input and sorted Arrow payload pages. */
  spill: ArrowPayloadSpill;
  /** Maximum input, output, or intermediate page rows. */
  pageRows: number;
  /** Maximum number of input pages in a sort merge. Defaults to eight. */
  mergeFanIn?: number;
  /** Number of hash partitions for equality joins. Defaults to sixteen. */
  partitions?: number;
};

/** Checks the common page and executor limits before opening any streams. @internal */
export function validateArrowSQLSpillOptions(options: ArrowSQLSpillOptions): void {
  for (const [key, value, minimum] of [
    ['pageRows', options.pageRows, 1],
    ['mergeFanIn', options.mergeFanIn ?? 8, 2],
    ['partitions', options.partitions ?? 16, 1]
  ] as const) {
    if (!Number.isSafeInteger(value) || value < minimum || value > 0x7fffffff)
      throw new Error('Invalid Arrow SQL spill ' + key);
  }
}

/** Stored handle and independent row extent for read validation. */
type StoredPage = {
  /** Owned storage handle for one sorted run page. */
  handle: ArrowPayloadPage;
  /** Number of stored rows, checked on every read. */
  rows: number;
};
/** Pages in the stable order produced by a run. */
type StoredRun = StoredPage[];
/** One active page and logical position in a sorted run. */
type PayloadCursor = {
  /** Complete page list for the current run. */
  run: StoredRun;
  /** Original run position used to break equal-key ties. */
  ordinal: number;
  /** First page still on disk. */
  nextPage: number;
  /** Current row within the resident page. */
  row: number;
  /** The single resident page for this run. */
  table: Table;
  /** Logical key vectors for the resident page. */
  keys: ReturnType<typeof bindArrowOrderKeys>;
};

/** Builds and merges stable CPU sort runs without retaining the complete input. @internal */
export async function* orderSpilledArrowBatches(
  batches: AsyncIterable<Table>,
  keys: () => readonly ArrowQueryOrder[],
  options: ArrowSQLSpillOptions,
  offset: number,
  limit: number | undefined,
  signal?: AbortSignal
): AsyncGenerator<Table> {
  /** Bound each sort run, on-disk page, and published chunk to this size. */
  const {spill, pageRows, mergeFanIn = 8} = options;
  /** Only rows that could reach the global page survive intermediate merges. */
  const needed = limit === undefined ? Infinity : offset + limit;
  /** Includes pages produced before an error or cancellation. */
  const live = new Set<ArrowPayloadPage>();
  /** Current merge level in source order. */
  let runs: StoredRun[] = [];
  /** Commits one page and records ownership. */
  const store = async (table: Table): Promise<StoredPage> => {
    signal?.throwIfAborted();
    /** Page handle stays live until the run is superseded or closes. */
    const handle = await spill.write(table);
    live.add(handle);
    return {handle, rows: table.numRows};
  };

  try {
    for await (const batch of batches) {
      signal?.throwIfAborted();
      for (let first = 0; first < batch.numRows; first += pageRows) {
        /** Sorting reads only one bounded part of this source batch. */
        const input = batch.slice(first, first + pageRows);
        /** Resident and spilled SQL use the same logical scalar ordering. */
        const sorted = orderArrowTable(input, keys(), 0, Math.min(input.numRows, needed), signal);
        if (sorted.numRows) runs.push([await store(sorted)]);
      }
    }
    while (runs.length > mergeFanIn) {
      /** Completed groups in original order, preserving ties across levels. */
      const merged: StoredRun[] = [];
      for (let first = 0; first < runs.length; first += mergeFanIn) {
        /** One merge can open at most mergeFanIn input pages. */
        const group = runs.slice(first, first + mergeFanIn);
        if (group.length === 1) {
          merged.push(group[0]!);
          continue;
        }
        /** Output pages replace their input groups after committing. */
        const pages: StoredRun = [];
        for await (const table of mergePayloadRuns(group, keys(), pageRows, 0, needed, signal))
          pages.push(await store(table));
        await releaseArrowPayloadPages(
          group.flat().map(page => page.handle),
          live
        );
        merged.push(pages);
      }
      runs = merged;
    }
    yield* mergePayloadRuns(runs, keys(), pageRows, offset, limit ?? Infinity, signal);
  } finally {
    await releaseArrowPayloadPages(live, live);
  }
}

/** Reads and checks a page before installing it as the current run head. */
async function loadPayloadPage(
  page: StoredPage,
  keys: readonly ArrowQueryOrder[],
  signal?: AbortSignal
) {
  signal?.throwIfAborted();
  /** Only this page is loaded from the backing store. */
  const table = await page.handle.read();
  signal?.throwIfAborted();
  if (table.numRows !== page.rows) throw new Error('Unexpected Arrow SQL spill page length');
  return {table, keys: bindArrowOrderKeys(table, keys)};
}

/** Merges a bounded group without retaining Arrow buffers after their page is consumed. */
async function* mergePayloadRuns(
  runs: readonly StoredRun[],
  keys: readonly ArrowQueryOrder[],
  outputRows: number,
  offset: number,
  limit: number,
  signal?: AbortSignal
): AsyncGenerator<Table> {
  /** Holds one resident cursor for every run in this merge. */
  const heap: PayloadCursor[] = [];
  /** Compares logical values and uses source-run order for ties. */
  const compare = (left: PayloadCursor, right: PayloadCursor) =>
    compareArrowOrderRows(left.keys, left.row, right.keys, right.row) ||
    left.ordinal - right.ordinal;
  for (const [ordinal, run] of runs.entries()) {
    /** First page of this active run. */
    const page = await loadPayloadPage(run[0]!, keys, signal);
    pushSortCursor(heap, {...page, run, ordinal, nextPage: 1, row: 0}, compare);
  }

  /** Rows remaining before output begins. */
  let skipped = offset;
  /** Rows still eligible for output after the global offset. */
  let remaining = limit;
  /** Count of copied or pending rows in the current output chunk. */
  let size = 0;
  /** Compact fragments in exact output order. */
  let output: Table[] = [];
  // Copy only the selected contiguous span when switching pages or runs. The copy lets the
  // page be reclaimed without pinning its unrelated rows in a table retained by the consumer.
  /** Consecutive selection from one loaded page awaiting a single gather. */
  let pending: {table: Table; first: number; length: number} | undefined;
  /** Copies the pending span before its original page can leave memory. */
  const flush = () => {
    if (!pending) return;
    /** Extent of the pending contiguous selection. */
    const {table, first, length} = pending;
    output.push(
      takeArrowTableRows(
        table,
        Int32Array.from({length}, (_, index) => first + index)
      )
    );
    pending = undefined;
  };
  /** Publishes the current chunk and resets its staging state. */
  const takeOutput = () => {
    flush();
    /** Combines compact Arrow record batches without copying payloads again. */
    const table = new Table(
      output[0]!.schema,
      output.flatMap(piece => piece.batches)
    );
    output = [];
    size = 0;
    return table;
  };
  while (heap.length && remaining) {
    signal?.throwIfAborted();
    /** Smallest remaining row in the active runs. */
    const cursor = heap[0]!;
    if (skipped) {
      skipped--;
    } else {
      if (pending?.table === cursor.table && pending.first + pending.length === cursor.row) {
        pending.length++;
      } else {
        flush();
        pending = {table: cursor.table, first: cursor.row, length: 1};
      }
      size++;
      remaining--;
    }
    cursor.row++;
    if (size === outputRows || (!remaining && size)) yield takeOutput();
    if (!remaining) break;
    if (cursor.row === cursor.table.numRows) {
      flush();
      if (cursor.nextPage < cursor.run.length) {
        /** Replacement for the just-consumed page. */
        const page = await loadPayloadPage(cursor.run[cursor.nextPage++]!, keys, signal);
        Object.assign(cursor, page, {row: 0});
      } else {
        /** Heap tail moved to the root before restoring order. */
        const last = heap.pop()!;
        if (heap.length) heap[0] = last;
      }
    }
    restoreSortHeap(heap, compare);
  }
  if (size) yield takeOutput();
}

/** Inserts one run head into the binary merge heap. @internal */
function pushSortCursor<Cursor>(
  heap: Cursor[],
  cursor: Cursor,
  compare: (left: Cursor, right: Cursor) => number
): void {
  /** Insert at the bottom and bubble toward the root. */
  let index = heap.length;
  heap.push(cursor);
  while (index > 0) {
    /** Parent position of the current heap entry. */
    const parent = Math.floor((index - 1) / 2);
    if (compare(heap[parent]!, cursor) <= 0) break;
    heap[index] = heap[parent]!;
    index = parent;
  }
  heap[index] = cursor;
}

/** Restores ordering after the smallest run head advances or disappears. @internal */
function restoreSortHeap<Cursor>(
  heap: Cursor[],
  compare: (left: Cursor, right: Cursor) => number
): void {
  /** Only the root may need to move downward. */
  let parent = 0;
  while (parent * 2 + 1 < heap.length) {
    /** Select the smaller existing child. */
    let child = parent * 2 + 1;
    if (child + 1 < heap.length && compare(heap[child + 1]!, heap[child]!) < 0) child++;
    if (compare(heap[parent]!, heap[child]!) <= 0) break;
    [heap[parent]!, heap[child]] = [heap[child]!, heap[parent]!];
    parent = child;
  }
}
