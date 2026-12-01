export type StoredObject = {
  storageKey: string;
  sizeBytes: number;
};

export interface ObjectStorageAdapter {
  putObject(input: {
    key: string;
    body: Buffer;
    contentType: string;
  }): Promise<void>;

  getObjectStream(key: string): Promise<{
    stream: ReadableStream<Uint8Array>;
    contentType: string;
    sizeBytes: number;
  }>;

  deleteObject(key: string): Promise<void>;
}
