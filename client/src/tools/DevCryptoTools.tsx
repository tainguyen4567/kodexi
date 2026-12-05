import React, { useState } from 'react';
import { Check, Copy, KeyRound, RefreshCw } from 'lucide-react';

type Tab = 'base64' | 'url' | 'jwt' | 'hash';

const decodeJwt = (token: string) => {
  const parts = token.trim().split('.');
  if (parts.length < 2) throw new Error('JWT phải có ít nhất 2 phần (Header.Payload)');
  const decodePart = (str: string) => {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.stringify(JSON.parse(json), null, 2);
  };
  return {
    header: decodePart(parts[0]),
    payload: decodePart(parts[1]),
  };
};

export const DevCryptoTools: React.FC = () => {
  const [tab, setTab] = useState<Tab>('base64');
  const [input, setInput] = useState('Kodexi - Fullstack TypeScript Platform');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [uuids, setUuids] = useState<string[]>(() => [crypto.randomUUID()]);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleBase64 = (mode: 'encode' | 'decode') => {
    setError('');
    try {
      if (mode === 'encode') {
        const bytes = new TextEncoder().encode(input);
        const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
        setOutput(btoa(bin));
      } else {
        const bin = atob(input.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        setOutput(new TextDecoder().decode(bytes));
      }
    } catch {
      setError('Chuỗi Base64 không hợp lệ');
    }
  };

  const handleUrl = (mode: 'encode' | 'decode') => {
    setError('');
    try {
      setOutput(mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input));
    } catch {
      setError('Chuỗi URL không hợp lệ');
    }
  };

  const handleJwt = () => {
    setError('');
    try {
      const decoded = decodeJwt(input);
      setOutput(`// HEADER\n${decoded.header}\n\n// PAYLOAD\n${decoded.payload}`);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const handleSha256 = async () => {
    setError('');
    const data = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    setOutput(hex);
  };

  const generateUuids = () => {
    setUuids(Array.from({ length: 5 }, () => crypto.randomUUID()));
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-indigo-400" />
          <h2 className="text-lg font-semibold">Base64 / URL / JWT Decoder / SHA-256 & UUID</h2>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 p-1">
          {([
            ['base64', 'Base64'],
            ['url', 'URL'],
            ['jwt', 'JWT Decoder'],
            ['hash', 'SHA-256 & UUID'],
          ] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setError('');
                setOutput('');
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                tab === key
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Input</label>
          <textarea
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tab === 'jwt' ? 'Dán JWT token (eyJhbGc...)' : 'Nhập dữ liệu...'}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Output</label>
          <textarea
            rows={6}
            readOnly
            value={output}
            placeholder="Kết quả..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-950/50 p-3 text-xs font-mono focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tab === 'base64' && (
          <>
            <button type="button" onClick={() => handleBase64('encode')} className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3.5 py-2 text-xs font-medium">
              Encode Base64
            </button>
            <button type="button" onClick={() => handleBase64('decode')} className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-medium">
              Decode Base64
            </button>
          </>
        )}
        {tab === 'url' && (
          <>
            <button type="button" onClick={() => handleUrl('encode')} className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3.5 py-2 text-xs font-medium">
              URL Encode
            </button>
            <button type="button" onClick={() => handleUrl('decode')} className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-medium">
              URL Decode
            </button>
          </>
        )}
        {tab === 'jwt' && (
          <button type="button" onClick={handleJwt} className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3.5 py-2 text-xs font-medium">
            Giải mã JWT
          </button>
        )}
        {tab === 'hash' && (
          <button type="button" onClick={handleSha256} className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3.5 py-2 text-xs font-medium">
            Tạo SHA-256 Hash
          </button>
        )}
        <button
          type="button"
          onClick={() => handleCopy(output)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Đã copy' : 'Copy Output'}
        </button>
      </div>

      {tab === 'hash' && (
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">UUID v4 Generator</span>
            <button
              type="button"
              onClick={generateUuids}
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline"
            >
              <RefreshCw className="h-3 w-3" />
              Tạo 5 UUID mới
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {uuids.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleCopy(id)}
                className="text-left rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-mono hover:border-indigo-500 transition-colors"
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
