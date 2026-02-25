import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/sftp-sessions";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, path } = await request.json();

    if (!sessionId || !path) {
      return NextResponse.json(
        { error: "Session ID and path are required" },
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

    const result = (await client.get(path)) as Buffer;
    const filename = path.split("/").pop() || "download";
    const fileData = new Uint8Array(result);

    return new NextResponse(fileData, {
      headers: {
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Type": "application/octet-stream",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Download failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
