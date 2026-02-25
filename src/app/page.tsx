"use client";

import { useState, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ConnectionForm } from "@/components/ConnectionForm";
import { FileBrowser } from "@/components/FileBrowser";

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (heroRef.current) {
        gsap.from(heroRef.current.children, {
          opacity: 0,
          y: 30,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.2,
        });
      }
    },
    { scope: heroRef }
  );

  const handleConnect = async (config: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
  }) => {
    setIsConnecting(true);
    try {
      const res = await fetch("/api/sftp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Connection failed");
      setSessionId(data.sessionId);

      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
        );
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (sessionId) {
      await fetch("/api/sftp/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      setSessionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-grid-pattern">
      <header className="border-b border-slate-700/50 bg-slate-900/30 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div ref={heroRef} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-xl">
              🔐
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100">
                GoSFTP
              </h1>
              <p className="text-xs text-slate-500">
                Secure SFTP in your browser
              </p>
            </div>
          </div>
          <a
            href="https://github.com/Mike4947/GoSFTP.git"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg px-4 py-2 text-sm text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-slate-200"
          >
            GitHub
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {!sessionId ? (
          <div ref={contentRef} className="space-y-8">
            <section className="text-center">
              <h2 className="mb-2 text-2xl font-semibold text-slate-100 sm:text-3xl">
                Access your VPS securely
              </h2>
              <p className="mx-auto max-w-xl text-slate-400">
                Connect to your servers via SFTP directly from your browser.
                All connections run locally—your credentials never leave your
                machine.
              </p>
            </section>

            <section className="flex justify-center">
              <div className="w-full max-w-md">
                <ConnectionForm
                  onConnect={handleConnect}
                  isConnecting={isConnecting}
                />
              </div>
            </section>

            <section className="mx-auto max-w-2xl rounded-xl border border-slate-700/50 bg-slate-900/30 p-6">
              <h3 className="mb-4 font-semibold text-slate-200">
                Why GoSFTP?
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400">✓</span>
                  <span>
                    <strong className="text-slate-300">Local-first</strong> — Run
                    on localhost, no data leaves your computer
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400">✓</span>
                  <span>
                    <strong className="text-slate-300">Encrypted</strong> — SSH
                    encryption for all server connections
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400">✓</span>
                  <span>
                    <strong className="text-slate-300">Open source</strong> —
                    Audit the code, contribute, and customize
                  </span>
                </li>
              </ul>
            </section>
          </div>
        ) : (
          <div ref={contentRef}>
            <FileBrowser sessionId={sessionId} onDisconnect={handleDisconnect} />
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-slate-700/50 py-6">
        <div className="mx-auto max-w-5xl px-6 text-center text-sm text-slate-500">
          GoSFTP — Secure SFTP client for the browser. MIT License.
        </div>
      </footer>
    </div>
  );
}
