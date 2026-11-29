// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import type {Table} from 'apache-arrow';
import {makeOPFSBytePageStore, type BytePageStore} from '../../byte-page-store';
import {deserializeArrowTableFromIPC, serializeArrowTableToIPC} from './arrow-table-transport';

/** Owns one stored Arrow table page. */
export type ArrowPayloadPage = {
  /** Loads the page independently of future writes or cleanup. */
  read(): Promise<Table>;
  /** Releases the page and its backing storage. */
  destroy(): void | Promise<void>;
};

/** Storage contract shared by CPU and GPU executors that spill Arrow payloads. */
export type ArrowPayloadSpill = {
  /** Commits one bounded table page and returns an owned handle. */
  write(table: Table): Promise<ArrowPayloadPage>;
};

/** Adapts any binary page store to interoperable Arrow IPC. */
export function makeArrowPayloadSpill(store: BytePageStore): ArrowPayloadSpill {
  return {
    async write(table) {
      /** Write and read the same IPC byte stream independently of the storage backend. */
      const page = await store.write(serializeArrowTableToIPC(table).data);
      return {
        async read() {
          return deserializeArrowTableFromIPC(await page.read());
        },
        destroy: () => page.destroy()
      };
    }
  };
}

/** Stores Arrow IPC pages in a browser Origin Private File System directory. */
export function makeArrowPayloadOPFSSpill(directory: FileSystemDirectoryHandle): ArrowPayloadSpill {
  return makeArrowPayloadSpill(makeOPFSBytePageStore(directory));
}

/** Releases every page sequentially so cleanup also bounds concurrent file operations. */
export async function releaseArrowPayloadPages(
  pages: Iterable<ArrowPayloadPage>,
  live: Set<ArrowPayloadPage>
): Promise<void> {
  /** First cleanup failure, propagated after attempting all remaining pages. */
  let failure: {reason: unknown} | undefined;
  for (const page of pages) {
    try {
      await page.destroy();
      live.delete(page);
    } catch (reason) {
      failure ??= {reason};
    }
  }
  if (failure) throw failure.reason;
}
