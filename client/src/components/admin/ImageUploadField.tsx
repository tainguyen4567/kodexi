import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { StorageProviderStatus, UploadFolder, uploadService } from '../../services/uploadService';

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  placeholder?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  value,
  onChange,
  folder,
  placeholder = 'URL ảnh bìa (https://...) hoặc bấm Tải ảnh lên',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [providers, setProviders] = useState<StorageProviderStatus[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    uploadService
      .getProviders()
      .then(setProviders)
      .catch(() => {});
  }, []);

  const cloudinaryReady = providers.find((p) => p.id === 'cloudinary')?.configured ?? true;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file, folder, 'cloudinary');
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
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 pr-8 text-sm"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              title="Xóa ảnh"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading || !cloudinaryReady}
          onClick={() => inputRef.current?.click()}
          title={
            cloudinaryReady
              ? 'Upload ảnh bảo mật lên Cloudinary'
              : 'Chưa cấu hình CLOUDINARY_* trong server/.env'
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
              Upload Cloudinary
            </>
          )}
        </button>
      </div>

      {!cloudinaryReady && (
        <p className="text-[11px] text-amber-400">
          Chưa cấu hình Cloudinary trong <code>server/.env</code> (vẫn có thể dán URL ảnh trực tiếp).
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
