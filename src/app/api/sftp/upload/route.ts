import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/sftp-sessions";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const sessionId = formData.get("sessionId") as string;
    const path = formData.get("path") as string;
    const file = formData.get("file") as File;

    if (!sessionId || !path || !file) {
      return NextResponse.json(
        { error: "Session ID, path, and file are required" },
        { status: 400 }
      );
    }

    const client = getSession(sessionId);
    if (!client) {
      return NextResponse.json(
        { error: "Session expired or invalid" },
        { status: 401 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const remotePath = path.endsWith("/") ? `${path}${file.name}` : `${path}/${file.name}`;

    await client.put(buffer, remotePath);

    return NextResponse.json({ success: true, path: remotePath });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
