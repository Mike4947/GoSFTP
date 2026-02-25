/**
 * In-memory SFTP session store for local development.
 * Connections are kept alive for the duration of the server process.
 * For production, consider connection pooling with TTL.
 */

import SftpClient from "ssh2-sftp-client";

const sessions = new Map<string, SftpClient>();
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const sessionTimestamps = new Map<string, number>();

function cleanupStaleSessions() {
  const now = Date.now();
  for (const [id, timestamp] of sessionTimestamps) {
    if (now - timestamp > SESSION_TTL_MS) {
      const client = sessions.get(id);
      if (client) {
        client.end().catch(() => {});
        sessions.delete(id);
        sessionTimestamps.delete(id);
      }
    }
  }
}

export function getSession(sessionId: string): SftpClient | null {
  cleanupStaleSessions();
  const client = sessions.get(sessionId);
  if (client) {
    sessionTimestamps.set(sessionId, Date.now());
    return client;
  }
  return null;
}

export function setSession(sessionId: string, client: SftpClient): void {
  sessions.set(sessionId, client);
  sessionTimestamps.set(sessionId, Date.now());
}

export function removeSession(sessionId: string): void {
  const client = sessions.get(sessionId);
  if (client) {
    client.end().catch(() => {});
    sessions.delete(sessionId);
    sessionTimestamps.delete(sessionId);
  }
}
