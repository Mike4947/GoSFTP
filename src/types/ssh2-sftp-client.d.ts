declare module "ssh2-sftp-client" {
  interface FileInfo {
    type: string;
    name: string;
    size: number;
    modifyTime: number;
    accessTime: number;
    rights: { user: string; group: string; other: string };
    owner: number;
    group: number;
  }

  export default class SftpClient {
    connect(config: Record<string, unknown>): Promise<void>;
    list(path: string): Promise<FileInfo[]>;
    get(path: string): Promise<Buffer | NodeJS.ReadableStream>;
    put(
      input: Buffer | NodeJS.ReadableStream | string,
      path: string
    ): Promise<void>;
    end(): Promise<void>;
  }
}
