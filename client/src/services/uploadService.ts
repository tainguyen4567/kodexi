import { api } from './api';
import { ApiResponse } from '../types';

export type StorageProviderId = 'cloudinary' | 'supabase' | 'imagekit';
export type UploadFolder = 'posts' | 'games' | 'products' | 'avatars';
export type UploadKind = 'image' | 'package';
export type UploadVisibility = 'public' | 'private';

export interface StorageProviderStatus {
  id: StorageProviderId;
  label: string;
  configured: boolean;
  supportsImages: boolean;
  supportsPackages: boolean;
  maxPackageSizeMb: number;
}

interface SignedUploadResponse {
  provider: StorageProviderId;
  uploadUrl: string;
  method: 'POST' | 'PUT';
  fields: Record<string, string>;
  publicUrl: string | null;
  storageKey: string | null;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_SUPABASE_PACKAGE_BYTES = 50 * 1024 * 1024;

function optimizeCloudinaryUrl(rawUrl: string): string {
  return rawUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
}

function resolvePackageContentType(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.apk')) return 'application/vnd.android.package-archive';
  if (lower.endsWith('.zip')) return 'application/zip';
  return 'application/octet-stream';
}

export const uploadService = {
  async getProviders(): Promise<StorageProviderStatus[]> {
    const { data } = await api.get<ApiResponse<StorageProviderStatus[]>>('/uploads/providers');
    return data.data;
  },

  async uploadImage(
    file: File,
    folder: UploadFolder,
    provider: StorageProviderId = 'cloudinary',
    signEndpoint = '/uploads/sign'
  ): Promise<string> {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error('Chỉ hỗ trợ ảnh JPG, PNG, WebP hoặc AVIF (tối đa 5MB).');
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error('Dung lượng ảnh vượt quá 5MB.');
    }

    const { data: signRes } = await api.post<ApiResponse<SignedUploadResponse>>(signEndpoint, {
      provider,
      kind: 'image',
      visibility: 'public',
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
      folder,
    });

    const signed = signRes.data;

    if (signed.provider === 'supabase') {
      const uploadRes = await fetch(signed.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      if (!uploadRes.ok || !signed.publicUrl) {
        const errJson = (await uploadRes.json().catch(() => ({}))) as { message?: string; error?: string };
        throw new Error(errJson.message || errJson.error || 'Tải ảnh lên Supabase Storage thất bại');
      }
      return signed.publicUrl;
    }

    const formData = new FormData();
    for (const [key, value] of Object.entries(signed.fields)) {
      formData.append(key, value);
    }
    formData.append('file', file);

    const uploadRes = await fetch(signed.uploadUrl, {
      method: signed.method,
      body: formData,
    });

    const uploadJson = (await uploadRes.json().catch(() => ({}))) as {
      secure_url?: string;
      url?: string;
      message?: string;
      error?: { message?: string };
    };

    if (signed.provider === 'imagekit') {
      if (!uploadRes.ok || !uploadJson.url) {
        throw new Error(uploadJson.message || 'Tải ảnh lên ImageKit thất bại');
      }
      return uploadJson.url;
    }

    if (!uploadRes.ok || !uploadJson.secure_url) {
      throw new Error(uploadJson.error?.message || 'Tải ảnh lên Cloudinary thất bại');
    }

    return optimizeCloudinaryUrl(uploadJson.secure_url);
  },

  async uploadProfileImage(file: File): Promise<string> {
    const providers = await this.getProviders();
    const configured = providers.find((p) => p.supportsImages && p.configured);
    if (!configured) {
      throw new Error('Chưa cấu hình kho lưu ảnh (Cloudinary / ImageKit / Supabase) trên server.');
    }
    return this.uploadImage(file, 'avatars', configured.id, '/uploads/profile-image');
  },

  async uploadPackage(
    file: File,
    folder: UploadFolder,
    visibility: UploadVisibility
  ): Promise<{ publicUrl: string | null; storageKey: string }> {
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.zip') && !lowerName.endsWith('.apk') && !lowerName.endsWith('.aab')) {
      throw new Error('Chỉ hỗ trợ file .zip, .apk hoặc .aab.');
    }
    if (file.size > MAX_SUPABASE_PACKAGE_BYTES) {
      throw new Error('Supabase gói Free hỗ trợ tối đa 50MB/file (file nặng hơn nên dùng Cloudflare R2).');
    }

    const contentType = resolvePackageContentType(file);
    const { data: signRes } = await api.post<ApiResponse<SignedUploadResponse>>('/uploads/sign', {
      provider: 'supabase',
      kind: 'package',
      visibility,
      fileName: file.name,
      contentType,
      fileSize: file.size,
      folder,
    });

    const signed = signRes.data;
    const uploadRes = await fetch(signed.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': contentType },
      body: file,
    });

    if (!uploadRes.ok || !signed.storageKey) {
      const errJson = (await uploadRes.json().catch(() => ({}))) as { message?: string; error?: string };
      throw new Error(errJson.message || errJson.error || 'Tải file lên Supabase Storage thất bại');
    }

    return {
      publicUrl: signed.publicUrl,
      storageKey: signed.storageKey,
    };
  },

  async getSignedDownloadUrl(storageKey: string, expiresIn = 900): Promise<string> {
    const { data } = await api.post<ApiResponse<{ downloadUrl: string }>>('/uploads/signed-download', {
      storageKey,
      expiresIn,
    });
    return data.data.downloadUrl;
  },
};
