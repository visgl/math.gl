// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/** An owned page of bytes in a backing store. */
export type BytePage = {
  /** Loads an independent copy of the page. */
  read(): Promise<ArrayBuffer>;
  /** Releases the page and its backing storage. */
  destroy(): void | Promise<void>;
};

/** Storage for bounded binary pages. Implementations may store pages outside RAM. */
export type BytePageStore = {
  /** Commits the supplied byte range and returns an owned page. */
  write(bytes: Uint8Array): Promise<BytePage>;
};

/** Stores binary pages in a browser Origin Private File System directory. */
export function makeOPFSBytePageStore(directory: FileSystemDirectoryHandle): BytePageStore {
  return {
    async write(bytes) {
      /** Unique entry allows independent executions to share the directory. */
      const name = `math-gl-page-${crypto.randomUUID()}.bin`;
      /** File created before the writer opens. */
      const handle = await directory.getFileHandle(name, {create: true});
      try {
        /** Closing this writer commits the entire page. */
        const writable = await handle.createWritable();
        try {
          await writable.write(bytes.slice().buffer);
          await writable.close();
        } catch (error) {
          await writable.abort().catch(() => undefined);
          throw error;
        }
      } catch (error) {
        await directory.removeEntry(name).catch(() => undefined);
        throw error;
      }
      return {
        async read() {
          return (await handle.getFile()).arrayBuffer();
        },
        async destroy() {
          await directory.removeEntry(name);
        }
      };
    }
  };
}
