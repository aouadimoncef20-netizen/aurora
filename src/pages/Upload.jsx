import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSupabase } from '../context/SupabaseContext';
import { categories } from '../data/videos';
import { initStorageBuckets, uploadVideo, uploadThumbnail } from '../supabase/storage';
import { supabase, isConfigured } from '../supabase/client';
import { storeBlob } from '../utils/blobStorage';
import './Upload.css';

const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'];
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const Upload = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addToast } = useApp();
  const { user } = useSupabase();

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [videoPreview, setVideoPreview] = useState('');

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState(''); // '', 'video', 'thumbnail', 'metadata', 'done'
  const [error, setError] = useState('');
  const [uploadedVideoId, setUploadedVideoId] = useState(null);

  // Drag state
  const [dragOver, setDragOver] = useState(false);

  const videoInputRef = useRef(null);
  const thumbnailInputRef = useRef(null);

  // Cleanup previews on unmount
  useEffect(() => {
    return () => {
      if (videoPreview) URL.revokeObjectURL(videoPreview);
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    };
  }, [videoPreview, thumbnailPreview]);

  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
  };

  // ---- File handling ----
  const handleVideoDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0];
    if (file) acceptVideoFile(file);
  }, []);

  const handleVideoSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) acceptVideoFile(file);
  };

  const acceptVideoFile = (file) => {
    setError('');
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      setError(t('upload.invalid_video_type', 'Please select a valid video file (MP4, WebM, OGG, MOV, AVI).'));
      return;
    }
    // 500 MB limit
    if (file.size > 500 * 1024 * 1024) {
      setError(t('upload.video_too_large', 'Video file must be under 500 MB.'));
      return;
    }
    setVideoFile(file);
    // Create preview
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoPreview(URL.createObjectURL(file));
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError(t('upload.invalid_image_type', 'Please select a valid image file (JPEG, PNG, WebP, GIF).'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(t('upload.image_too_large', 'Thumbnail must be under 10 MB.'));
      return;
    }
    setThumbnailFile(file);
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };

  const removeVideo = () => {
    setVideoFile(null);
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoPreview('');
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const removeThumbnail = () => {
    setThumbnailFile(null);
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnailPreview('');
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = '';
  };

  // ---- Submit ----
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!title.trim()) {
      setError(t('upload.title_required', 'Video title is required.'));
      return;
    }
    if (!videoFile) {
      setError(t('upload.file_required', 'Please select a video file to upload.'));
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      if (isConfigured) {
        await handleSupabaseUpload();
      } else {
        await handleDemoUpload();
      }
    } catch (err) {
      setError(err.message || 'Upload failed.');
      setUploading(false);
      setProgress(0);
    }
  };

  const handleSupabaseUpload = async () => {
    // 1. Init buckets
    setUploadStage('init');
    await initStorageBuckets();

    // 2. Upload video
    setUploadStage('video');
    setProgress(5);
    const vidResult = await uploadVideo(videoFile, (fraction) => {
      setProgress(Math.round(5 + fraction * 45));
    });
    if (vidResult.error) throw new Error(`Video upload failed: ${vidResult.error.message}`);

    // 3. Upload thumbnail (optional)
    let thumbnailUrl = '';
    if (thumbnailFile) {
      setUploadStage('thumbnail');
      setProgress(55);
      const thumbResult = await uploadThumbnail(thumbnailFile, (fraction) => {
        setProgress(Math.round(55 + fraction * 20));
      });
      if (!thumbResult.error) {
        thumbnailUrl = thumbResult.url;
      }
    } else {
      setProgress(75);
    }

    // 4. Insert metadata row
    setUploadStage('metadata');
    setProgress(80);
    const { data: inserted, error: insertError } = await supabase
      .from('videos')
      .insert({
        title: title.trim(),
        description: description.trim(),
        category: category || null,
        video_url: vidResult.url,
        thumbnail_url: thumbnailUrl || null,
        channel: user?.email?.split('@')[0] || 'User',
        channel_avatar: user?.email?.charAt(0).toUpperCase() || 'U',
        channel_id: user?.id || null,
        duration: '00:00',
        views: 0,
        verified: false,
      })
      .select('id')
      .single();

    if (insertError) {
      throw new Error(`Database insert failed: ${insertError.message}`);
    }

    setProgress(100);
    setUploadStage('done');
    setUploadedVideoId(inserted?.id);

    addToast(
      <span>
        {t('upload.upload_complete')}{' '}
        <button
          className="upload__toast-link"
          onClick={() => navigate(`/watch/${inserted.id}`)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontWeight: 600,
          }}
        >
          {t('upload.go_to_video', 'Go to video')}
        </button>
      </span>,
      'success'
    );

    setUploading(false);
  };

  const handleDemoUpload = async () => {
    // Simulate upload progress
    setUploadStage('video');
    for (let i = 0; i <= 100; i += 5) {
      await new Promise((r) => setTimeout(r, 60));
      setProgress(i);
    }

    setUploadStage('done');
    setUploading(false);

    const videoId = `upload_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    // Store video blob in IndexedDB so it survives page refresh
    if (videoFile) {
      await storeBlob(`video_${videoId}`, videoFile);
    }
    if (thumbnailFile) {
      await storeBlob(`thumb_${videoId}`, thumbnailFile);
    }

    // Create a local video entry
    const newVideo = {
      id: videoId,
      title: title.trim(),
      description: description.trim(),
      category: category || 'All',
      channel: 'You',
      channelAvatar: 'Y',
      channelId: 'you',
      views: '0',
      timestamp: 'Just now',
      duration: '00:00',
      thumbnail: thumbnailPreview || 'https://picsum.photos/seed/upload/320/180',
      verified: false,
      hasLocalBlob: true,
      blobVideoId: `video_${videoId}`,
      blobThumbId: thumbnailFile ? `thumb_${videoId}` : null,
      createdAt: new Date().toISOString(),
    };

    // Save metadata to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('aurora_uploads') || '[]');
      existing.unshift(newVideo);
      localStorage.setItem('aurora_uploads', JSON.stringify(existing));
    } catch {
      // Silently fail
    }

    addToast(t('upload.saved_locally', 'Upload saved locally'), 'success');
    setUploadedVideoId(videoId);
  };

  const handleCancel = () => {
    if (uploading) return;
    setTitle('');
    setDescription('');
    setCategory('');
    setVideoFile(null);
    setThumbnailFile(null);
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setVideoPreview('');
    setThumbnailPreview('');
    setProgress(0);
    setError('');
    setUploadStage('');
    setUploadedVideoId(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = '';
  };

  // ---- Render helpers ----
  const stageLabel = () => {
    switch (uploadStage) {
      case 'init': return t('upload.preparing', 'Preparing storage...');
      case 'video': return t('upload.uploading_video', 'Uploading video...');
      case 'thumbnail': return t('upload.uploading_thumbnail', 'Uploading thumbnail...');
      case 'metadata': return t('upload.saving_metadata', 'Saving video info...');
      case 'done': return t('upload.upload_complete');
      default: return '';
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-page__header">
        <h1>{t('upload.title', 'Upload Video')}</h1>
      </div>

      <form className="upload-form" onSubmit={handleSubmit} noValidate>
        {/* ---- Drop Zone ---- */}
        <div
          className={`upload-dropzone ${dragOver ? 'upload-dropzone--drag-over' : ''} ${videoFile ? 'upload-dropzone--has-file' : ''}`}
          onDrop={handleVideoDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !videoFile && videoInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); videoInputRef.current?.click(); } }}
          aria-label={t('upload.drag_drop')}
        >
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            onChange={handleVideoSelect}
            style={{ display: 'none' }}
            aria-hidden="true"
          />

          {videoPreview ? (
            <div className="upload-preview">
              <video
                src={videoPreview}
                controls
                className="upload-preview__video"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div className="upload-preview__info">
                <span className="upload-preview__name">{videoFile?.name}</span>
                <span className="upload-preview__size">{videoFile ? formatBytes(videoFile.size) : ''}</span>
                <button
                  type="button"
                  className="upload-preview__remove"
                  onClick={(e) => { e.stopPropagation(); removeVideo(); }}
                  aria-label={t('common.remove', 'Remove')}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="upload-dropzone__placeholder">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)" aria-hidden="true">
                <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>
              </svg>
              <p className="upload-dropzone__text">{t('upload.drag_drop')}</p>
              <p className="upload-dropzone__or">{t('upload.or')}</p>
              <span className="upload-dropzone__browse">{t('upload.browse')}</span>
              <p className="upload-dropzone__hint">{t('upload.accepted_formats', 'MP4, WebM, OGG, MOV, AVI — up to 500 MB')}</p>
            </div>
          )}
        </div>

        {/* ---- Form Fields ---- */}
        <div className="upload-form__fields">
          <div className="upload-field">
            <label htmlFor="upload-title" className="upload-field__label">
              {t('upload.video_title')} <span className="upload-field__required">*</span>
            </label>
            <input
              id="upload-title"
              type="text"
              className="upload-field__input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('upload.video_title_placeholder', 'Enter your video title')}
              required
              disabled={uploading}
              maxLength={120}
            />
          </div>

          <div className="upload-field">
            <label htmlFor="upload-desc" className="upload-field__label">
              {t('upload.description')}
            </label>
            <textarea
              id="upload-desc"
              className="upload-field__textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('upload.description_placeholder', 'Tell viewers about your video...')}
              rows={4}
              disabled={uploading}
              maxLength={5000}
            />
          </div>

          <div className="upload-field">
            <label htmlFor="upload-category" className="upload-field__label">
              {t('upload.category')}
            </label>
            <select
              id="upload-category"
              className="upload-field__select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={uploading}
            >
              <option value="">{t('upload.select_category')}</option>
              {categories.filter((c) => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="upload-field">
            <label htmlFor="upload-thumbnail" className="upload-field__label">
              {t('upload.thumbnail')}
            </label>
            <div
              className="upload-thumbnail-picker"
              onClick={() => thumbnailInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); thumbnailInputRef.current?.click(); } }}
            >
              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/*"
                onChange={handleThumbnailSelect}
                style={{ display: 'none' }}
                aria-hidden="true"
                disabled={uploading}
              />

              {thumbnailPreview ? (
                <div className="upload-thumbnail-preview">
                  <img src={thumbnailPreview} alt={t('upload.thumbnail_preview', 'Thumbnail preview')} />
                  <button
                    type="button"
                    className="upload-thumbnail-preview__remove"
                    onClick={(e) => { e.stopPropagation(); removeThumbnail(); }}
                    aria-label={t('common.remove', 'Remove')}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="upload-thumbnail-picker__placeholder">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="var(--text-tertiary)" aria-hidden="true">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                  </svg>
                  <span>{t('upload.choose_thumbnail', 'Choose thumbnail image')}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ---- Error ---- */}
        {error && (
          <div className="upload-form__error" role="alert">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* ---- Progress ---- */}
        {uploading && (
          <div className="upload-progress">
            <div className="upload-progress__bar">
              <div
                className="upload-progress__fill"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            <div className="upload-progress__info">
              <span className="upload-progress__stage">{stageLabel()}</span>
              <span className="upload-progress__percent">{progress}%</span>
            </div>
            {videoFile && (
              <div className="upload-progress__bytes">
                {formatBytes((videoFile.size * progress) / 100)} / {formatBytes(videoFile.size)}
              </div>
            )}
          </div>
        )}

        {/* ---- Action Buttons ---- */}
        <div className="upload-form__actions">
          <button
            type="button"
            className="upload-form__cancel"
            onClick={handleCancel}
            disabled={uploading}
          >
            {t('upload.cancel')}
          </button>
          <button
            type="submit"
            className="upload-form__submit"
            disabled={uploading || !title.trim() || !videoFile}
          >
            {uploading ? (
              <>
                <span className="upload-form__spinner" aria-hidden="true" />
                {t('upload.uploading')}
              </>
            ) : (
              t('upload.upload', 'Upload')
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Upload;
