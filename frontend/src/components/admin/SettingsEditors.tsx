import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Lock, Plus, Save, Trash2 } from 'lucide-react';
import type {
  MediaFile,
  SectionVisibility,
  SiteSettings,
} from '../../../../shared/portfolioTypes';
import { portfolioApi } from '../../utils/api';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageUploadField } from './ImageUploadField';
import {
  INPUT_CLASS,
  LABEL_CLASS,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  SECTION_CARD_CLASS,
  formatBytes,
} from './adminTypes';

const ACCENT_PRESETS = [
  { name: 'Cobalt Blue', hex: '#3b82f6' },
  { name: 'Electric Violet', hex: '#8b5cf6' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Cyan', hex: '#06b6d4' },
  { name: 'Amber', hex: '#f59e0b' },
];

const SECTION_LABELS: Array<[keyof SectionVisibility, string]> = [
  ['hero', 'Hero Section'],
  ['stats', 'Hero Statistics Bar'],
  ['marquee', 'About Marquee Ticker'],
  ['about', 'About Me Section'],
  ['services', 'Services Section'],
  ['projects', 'Projects Section'],
  ['skills', 'Skills Section'],
  ['process', 'Work Process Section'],
  ['testimonials', 'Testimonials Section'],
  ['contact', 'Contact Section'],
];

export function WebsiteSettingsEditor({
  initial,
  mediaFiles,
  envManaged,
  onMediaChanged,
  onSave,
  onToast,
  onDirtyChange,
}: {
  initial: SiteSettings;
  mediaFiles: MediaFile[];
  envManaged: boolean;
  onMediaChanged: () => Promise<void>;
  onSave: (value: SiteSettings) => Promise<void>;
  onToast: (kind: 'success' | 'error', text: string) => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [mediaToDelete, setMediaToDelete] = useState<MediaFile | null>(null);
  const [deletingMedia, setDeletingMedia] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState('');

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    setDraft(initial);
  }, [initial]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMedia = async () => {
    if (!mediaToDelete) return;
    setDeletingMedia(true);
    try {
      await portfolioApi.deleteMedia(mediaToDelete.filename);
      setMediaToDelete(null);
      await onMediaChanged();
      onToast('success', 'Uploaded image removed.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to delete file.');
    } finally {
      setDeletingMedia(false);
    }
  };

  const handlePasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      onToast('error', 'New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast('error', 'New passwords do not match.');
      return;
    }
    setChangingPass(true);
    try {
      const res = await portfolioApi.changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('success', res.message);
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Unable to update password.'
      );
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.07] pb-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
            Website Settings
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure branding, navigation, section visibility, maintenance mode, media library, and admin password.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {dirty && (
            <button
              type="button"
              disabled={saving}
              onClick={() => setDraft(initial)}
              className={SECONDARY_BTN_CLASS}
            >
              Discard
            </button>
          )}
          <button
            type="button"
            disabled={saving || !dirty}
            onClick={handleSave}
            className={PRIMARY_BTN_CLASS}
            data-testid="admin-save-btn"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Branding */}
      <section className={SECTION_CARD_CLASS + ' space-y-5'}>
        <h2 className="font-display text-base font-semibold text-white">
          Branding & Footer
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="set-name" className={LABEL_CLASS}>
              Website Name
            </label>
            <input
              id="set-name"
              type="text"
              value={draft.siteName}
              onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="set-logo-text" className={LABEL_CLASS}>
              Logo Text
            </label>
            <input
              id="set-logo-text"
              type="text"
              value={draft.logoText}
              onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="set-accent" className={LABEL_CLASS}>
              Accent Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick accent color"
                value={draft.accentColor}
                onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-white/[0.12] bg-[#09090b] p-1"
              />
              <input
                id="set-accent"
                type="text"
                value={draft.accentColor}
                onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                className={INPUT_CLASS + ' font-mono'}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  title={preset.name}
                  onClick={() => setDraft({ ...draft, accentColor: preset.hex })}
                  className="h-5 w-5 rounded border border-white/20"
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ImageUploadField
            label="Optional Logo Image"
            value={draft.logoImageUrl}
            onChange={(url) => setDraft({ ...draft, logoImageUrl: url })}
            mediaFiles={mediaFiles}
            onMediaChanged={onMediaChanged}
            previewAspect="aspect-[16/9]"
          />
          <ImageUploadField
            label="Optional Favicon"
            value={draft.faviconUrl}
            onChange={(url) => setDraft({ ...draft, faviconUrl: url })}
            mediaFiles={mediaFiles}
            onMediaChanged={onMediaChanged}
            previewAspect="aspect-[16/9]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-footer-intro" className={LABEL_CLASS}>
              Footer Intro Text
            </label>
            <textarea
              id="set-footer-intro"
              rows={2}
              value={draft.footerIntro}
              onChange={(e) => setDraft({ ...draft, footerIntro: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="set-footer-copy" className={LABEL_CLASS}>
              Copyright Notice
            </label>
            <input
              id="set-footer-copy"
              type="text"
              value={draft.footerCopyright}
              onChange={(e) =>
                setDraft({ ...draft, footerCopyright: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      {/* Navigation Links */}
      <section className={SECTION_CARD_CLASS + ' space-y-4'}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            Navigation Links
          </h2>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                navLinks: [
                  ...draft.navLinks,
                  {
                    id: `nav-${Date.now()}`,
                    label: 'Link',
                    href: '#home',
                    visible: true,
                  },
                ],
              })
            }
            className={SECONDARY_BTN_CLASS + ' py-1.5 px-3 text-xs'}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Link</span>
          </button>
        </div>
        <div className="space-y-2.5">
          {draft.navLinks.map((link, idx) => (
            <div
              key={link.id}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1fr_auto_auto] items-center rounded-lg border border-white/[0.08] bg-[#09090b] p-3"
            >
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...draft.navLinks];
                  next[idx] = { ...link, label: e.target.value };
                  setDraft({ ...draft, navLinks: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => {
                  const next = [...draft.navLinks];
                  next[idx] = { ...link, href: e.target.value };
                  setDraft({ ...draft, navLinks: next });
                }}
                className={INPUT_CLASS}
              />
              <label className="flex items-center gap-2 text-xs text-zinc-300 px-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={link.visible}
                  onChange={(e) => {
                    const next = [...draft.navLinks];
                    next[idx] = { ...link, visible: e.target.checked };
                    setDraft({ ...draft, navLinks: next });
                  }}
                  className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600"
                />
                <span>Visible</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    navLinks: draft.navLinks.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove nav link"
                className="rounded-lg border border-red-500/20 p-2 text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section Visibility & Maintenance */}
      <section className={SECTION_CARD_CLASS + ' space-y-5'}>
        <h2 className="font-display text-base font-semibold text-white">
          Section Visibility
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SECTION_LABELS.map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-200 cursor-pointer"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={draft.sectionVisibility[key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    sectionVisibility: {
                      ...draft.sectionVisibility,
                      [key]: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600"
              />
            </label>
          ))}
        </div>

        <div className="border-t border-white/[0.07] pt-5 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.maintenanceMode}
              onChange={(e) =>
                setDraft({ ...draft, maintenanceMode: e.target.checked })
              }
              className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600"
            />
            <div>
              <p className="text-sm font-medium text-white">Maintenance Mode</p>
              <p className="text-xs text-zinc-400">
                When enabled, public visitors see a maintenance screen while signed-in admins keep full access.
              </p>
            </div>
          </label>
          <div>
            <label htmlFor="set-maint-msg" className={LABEL_CLASS}>
              Maintenance Message
            </label>
            <input
              id="set-maint-msg"
              type="text"
              value={draft.maintenanceMessage}
              onChange={(e) =>
                setDraft({ ...draft, maintenanceMessage: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      {/* Media Library Manager */}
      <section className={SECTION_CARD_CLASS + ' space-y-4'}>
        <h2 className="font-display text-base font-semibold text-white">
          Media Library ({mediaFiles.length})
        </h2>
        <ImageUploadField
          label="Upload new image asset"
          value={newMediaUrl}
          onChange={() => setNewMediaUrl('')}
          mediaFiles={mediaFiles}
          onMediaChanged={onMediaChanged}
          helperText="Uploaded images are validated and stored safely for reuse across projects, hero, about, and SEO."
        />
        {mediaFiles.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 pt-2">
            {mediaFiles.map((file) => (
              <div
                key={file.id}
                className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#09090b]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-950">
                  <img
                    src={file.url}
                    alt={file.originalName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs text-zinc-200">
                      {file.originalName}
                    </p>
                    <p className="text-[11px] text-zinc-500 tabular-nums">
                      {formatBytes(file.sizeBytes)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMediaToDelete(file)}
                    aria-label={`Delete ${file.originalName}`}
                    className="shrink-0 rounded-md p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Admin Security / Password Change */}
      <section className={SECTION_CARD_CLASS + ' space-y-4'}>
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-zinc-400" />
          <h2 className="font-display text-base font-semibold text-white">
            Admin Account Security
          </h2>
        </div>

        {envManaged ? (
          <p className="text-sm text-zinc-400 leading-relaxed">
            Your admin credentials are managed via environment variables (
            <code className="text-zinc-200">ADMIN_EMAIL</code> and{' '}
            <code className="text-zinc-200">ADMIN_PASSWORD</code>). Update them in your environment Secrets panel to change your login.
          </p>
        ) : (
          <form
            onSubmit={handlePasswordChange}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end"
          >
            <div>
              <label htmlFor="pw-current" className={LABEL_CLASS}>
                Current Password
              </label>
              <input
                id="pw-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pw-new" className={LABEL_CLASS}>
                New Password (min 8 chars)
              </label>
              <input
                id="pw-new"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pw-confirm" className={LABEL_CLASS}>
                Confirm New Password
              </label>
              <input
                id="pw-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={changingPass}
                className={SECONDARY_BTN_CLASS}
              >
                {changingPass ? 'Updating...' : 'Update Admin Password'}
              </button>
            </div>
          </form>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(mediaToDelete)}
        title="Delete uploaded image?"
        description={`Remove "${mediaToDelete?.originalName || ''}" from the server media library. Make sure no active project or section references it.`}
        confirmLabel="Delete File"
        busy={deletingMedia}
        onConfirm={handleDeleteMedia}
        onCancel={() => setMediaToDelete(null)}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// SEO SETTINGS EDITOR
// ---------------------------------------------------------------------------
export function SeoSettingsEditor({
  initial,
  mediaFiles,
  onMediaChanged,
  onSave,
  onDirtyChange,
}: {
  initial: SiteSettings;
  mediaFiles: MediaFile[];
  onMediaChanged: () => Promise<void>;
  onSave: (value: SiteSettings) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(initial);
  }, [initial]);

  const dirty =
    draft.seoTitle !== initial.seoTitle ||
    draft.seoDescription !== initial.seoDescription ||
    draft.seoKeywords !== initial.seoKeywords ||
    draft.ogImageUrl !== initial.ogImageUrl;

  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.07] pb-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
            SEO Settings
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Update document title, meta description, keywords, and social share image preview.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {dirty && (
            <button
              type="button"
              disabled={saving}
              onClick={() => setDraft(initial)}
              className={SECONDARY_BTN_CLASS}
            >
              Discard
            </button>
          )}
          <button
            type="button"
            disabled={saving || !dirty}
            onClick={handleSave}
            className={PRIMARY_BTN_CLASS}
            data-testid="admin-save-btn"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? 'Saving...' : 'Save SEO Settings'}</span>
          </button>
        </div>
      </div>

      <div className={SECTION_CARD_CLASS + ' space-y-5'}>
        <div>
          <div className="flex justify-between mb-1.5">
            <label htmlFor="seo-title" className="text-xs font-medium text-zinc-300">
              SEO Page Title
            </label>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {draft.seoTitle.length} / 70 recommended
            </span>
          </div>
          <input
            id="seo-title"
            type="text"
            value={draft.seoTitle}
            onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <div className="flex justify-between mb-1.5">
            <label htmlFor="seo-desc" className="text-xs font-medium text-zinc-300">
              Meta Description
            </label>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {draft.seoDescription.length} / 160 recommended
            </span>
          </div>
          <textarea
            id="seo-desc"
            rows={3}
            value={draft.seoDescription}
            onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="seo-keywords" className={LABEL_CLASS}>
            Keywords (comma separated)
          </label>
          <input
            id="seo-keywords"
            type="text"
            value={draft.seoKeywords}
            onChange={(e) => setDraft({ ...draft, seoKeywords: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <ImageUploadField
          label="Open Graph / Social Preview Image"
          value={draft.ogImageUrl}
          onChange={(url) => setDraft({ ...draft, ogImageUrl: url })}
          mediaFiles={mediaFiles}
          onMediaChanged={onMediaChanged}
          previewAspect="aspect-[16/9]"
        />
      </div>

      {/* Live Search Snippet Preview */}
      <div className={SECTION_CARD_CLASS + ' space-y-2'}>
        <p className="text-xs font-medium text-zinc-400">
          Search Engine Snippet Preview
        </p>
        <div className="rounded-lg border border-white/[0.08] bg-[#09090b] p-4 max-w-xl">
          <p className="text-xs text-emerald-400 truncate">
            https://yourportfolio.com
          </p>
          <p className="mt-1 text-base font-medium text-blue-400 leading-snug">
            {draft.seoTitle || draft.siteName}
          </p>
          <p className="mt-1 text-sm text-zinc-400 line-clamp-2">
            {draft.seoDescription}
          </p>
        </div>
      </div>
    </div>
  );
}
