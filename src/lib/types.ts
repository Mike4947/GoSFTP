export interface ConnectionConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  useKey: boolean;
  password?: string;
  privateKey?: string;
}

export interface FileItem {
  name: string;
  type: "directory" | "file";
  size: number;
  modifyTime: number;
}
