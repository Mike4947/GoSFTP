"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

interface ConnectionFormProps {
  onConnect: (config: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
  }) => Promise<void>;
  isConnecting: boolean;
}

export function ConnectionForm({ onConnect, isConnecting }: ConnectionFormProps) {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("22");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [useKey, setUseKey] = useState(false);
  const [privateKey, setPrivateKey] = useState("");
  const [error, setError] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  useGSAP(
    () => {
      if (formRef.current) {
        gsap.from(formRef.current.children, {
          opacity: 0,
          y: 20,
          stagger: 0.06,
          duration: 0.5,
          ease: "power2.out",
        });
      }
    },
    { scope: formRef }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await onConnect({
        host,
        port: parseInt(port, 10) || 22,
        username,
        ...(useKey ? { privateKey } : { password }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-slate-700/50 bg-slate-900/50 p-6 backdrop-blur-sm"
    >
      <h2 className="text-lg font-semibold text-slate-100">
        Connect to Server
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-400">
            Host
          </label>
          <input
            type="text"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="example.com or 192.168.1.1"
            required
            className="w-full rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-400">
            Port
          </label>
          <input
            type="number"
            value={port}
            onChange={(e) => setPort(e.target.value)}
            placeholder="22"
            className="w-full rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-400">
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="root"
          required
          className="w-full rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="useKey"
          checked={useKey}
          onChange={(e) => setUseKey(e.target.checked)}
          className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500/50"
        />
        <label htmlFor="useKey" className="text-sm text-slate-400">
          Use SSH private key
        </label>
      </div>

      {useKey ? (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-400">
            Private Key (PEM format)
          </label>
          <textarea
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
            placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
            rows={4}
            className="w-full rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
      ) : (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-400">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isConnecting}
        className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-3 font-medium text-white transition-colors hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isConnecting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Connecting…
          </>
        ) : (
          "Connect"
        )}
      </button>
    </form>
  );
}
