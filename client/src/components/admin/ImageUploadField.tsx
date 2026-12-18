import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import {
  StorageProviderId,
  StorageProviderStatus,
  UploadFolder,
  uploadService,
} from '../../services/uploadService';

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  placeholder?: string;
}

const PROVIDER_SHORT_LABELS: Record<StorageProviderId, string> = {
  cloudinary: 'Cloudinary',
  supabase: 'Supabase',
  imagekit: 'ImageKit',
};

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  value,
  onChange,
  folder,
  placeholder = 'URL ảnh bìa (https://...) hoặc bấm Tải ảnh lên',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [providers, setProviders] = useState<StorageProviderStatus[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<StorageProviderId>('cloudinary');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    uploadService
      .getProviders()
      .then((list) => {
        setProviders(list);
        const firstReady = list.find((p) => p.supportsImages && p.configured);
        if (firstReady) {
          setSelectedProvider(firstReady.id);
        }
      })
      .catch(() => {});
  }, []);

  const imageProviders = providers.filter((p) => p.supportsImages);
  const activeStatus = imageProviders.find((p) => p.id === selectedProvider);
  const canUpload = activeStatus ? activeStatus.configured : true;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file, folder, selectedProvider);
      onChange(url);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Tải ảnh thất bại');
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="admin-input pr-8"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              title="Xóa ảnh"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {imageProviders.length > 1 && (
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value as StorageProviderId)}
            aria-label="Chọn kho lưu ảnh"
            className="rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-3 py-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
          >
            {imageProviders.map((p) => (
              <option key={p.id} value={p.id}>
                {PROVIDER_SHORT_LABELS[p.id]}
                {!p.configured ? ' (Chưa cài)' : ''}
              </option>
            ))}
          </select>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading || !canUpload}
          onClick={() => inputRef.current?.click()}
          title={
            canUpload
              ? `Upload ảnh bảo mật lên ${selectedProvider}`
              : `Chưa cấu hình ${selectedProvider} trong server/.env`
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 px-3 py-2 text-xs font-medium hover:bg-indigo-500/20 disabled:opacity-50 shrink-0"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Đang tải...
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5" />
              Upload ảnh
            </>
          )}
        </button>
      </div>

      {!canUpload && (
        <p className="text-[11px] text-amber-400">
          Chưa cấu hình <code>{selectedProvider}</code> trong <code>server/.env</code> (vẫn có thể dán URL ảnh trực tiếp).
        </p>
      )}

      {error && <p className="text-[11px] text-red-400">{error}</p>}

      {value && (
        <div className="flex items-center gap-2 rounded-lg border border-zinc-200/80 dark:border-zinc-800/80 p-2 bg-zinc-900/30">
          <img
            src={value}
            alt="Preview"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-12 w-20 rounded object-cover border border-zinc-800 shrink-0"
          />
          <div className="min-w-0 flex-1 text-[11px] text-zinc-400 flex items-center gap-1.5">
            <ImageIcon className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{value}</span>
          </div>
        </div>
      )}
    </div>
  );
};
