import { NextRequest, NextResponse } from "next/server";
import SftpClient from "ssh2-sftp-client";
import { setSession } from "@/lib/sftp-sessions";
import { randomBytes } from "crypto";

export interface ConnectBody {
  host: string;
  port?: number;
  username: string;
  password?: string;
  privateKey?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ConnectBody = await request.json();
    const { host, port = 22, username, password, privateKey } = body;

    if (!host || !username) {
      return NextResponse.json(
        { error: "Host and username are required" },
        { status: 400 }
      );
    }

    if (!password && !privateKey) {
      return NextResponse.json(
        { error: "Password or private key is required" },
        { status: 400 }
      );
    }

    const client = new SftpClient();
    const config: Record<string, unknown> = {
      host,
      port,
      username,
    };

    if (privateKey) {
      config.privateKey = privateKey;
    } else if (password) {
      config.password = password;
    }

    await client.connect(config);

    const sessionId = randomBytes(32).toString("hex");
    setSession(sessionId, client);

    return NextResponse.json({ sessionId, success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Connection failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
