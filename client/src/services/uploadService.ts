import { api } from './api';
import { ApiResponse } from '../types';

export type StorageProviderId = 'cloudinary';
export type UploadFolder = 'posts' | 'games' | 'products';

export interface StorageProviderStatus {
  id: StorageProviderId;
  label: string;
  configured: boolean;
}

interface SignedUploadResponse {
  provider: StorageProviderId;
  uploadUrl: string;
  method: 'POST';
  fields: Record<string, string>;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function optimizeCloudinaryUrl(rawUrl: string): string {
  return rawUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
}

export const uploadService = {
  async getProviders(): Promise<StorageProviderStatus[]> {
    const { data } = await api.get<ApiResponse<StorageProviderStatus[]>>('/uploads/providers');
    return data.data;
  },

  async uploadImage(
    file: File,
    folder: UploadFolder,
    provider: StorageProviderId = 'cloudinary'
  ): Promise<string> {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Chỉ hỗ trợ ảnh JPG, PNG, WebP hoặc AVIF (tối đa 5MB).');
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new Error('Dung lượng ảnh vượt quá 5MB.');
    }

    const { data: signRes } = await api.post<ApiResponse<SignedUploadResponse>>('/uploads/sign', {
      provider,
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
      folder,
    });

    const signed = signRes.data;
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
      error?: { message?: string };
    };

    if (!uploadRes.ok || !uploadJson.secure_url) {
      throw new Error(uploadJson.error?.message || 'Tải ảnh lên Cloudinary thất bại');
    }

    return optimizeCloudinaryUrl(uploadJson.secure_url);
  },
};
