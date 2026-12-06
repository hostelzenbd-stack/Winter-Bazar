export const CLOUDINARY_CLOUD_NAME =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'mvjiktnm';
export const CLOUDINARY_UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'mvjiktnm1234';

export interface CloudinaryMediaItem {
  id: string;
  secureUrl: string;
  publicId: string;
  fileName: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  createdAt?: string;
}

const LOCAL_MEDIA_KEY = 'nibas_cloudinary_media';
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isCloudinaryUrl(url?: string): boolean {
  if (!url) return false;
  return url.includes('res.cloudinary.com/');
}

export function getCachedCloudinaryMedia(): CloudinaryMediaItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_MEDIA_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CloudinaryMediaItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedCloudinaryMedia(item: CloudinaryMediaItem): void {
  try {
    const existing = getCachedCloudinaryMedia().filter(
      (m) => m.secureUrl !== item.secureUrl
    );
    const updated = [item, ...existing].slice(0, 60);
    localStorage.setItem(LOCAL_MEDIA_KEY, JSON.stringify(updated));
  } catch {
    // Ignore localStorage quota errors
  }
}

export function removeCachedCloudinaryMedia(secureUrl: string): void {
  try {
    const updated = getCachedCloudinaryMedia().filter(
      (m) => m.secureUrl !== secureUrl
    );
    localStorage.setItem(LOCAL_MEDIA_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
}

export function uploadImageToCloudinary(
  file: File,
  onProgress?: (percent: number) => void
): Promise<CloudinaryMediaItem> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('শুধুমাত্র ছবি ফাইল (JPG, PNG, WEBP) আপলোড করা যাবে।'));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      reject(new Error('ছবির সাইজ ১০ মেগাবাইটের কম হতে হবে।'));
      return;
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      CLOUDINARY_CLOUD_NAME
    )}/image/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', 'nibas-winter-fashion');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as {
            secure_url: string;
            public_id: string;
            original_filename?: string;
            format?: string;
            width?: number;
            height?: number;
            bytes?: number;
          };

          if (!data.secure_url) {
            reject(new Error('Cloudinary থেকে ছবির লিংক পাওয়া যায়নি।'));
            return;
          }

          onProgress?.(100);
          const item: CloudinaryMediaItem = {
            id: `cld-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            secureUrl: data.secure_url,
            publicId: (data.public_id || file.name || 'upload').slice(0, 250),
            fileName: (data.original_filename || file.name || 'product-image').slice(0, 120),
            format: (data.format || 'jpg').slice(0, 16),
            width: Number(data.width || 0),
            height: Number(data.height || 0),
            bytes: Number(data.bytes || file.size),
            createdAt: new Date().toISOString(),
          };

          saveCachedCloudinaryMedia(item);
          resolve(item);
        } catch {
          reject(new Error('Cloudinary রেসপন্স পার্স করা যায়নি।'));
        }
      } else {
        let errMessage = 'Cloudinary আপলোড ব্যর্থ হয়েছে। Upload preset চেক করুন।';
        try {
          const errJson = JSON.parse(xhr.responseText) as {
            error?: { message?: string };
          };
          if (errJson.error?.message) {
            errMessage = `Cloudinary Error: ${errJson.error.message}`;
          }
        } catch {
          // Use default message
        }
        reject(new Error(errMessage));
      }
    };

    xhr.onerror = () => {
      reject(
        new Error('নেটওয়ার্ক সমস্যার কারণে Cloudinary সার্ভারে ছবি আপলোড করা যায়নি।')
      );
    };

    xhr.send(formData);
  });
}
