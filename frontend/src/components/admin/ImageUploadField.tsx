import { useRef, useState, type ChangeEvent } from 'react';
import {
  Image as ImageIcon,
  Library,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { MediaFile } from '../../../../shared/portfolioTypes';
import { portfolioApi } from '../../utils/api';
import { INPUT_CLASS, LABEL_CLASS, formatBytes } from './adminTypes';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 4 * 1024 * 1024;

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  mediaFiles: MediaFile[];
  onMediaChanged: () => void;
  helperText?: string;
  previewAspect?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  mediaFiles,
  onMediaChanged,
  helperText,
  previewAspect = 'aspect-[16/10]',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Only JPEG, PNG, and WebP images are supported.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 4 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await portfolioApi.uploadMedia({
        dataBase64: dataUrl,
        originalName: file.name,
        mimeType: file.type,
      });
      onChange(res.data.url);
      onMediaChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className={LABEL_CLASS + ' mb-0'}>{label}</label>
        <div className="flex items-center gap-2">
          {mediaFiles.length > 0 && (
            <button
              type="button"
              onClick={() => setShowLibrary((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/[0.06] transition-colors"
            >
              <Library className="w-3.5 h-3.5" />
              <span>{showLibrary ? 'Hide Library' : 'Library'}</span>
            </button>
          )}
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/35 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300 hover:bg-blue-500/20 disabled:opacity-50 transition-colors"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? 'Uploading...' : value ? 'Replace' : 'Upload'}</span>
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label={`Remove ${label}`}
              className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] px-2 py-1 text-xs text-zinc-400 hover:text-red-300 hover:border-red-500/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 items-start">
        <div
          className={`${previewAspect} w-full overflow-hidden rounded-lg border border-white/[0.1] bg-[#09090b] flex items-center justify-center`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-zinc-600" />
          )}
        </div>
        <div className="space-y-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/api/media/... or https://..."
            className={INPUT_CLASS}
          />
          <p className="text-xs text-zinc-500">
            {helperText || 'JPEG, PNG, or WebP up to 4 MB. You can also paste a direct image URL.'}
          </p>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
      </div>

      {showLibrary && (
        <div className="rounded-lg border border-white/[0.1] bg-[#09090b] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-300">
              Uploaded Media ({mediaFiles.length})
            </span>
            <button
              type="button"
              onClick={() => setShowLibrary(false)}
              className="text-zinc-500 hover:text-zinc-300"
              aria-label="Close media library"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
            {mediaFiles.map((file) => {
              const selected = value === file.url;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => {
                    onChange(file.url);
                    setShowLibrary(false);
                  }}
                  className={`group overflow-hidden rounded-lg border text-left transition-colors ${
                    selected
                      ? 'border-blue-500 ring-1 ring-blue-500'
                      : 'border-white/[0.08] hover:border-white/[0.25]'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-950">
                    <img
                      src={file.url}
                      alt={file.originalName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-2 py-1.5 bg-[#101014]">
                    <p className="truncate text-[11px] text-zinc-200">{file.originalName}</p>
                    <p className="text-[10px] text-zinc-500 tabular-nums">
                      {formatBytes(file.sizeBytes)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
