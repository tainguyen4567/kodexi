import crypto from 'crypto';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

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

export interface SignedUploadPayload {
  provider: StorageProviderId;
  uploadUrl: string;
  method: 'POST' | 'PUT';
  fields: Record<string, string>;
  publicUrl: string | null;
  storageKey: string | null;
}

const ALLOWED_CLOUDINARY_FORMATS = 'avif,jpeg,jpg,png,webp';

function isCloudinaryConfigured(): boolean {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}

function isSupabaseConfigured(): boolean {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}

function isImageKitConfigured(): boolean {
  return Boolean(env.imagekitPublicKey && env.imagekitPrivateKey && env.imagekitUrlEndpoint);
}

function sanitizeFileName(rawName: string): string {
  const trimmed = rawName.trim().toLowerCase();
  const dotIdx = trimmed.lastIndexOf('.');
  const base = dotIdx > 0 ? trimmed.slice(0, dotIdx) : trimmed;
  const ext = dotIdx > 0 ? trimmed.slice(dotIdx).replace(/[^a-z0-9.]/g, '') : '';
  const safeBase = base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${safeBase || 'file'}${ext}`;
}

function encodeStoragePath(objectPath: string): string {
  return objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function getStorageProviders(): StorageProviderStatus[] {
  return [
    {
      id: 'cloudinary',
      label: 'Cloudinary (Ảnh WebP tự động)',
      configured: isCloudinaryConfigured(),
      supportsImages: true,
      supportsPackages: false,
      maxPackageSizeMb: 0,
    },
    {
      id: 'supabase',
      label: 'Supabase Storage (Ảnh + APK/ZIP ≤ 50MB)',
      configured: isSupabaseConfigured(),
      supportsImages: true,
      supportsPackages: true,
      maxPackageSizeMb: 50,
    },
    {
      id: 'imagekit',
      label: 'ImageKit.io (20GB Ảnh CDN tự động)',
      configured: isImageKitConfigured(),
      supportsImages: true,
      supportsPackages: false,
      maxPackageSizeMb: 0,
    },
  ];
}

async function createSupabaseSignedUpload(options: {
  folder: UploadFolder;
  visibility: UploadVisibility;
  fileName: string;
}): Promise<SignedUploadPayload> {
  if (!isSupabaseConfigured()) {
    throw new AppError(
      'Chưa cấu hình SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong server/.env',
      400
    );
  }

  const bucket =
    options.visibility === 'private' ? env.supabasePrivateBucket : env.supabasePublicBucket;
  const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const safeFile = sanitizeFileName(options.fileName);
  const objectPath = `${options.folder}/${uniquePrefix}-${safeFile}`;
  const encodedBucket = encodeURIComponent(bucket);
  const encodedPath = encodeStoragePath(objectPath);

  const signEndpoint = `${env.supabaseUrl}/storage/v1/object/upload/sign/${encodedBucket}/${encodedPath}`;
  const response = await fetch(signEndpoint, {
    method: 'POST',
    headers: {
      apikey: env.supabaseServiceRoleKey,
      Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
      'Content-Type': 'application/json',
      'x-upsert': 'true',
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({}),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    message?: string;
    error?: string;
  };

  if (!response.ok || !payload.url) {
    throw new AppError(
      `Supabase Storage lỗi (${response.status}): ${payload.message || payload.error || 'Không tạo được signed upload URL'}`,
      502
    );
  }

  const fullUploadUrl = payload.url.startsWith('http')
    ? payload.url
    : `${env.supabaseUrl}/storage/v1${payload.url.startsWith('/') ? '' : '/'}${payload.url}`;

  const publicUrl =
    options.visibility === 'public'
      ? `${env.supabaseUrl}/storage/v1/object/public/${encodedBucket}/${encodedPath}`
      : null;

  return {
    provider: 'supabase',
    uploadUrl: fullUploadUrl,
    method: 'PUT',
    fields: {},
    publicUrl,
    storageKey: `supabase://${bucket}/${objectPath}`,
  };
}

/**
 * Generates a short-lived signed upload payload so Admin browsers can upload directly
 * without exposing API secrets or service role keys to the frontend.
 */
export async function createSignedUpload(options: {
  provider: StorageProviderId;
  kind: UploadKind;
  visibility: UploadVisibility;
  folder: UploadFolder;
  fileName: string;
}): Promise<SignedUploadPayload> {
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
      publicUrl: null,
      storageKey: null,
    };
  }

  if (options.provider === 'supabase') {
    return createSupabaseSignedUpload({
      folder: options.folder,
      visibility: options.visibility,
      fileName: options.fileName,
    });
  }

  if (options.provider === 'imagekit') {
    if (!isImageKitConfigured()) {
      throw new AppError(
        'Chưa cấu hình IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY hoặc IMAGEKIT_URL_ENDPOINT trong server/.env',
        400
      );
    }

    const token = crypto.randomUUID();
    const expire = String(Math.floor(Date.now() / 1000) + 180);
    const signature = crypto
      .createHmac('sha1', env.imagekitPrivateKey)
      .update(`${token}${expire}`)
      .digest('hex');

    const baseFolder = env.imagekitFolder.replace(/^\/+|\/+$/g, '') || 'kodexi';
    const targetFolder = `/${baseFolder}/${options.folder}`;

    return {
      provider: 'imagekit',
      uploadUrl: 'https://upload.imagekit.io/api/v1/files/upload',
      method: 'POST',
      fields: {
        publicKey: env.imagekitPublicKey,
        token,
        expire,
        signature,
        fileName: sanitizeFileName(options.fileName),
        folder: targetFolder,
        useUniqueFileName: 'true',
      },
      publicUrl: null,
      storageKey: null,
    };
  }

  throw new AppError(`Nhà cung cấp lưu trữ "${options.provider}" chưa được hỗ trợ`, 400);
}

/**
 * Creates a short-lived signed download URL for private files stored in Supabase Storage.
 */
export async function createSignedDownloadUrl(
  storageKey: string,
  expiresInSeconds = 900
): Promise<string> {
  if (!storageKey.startsWith('supabase://')) {
    throw new AppError('Định dạng storageKey chưa được hỗ trợ tải qua Signed URL', 400);
  }
  if (!isSupabaseConfigured()) {
    throw new AppError('Chưa cấu hình Supabase Storage trong server/.env', 400);
  }

  const withoutScheme = storageKey.slice('supabase://'.length);
  const slashIdx = withoutScheme.indexOf('/');
  if (slashIdx <= 0) {
    throw new AppError('storageKey không hợp lệ', 400);
  }

  const bucket = withoutScheme.slice(0, slashIdx);
  const objectPath = withoutScheme.slice(slashIdx + 1);
  const endpoint = `${env.supabaseUrl}/storage/v1/object/sign/${encodeURIComponent(
    bucket
  )}/${encodeStoragePath(objectPath)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: env.supabaseServiceRoleKey,
      Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({ expiresIn: expiresInSeconds }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    signedURL?: string;
    signedUrl?: string;
    message?: string;
  };
  const signedPath = payload.signedURL || payload.signedUrl;

  if (!response.ok || !signedPath) {
    throw new AppError(
      `Không tạo được link tải tạm Supabase (${response.status}): ${payload.message || 'Lỗi không xác định'}`,
      502
    );
  }

  return signedPath.startsWith('http')
    ? signedPath
    : `${env.supabaseUrl}/storage/v1${signedPath.startsWith('/') ? '' : '/'}${signedPath}`;
}
