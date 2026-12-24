import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiUploadCloud, FiTrash2, FiImage, FiAlertCircle } from 'react-icons/fi';
import { uploadApi } from '@/api/services';
import Spinner from '@/components/common/Spinner';

const ImageUploader = ({
  label = 'Featured Image',
  value,
  onChange,
  folder = '/blogsphere/posts',
  compact = false,
}) => {
  const inputRef = useRef(null);
  const [configured, setConfigured] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let active = true;
    uploadApi
      .status()
      .then((res) => {
        if (active) setConfigured(Boolean(res.configured));
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5 MB or smaller');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const auth = await uploadApi.getAuth();
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', file.name);
      formData.append('folder', folder);
      formData.append('publicKey', auth.publicKey);
      formData.append('signature', auth.signature);
      formData.append('expire', String(auth.expire));
      formData.append('token', auth.token);

      const { data } = await axios.post('https://upload.imagekit.io/api/v1/files/upload', formData, {
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      onChange({ url: data.url, fileId: data.fileId || '' });
      toast.success('Image uploaded via ImageKit');
    } catch (err) {
      toast.error(
        err.userMessage || err.response?.data?.message || 'Image upload failed. Check ImageKit config.'
      );
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      {label && <label className="label">{label}</label>}

      {value?.url && !compact && (
        <div className="relative mb-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          <img src={value.url} alt="Uploaded preview" className="max-h-56 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange({ url: '', fileId: '' })}
            className="btn-danger absolute right-2 top-2 px-2.5 py-1.5 text-xs"
            title="Remove image"
          >
            <FiTrash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {configured === false ? (
        <div className="space-y-2">
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              ImageKit is not configured yet in <code className="font-mono">server/.env</code>. You
              can paste a direct image URL below until keys are added.
            </span>
          </div>
          <input
            type="url"
            value={value?.url || ''}
            onChange={(e) => onChange({ url: e.target.value, fileId: '' })}
            placeholder="https://example.com/image.jpg"
            className="input"
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading || configured === null}
            onClick={() => inputRef.current?.click()}
            className="btn-secondary"
          >
            {uploading ? (
              <>
                <Spinner size="sm" /> Uploading {progress}%
              </>
            ) : (
              <>
                {value?.url ? <FiImage className="h-4 w-4" /> : <FiUploadCloud className="h-4 w-4" />}
                {value?.url ? 'Replace Image' : 'Upload with ImageKit'}
              </>
            )}
          </button>
          {compact && value?.url && (
            <button
              type="button"
              onClick={() => onChange({ url: '', fileId: '' })}
              className="btn-ghost text-xs text-red-600 dark:text-red-400"
            >
              Remove
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
