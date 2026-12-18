import React, { useEffect, useRef, useState } from 'react';
import { Download, FileArchive, Loader2, Lock, Upload, X } from 'lucide-react';
import {
  StorageProviderStatus,
  UploadFolder,
  UploadVisibility,
  uploadService,
} from '../../services/uploadService';

interface PackageUploadFieldProps {
  value: string;
  onChange: (value: string) => void;
  folder: UploadFolder;
  visibility: UploadVisibility;
  placeholder: string;
  label?: string;
}

export const PackageUploadField: React.FC<PackageUploadFieldProps> = ({
  value,
  onChange,
  folder,
  visibility,
  placeholder,
  label,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [supabaseReady, setSupabaseReady] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [testingDownload, setTestingDownload] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    uploadService
      .getProviders()
      .then((list: StorageProviderStatus[]) => {
        const sb = list.find((p) => p.id === 'supabase');
        if (sb) setSupabaseReady(sb.configured);
      })
      .catch(() => {});
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const result = await uploadService.uploadPackage(file, folder, visibility);
      onChange(visibility === 'private' ? result.storageKey : result.publicUrl || result.storageKey);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Tải file thất bại');
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleTestPrivateDownload = async () => {
    if (!value.startsWith('supabase://')) return;
    setError('');
    setTestingDownload(true);
    try {
      const signedUrl = await uploadService.getSignedDownloadUrl(value, 300);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không tạo được link tải thử từ Supabase';
      setError(msg);
    } finally {
      setTestingDownload(false);
    }
  };

  const isPrivateKey = value.startsWith('supabase://');

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-1">
            {visibility === 'private' && <Lock className="h-3 w-3 text-amber-400" />}
            {label}
          </span>
          <span>Supabase (.apk / .zip ≤ 50MB)</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 pr-8 text-sm font-mono"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              title="Xóa file"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".zip,.apk,.aab,application/zip,application/vnd.android.package-archive"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading || !supabaseReady}
          onClick={() => inputRef.current?.click()}
          title={
            supabaseReady
              ? `Upload file lên Supabase (${visibility === 'private' ? 'Private Bucket' : 'Public Bucket'})`
              : 'Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY trong server/.env'
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-3 py-2 text-xs font-medium hover:bg-emerald-500/20 disabled:opacity-50 shrink-0"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Đang tải...
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5" />
              Upload APK/ZIP
            </>
          )}
        </button>

        {isPrivateKey && (
          <button
            type="button"
            disabled={testingDownload}
            onClick={handleTestPrivateDownload}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-2 text-xs text-zinc-300 hover:border-indigo-500"
          >
            <Download className="h-3.5 w-3.5 text-indigo-400" />
            {testingDownload ? 'Đang ký...' : 'Tải thử'}
          </button>
        )}
      </div>

      {!supabaseReady && (
        <p className="text-[11px] text-amber-400">
          Chưa cấu hình <code>SUPABASE_URL</code> & <code>SUPABASE_SERVICE_ROLE_KEY</code> trong{' '}
          <code>server/.env</code>.
        </p>
      )}

      {value && (
        <p className="text-[11px] text-zinc-400 flex items-center gap-1.5 truncate">
          <FileArchive className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span className="truncate font-mono">{value}</span>
        </p>
      )}

      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
};
