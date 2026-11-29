// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {makeOPFSBytePageStore, type BytePageStore} from '@math.gl/core/storage';
import {makeArrowPayloadSpill} from '@math.gl/core/arrow';
import {queryArrowSQL, queryArrowSQLInBatches} from '@math.gl/sql/query';
import * as arrow from 'apache-arrow';
import {expect, test} from 'vitest';

/** An instrumented byte store exercises the same IPC adapter used with OPFS. */
function makeFixtureStore() {
  const live = new Set<ArrayBuffer>();
  let writes = 0;
  let reads = 0;
  let failRead = false;
  let failDestroy = false;
  const store: BytePageStore = {
    async write(bytes) {
      writes++;
      const data = bytes.slice().buffer;
      live.add(data);
      return {
        async read() {
          if (++reads === 3 && failRead) throw new Error('Injected page failure');
          return data.slice(0);
        },
        destroy() {
          if (failDestroy) {
            failDestroy = false;
            throw new Error('Injected retirement failure');
          }
          live.delete(data);
        }
      };
    }
  };
  return {
    spill: makeArrowPayloadSpill(store),
    get writes() {
      return writes;
    },
    get live() {
      return live.size;
    },
    failOnThirdRead() {
      reads = 0;
      failRead = true;
    },
    failOnNextDestroy() {
      failRead = false;
      failDestroy = true;
    }
  };
}

/** A producer can be opened again without sharing execution state. */
function stream(table: arrow.Table, rows = 1) {
  return {
    schema: table.schema,
    async *batches() {
      for (let first = 0; first < table.numRows; first += rows)
        yield table.slice(first, first + rows);
    }
  };
}

/** Checks that each CPU result chunk respects the configured row limit. */
async function collect(output: AsyncIterable<arrow.Table>, pageRows: number) {
  const rows = [];
  for await (const page of output) {
    expect(page.numRows).toBeLessThanOrEqual(pageRows);
    rows.push(...Array.from(page, row => row.toJSON()));
  }
  return rows;
}

test('external SQL sorts stably across multiple spill levels and applies global paging', async () => {
  const input = new arrow.Table({
    id: arrow.vectorFromArray([1, 2, 3, 4, 5, 6, 7], new arrow.Int32()),
    name: arrow.vectorFromArray(['é', 'a', null, 'a', 'z', 'é', 'a'], new arrow.Utf8()),
    amount: arrow.vectorFromArray([1, 1, 4, 1, 4, 1, 1], new arrow.Int32())
  });
  const sql =
    'SELECT id, amount + 1 AS score FROM input WHERE amount >= 1 ORDER BY name NULLS FIRST, score DESC LIMIT 5 OFFSET 1';
  const store = makeFixtureStore();
  const run = () =>
    queryArrowSQLInBatches(sql, new Map([['input', stream(input, 3)]]), {
      spill: store.spill,
      pageRows: 2,
      mergeFanIn: 2
    });
  const expected = queryArrowSQL(sql, new Map([['input', input]]));
  expect(await collect(run(), 2)).toEqual(Array.from(expected, row => row.toJSON()));
  expect(store.writes).toBeGreaterThan(4);
  expect(store.live).toBe(0);
  store.failOnThirdRead();
  await expect(collect(run(), 2)).rejects.toThrow('Injected page failure');
  expect(store.live).toBe(0);
  store.failOnNextDestroy();
  await expect(collect(run(), 2)).rejects.toThrow('Injected retirement failure');
  expect(store.live).toBe(0);
});

test.each(['INNER', 'LEFT', 'SEMI', 'ANTI'] as const)(
  'external SQL %s JOIN matches across right pages and preserves exact bigint equality',
  async type => {
    const left = new arrow.Table({
      id: arrow.vectorFromArray([1, 2, 3, 4], new arrow.Int32()),
      key: arrow.vectorFromArray(
        [9007199254740992n, 9007199254740993n, 7n, null],
        new arrow.Int64()
      )
    });
    const right = new arrow.Table({
      key: arrow.vectorFromArray([9007199254740992, 7, 7, null], new arrow.Float64()),
      score: arrow.vectorFromArray([1, 2, 3, 10], new arrow.Int32())
    });
    const select = type === 'INNER' || type === 'LEFT' ? 'l.id, r.score AS score' : 'l.id';
    const order = type === 'INNER' || type === 'LEFT' ? 'id, score' : 'id';
    const sql = `SELECT ${select} FROM left_table l ${type} JOIN right_table r ON l.key = r.key ORDER BY ${order}`;
    const store = makeFixtureStore();
    const actual = await collect(
      queryArrowSQLInBatches(
        sql,
        new Map([
          ['left_table', stream(left, 3)],
          ['right_table', stream(right, 2)]
        ]),
        {spill: store.spill, pageRows: 1, mergeFanIn: 2, partitions: 2}
      ),
      1
    );
    const expected = queryArrowSQL(
      sql,
      new Map([
        ['left_table', left],
        ['right_table', right]
      ])
    );
    expect(actual).toEqual(Array.from(expected, row => row.toJSON()));
    expect(store.live).toBe(0);
  }
);

test('closes spill pages when a consumer stops an out-of-core join early', async () => {
  const left = arrow.tableFromArrays({id: Int32Array.of(1, 1, 1)});
  const right = arrow.tableFromArrays({id: Int32Array.of(1, 1, 1)});
  const store = makeFixtureStore();
  const output = queryArrowSQLInBatches(
    'SELECT l.id FROM a l JOIN b r ON l.id = r.id',
    new Map([
      ['a', stream(left)],
      ['b', stream(right)]
    ]),
    {spill: store.spill, pageRows: 1, partitions: 1}
  );
  expect((await output.next()).done).toBe(false);
  expect(store.live).toBeGreaterThan(0);
  await output.return(undefined);
  expect(store.live).toBe(0);
});

test('uses OPFS bytes for an Arrow IPC spill and removes all files', async () => {
  if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return;
  const root = await navigator.storage.getDirectory();
  const name = 'math-gl-sql-spill-test-' + crypto.randomUUID();
  const directory = await root.getDirectoryHandle(name, {create: true});
  try {
    const input = arrow.tableFromArrays({value: Int32Array.of(3, 1, 2)});
    const result = await collect(
      queryArrowSQLInBatches(
        'SELECT value FROM input ORDER BY value',
        new Map([['input', stream(input)]]),
        {spill: makeArrowPayloadSpill(makeOPFSBytePageStore(directory)), pageRows: 1, mergeFanIn: 2}
      ),
      1
    );
    expect(result).toEqual([{value: 1}, {value: 2}, {value: 3}]);
    const entries = [];
    for await (const entry of directory.values()) entries.push(entry.name);
    expect(entries).toEqual([]);
  } finally {
    await root.removeEntry(name, {recursive: true});
  }
});

test('preserves resident ordering of schema-only and fully filtered Arrow tables', () => {
  const input = arrow.tableFromArrays({id: Int32Array.of(1, 2)});
  const empty = new arrow.Table(input.schema, []);
  for (const source of [input, empty]) {
    const result = queryArrowSQL(
      'SELECT id FROM input WHERE id < 0 ORDER BY id',
      new Map([['input', source]])
    );
    expect(result.numRows).toBe(0);
    expect(result.schema.fields.map(field => field.name)).toEqual(['id']);
  }
});
