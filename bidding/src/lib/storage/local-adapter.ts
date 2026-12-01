import { createReadStream, mkdirSync, writeFileSync, unlinkSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { Readable } from "node:stream";

import type { ObjectStorageAdapter } from "@/lib/storage/types";
import { getStorageEnv } from "@/lib/env";

function assertSafeStorageKey(key: string): void {
  if (
    !key ||
    key.includes("..") ||
    key.startsWith("/") ||
    key.includes("\\") ||
    key.includes("\0")
  ) {
    throw new Error("Invalid storage key");
  }
}

function rootDir(): string {
  const env = getStorageEnv();
  return env.BIDDING_STORAGE_LOCAL_PATH ?? join(process.cwd(), ".data", "kyc");
}

export class LocalObjectStorageAdapter implements ObjectStorageAdapter {
  async putObject(input: {
    key: string;
    body: Buffer;
    contentType: string;
  }): Promise<void> {
    assertSafeStorageKey(input.key);
    const path = join(rootDir(), input.key);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, input.body);
  }

  async getObjectStream(key: string) {
    assertSafeStorageKey(key);
    const path = join(rootDir(), key);
    const stats = statSync(path);
    const nodeStream = createReadStream(path);
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
    return {
      stream: webStream,
      contentType: "application/octet-stream",
      sizeBytes: stats.size,
    };
  }

  async deleteObject(key: string): Promise<void> {
    assertSafeStorageKey(key);
    const path = join(rootDir(), key);
    try {
      unlinkSync(path);
    } catch {
      // ignore missing
    }
  }
}
