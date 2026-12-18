import crypto from 'crypto';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export type StorageProviderId = 'cloudinary';
export type UploadFolder = 'posts' | 'games' | 'products';

export interface StorageProviderStatus {
  id: StorageProviderId;
  label: string;
  configured: boolean;
}

export interface SignedUploadPayload {
  provider: StorageProviderId;
  uploadUrl: string;
  method: 'POST';
  fields: Record<string, string>;
}

const ALLOWED_CLOUDINARY_FORMATS = 'avif,jpeg,jpg,png,webp';

function isCloudinaryConfigured(): boolean {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}

export function getStorageProviders(): StorageProviderStatus[] {
  return [
    {
      id: 'cloudinary',
      label: 'Cloudinary',
      configured: isCloudinaryConfigured(),
    },
  ];
}

/**
 * Generates a short-lived signed upload payload so Admin browsers can upload directly
 * without exposing API secrets to the frontend.
 */
export function createSignedUpload(options: {
  provider: StorageProviderId;
  folder: UploadFolder;
}): SignedUploadPayload {
  if (options.provider === 'cloudinary') {
    if (!isCloudinaryConfigured()) {
      throw new AppError(
        'Chưa cấu hình CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY hoặc CLOUDINARY_API_SECRET trong server/.env',
        400
      );
    }

    const timestamp = String(Math.floor(Date.now() / 1000));
    const baseFolder = env.cloudinaryFolder.replace(/^\/+|\/+$/g, '') || 'kodexi';
    const targetFolder = `${baseFolder}/${options.folder}`;

    // Cloudinary requires signed parameters sorted alphabetically before appending api_secret
    const params: Record<string, string> = {
      allowed_formats: ALLOWED_CLOUDINARY_FORMATS,
      folder: targetFolder,
      timestamp,
    };

    const stringToSign = Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join('&');

    const signature = crypto
      .createHash('sha1')
      .update(`${stringToSign}${env.cloudinaryApiSecret}`)
      .digest('hex');

    return {
      provider: 'cloudinary',
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(
        env.cloudinaryCloudName
      )}/image/upload`,
      method: 'POST',
      fields: {
        ...params,
        api_key: env.cloudinaryApiKey,
        signature,
      },
    };
  }

  throw new AppError(`Nhà cung cấp lưu trữ "${options.provider}" chưa được hỗ trợ`, 400);
}
