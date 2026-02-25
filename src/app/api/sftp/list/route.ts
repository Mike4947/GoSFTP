import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/sftp-sessions";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const path = searchParams.get("path") || "/";

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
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

    const list = await client.list(path);
    const items = list.map((item) => ({
      name: item.name,
      type: item.type === "d" ? "directory" : "file",
      size: item.size,
      modifyTime: item.modifyTime,
    }));

    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "List failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
