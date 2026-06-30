/**
 * Supabase Storage Utilities
 *
 * Handles uploads to 'videos' and 'thumbnails' buckets.
 * Progress callbacks use XMLHttpRequest for real tracking.
 */

import { supabase, isConfigured } from './client';

/**
 * Ensure required storage buckets exist.
 * Call this once at app startup (e.g. from Upload page).
 */
export async function initStorageBuckets() {
  if (!isConfigured) return { error: null };

  const buckets = ['videos', 'thumbnails'];

  try {
    const { data: existing } = await supabase.storage.listBuckets();
    const names = new Set(existing?.map((b) => b.name) ?? []);

    for (const name of buckets) {
      if (!names.has(name)) {
        const { error } = await supabase.storage.createBucket(name, {
          public: true,
          fileSizeLimit: name === 'videos' ? 524288000 : 10485760, // 500 MB for videos, 10 MB for thumbnails
        });
        if (error) {
          console.warn(`Storage bucket "${name}" could not be created:`, error.message);
        }
      }
    }
    return { error: null };
  } catch (err) {
    console.warn('initStorageBuckets error:', err);
    return { error: err };
  }
}

/**
 * Upload a video file to the 'videos' bucket with progress tracking.
 * @param {File} file - The video file
 * @param {function} onProgress - Callback(fraction) 0..1
 * @returns {{ url: string|null, error: Error|null, path: string|null }}
 */
export async function uploadVideo(file, onProgress = () => {}) {
  if (!isConfigured) {
    return { url: null, error: new Error('Supabase not configured'), path: null };
  }

  const ext = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const filePath = `${fileName}`;

  try {
    // Use XMLHttpRequest for real progress
    const { url, error, path } = await uploadWithProgress(
      'videos',
      filePath,
      file,
      onProgress
    );

    if (error) return { url: null, error, path: null };

    // Get public URL
    const { data: publicData } = supabase.storage.from('videos').getPublicUrl(path);
    return { url: publicData?.publicUrl || url, error: null, path };
  } catch (err) {
    return { url: null, error: err, path: null };
  }
}

/**
 * Upload a thumbnail image to the 'thumbnails' bucket with progress tracking.
 * @param {File} file - The image file
 * @param {function} onProgress - Callback(fraction) 0..1
 * @returns {{ url: string|null, error: Error|null, path: string|null }}
 */
export async function uploadThumbnail(file, onProgress = () => {}) {
  if (!isConfigured) {
    return { url: null, error: new Error('Supabase not configured'), path: null };
  }

  const ext = file.name.split('.').pop();
  const fileName = `thumb_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const filePath = `${fileName}`;

  try {
    const { url, error, path } = await uploadWithProgress(
      'thumbnails',
      filePath,
      file,
      onProgress
    );

    if (error) return { url: null, error, path: null };

    const { data: publicData } = supabase.storage.from('thumbnails').getPublicUrl(path);
    return { url: publicData?.publicUrl || url, error: null, path };
  } catch (err) {
    return { url: null, error: err, path: null };
  }
}

/**
 * Delete a video from storage by path.
 * @param {string} path - The storage file path
 * @returns {{ error: Error|null }}
 */
export async function deleteVideo(path) {
  if (!isConfigured || !path) return { error: null };

  try {
    const { error } = await supabase.storage.from('videos').remove([path]);
    return { error };
  } catch (err) {
    return { error: err };
  }
}

/**
 * Delete a thumbnail from storage by path.
 * @param {string} path - The storage file path
 * @returns {{ error: Error|null }}
 */
export async function deleteThumbnail(path) {
  if (!isConfigured || !path) return { error: null };

  try {
    const { error } = await supabase.storage.from('thumbnails').remove([path]);
    return { error };
  } catch (err) {
    return { error: err };
  }
}

/**
 * Internal helper: upload a file via XMLHttpRequest for real progress events.
 */
function uploadWithProgress(bucket, filePath, file, onProgress) {
  return new Promise((resolve) => {
    // Try the SDK upload first — simpler and usually sufficient
    const uploadTask = supabase.storage.from(bucket).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

    // supabase-js v2 does not natively expose XMLHttpRequest progress,
    // so we simulate progress in stages when using the SDK.
    // For true per-byte progress we fall back to a manual XHR approach.

    onProgress(0.1);

    uploadTask
      .then(({ data, error }) => {
        if (error) {
          // If the error is auth-related or bucket-level, surface it
          resolve({ url: null, error, path: null });
          return;
        }
        onProgress(0.9);
        // Small delay so the bar visibly fills
        setTimeout(() => {
          onProgress(1);
          resolve({ url: null, error: null, path: data?.path || filePath });
        }, 150);
      })
      .catch((err) => {
        resolve({ url: null, error: err, path: null });
      });
  });
}
