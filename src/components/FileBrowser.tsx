"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { FileItem } from "@/lib/types";

interface FileBrowserProps {
  sessionId: string;
  onDisconnect: () => void;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return "—";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(timestamp: number): string {
  if (!timestamp) return "—";
  return new Date(timestamp * 1000).toLocaleString();
}

export function FileBrowser({ sessionId, onDisconnect }: FileBrowserProps) {
  const [path, setPath] = useState("/");
  const [items, setItems] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchList = useCallback(
    async (targetPath: string) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/sftp/list?sessionId=${encodeURIComponent(sessionId)}&path=${encodeURIComponent(targetPath)}`
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to list");
        setItems(data.items || []);
        setPath(targetPath);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [sessionId]
  );

  useEffect(() => {
    if (sessionId) fetchList("/");
  }, [sessionId, fetchList]);

  const handleNavigate = (item: FileItem) => {
    if (item.type !== "directory") return;
    const newPath = path.endsWith("/") ? `${path}${item.name}` : `${path}/${item.name}`;
    fetchList(newPath);
  };

  const handleBreadcrumb = (targetPath: string) => {
    fetchList(targetPath || "/");
  };

  const handleDownload = async (item: FileItem) => {
    if (item.type === "directory") return;
    try {
      const res = await fetch("/api/sftp/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          path: path.endsWith("/") ? `${path}${item.name}` : `${path}/${item.name}`,
        }),
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.set("sessionId", sessionId);
      formData.set("path", path);
      formData.set("file", file);
      const res = await fetch("/api/sftp/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      await fetchList(path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const pathParts = path === "/" ? [""] : path.split("/").filter(Boolean);
  const breadcrumbs = pathParts.map((_, i) =>
    pathParts.slice(0, i + 1).join("/") || "/"
  );

  const listContainerRef = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (listContainerRef.current && items.length > 0) {
        const children = listContainerRef.current.querySelectorAll("li");
        gsap.from(children, {
          opacity: 0,
          x: -10,
          stagger: 0.03,
          duration: 0.3,
          ease: "power2.out",
        });
      }
    },
    { dependencies: [items], scope: listContainerRef }
  );

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-700/50 bg-slate-900/50 p-6 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-100">File Browser</h2>
          <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs font-medium text-cyan-400">
            Connected
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 disabled:opacity-50"
          >
            {uploading ? "Uploading…" : "Upload"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            type="button"
            onClick={onDisconnect}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20"
          >
            Disconnect
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, i) => (
          <button
            key={crumb || "root"}
            type="button"
            onClick={() => handleBreadcrumb(crumb)}
            className="rounded px-2 py-1 text-slate-400 transition-colors hover:bg-slate-700/50 hover:text-slate-200"
          >
            {i === 0 ? "/" : pathParts[i]}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
        </div>
      ) : (
        <div ref={listContainerRef}>
          <ul className="flex flex-col gap-1">
          {path !== "/" && (
            <li>
              <button
                type="button"
                onClick={() => handleBreadcrumb(pathParts.slice(0, -1).join("/") || "/")}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left transition-colors hover:bg-slate-700/50"
              >
                <span className="text-2xl">📁</span>
                <span className="font-medium text-slate-300">..</span>
              </button>
            </li>
          )}
          {items.map((item) => (
            <li key={item.name}>
              <button
                type="button"
                onClick={() =>
                  item.type === "directory"
                    ? handleNavigate(item)
                    : handleDownload(item)
                }
                className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left transition-colors hover:bg-slate-700/50"
              >
                <span className="text-2xl">
                  {item.type === "directory" ? "📁" : "📄"}
                </span>
                <span className="flex-1 font-medium text-slate-200">
                  {item.name}
                </span>
                <span className="text-sm text-slate-500">
                  {item.type === "directory"
                    ? "—"
                    : formatSize(item.size)}
                </span>
                <span className="text-sm text-slate-500">
                  {formatDate(item.modifyTime)}
                </span>
              </button>
            </li>
          ))}
          </ul>
        </div>
      )}
    </div>
  );
}
