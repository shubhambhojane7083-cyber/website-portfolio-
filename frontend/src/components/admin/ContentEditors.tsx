import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  AboutContent,
  ContactConfig,
  HeroContent,
  MediaFile,
  ProcessIconKey,
  ServiceIconKey,
  ServiceItem,
  SkillIconKey,
  SkillItem,
  SocialLinkItem,
  SocialPlatform,
  StatisticItem,
  TestimonialItem,
  WorkProcessStep,
} from '../../../../shared/portfolioTypes';
import { ImageUploadField } from './ImageUploadField';
import {
  INPUT_CLASS,
  LABEL_CLASS,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  SECTION_CARD_CLASS,
} from './adminTypes';

function EditorHeader({
  title,
  description,
  dirty,
  saving,
  onSave,
  onReset,
}: {
  title: string;
  description: string;
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.07] pb-4">
      <div>
        <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-zinc-400">{description}</p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        {dirty && (
          <button
            type="button"
            disabled={saving}
            onClick={onReset}
            className={SECONDARY_BTN_CLASS}
          >
            Discard
          </button>
        )}
        <button
          type="button"
          disabled={saving || !dirty}
          onClick={onSave}
          className={PRIMARY_BTN_CLASS}
          data-testid="admin-save-btn"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
}

function reorderList<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  return copy;
}

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------------------------------------------------------------------
// 1. HERO EDITOR
// ---------------------------------------------------------------------------
export function HeroEditor({
  initial,
  mediaFiles,
  onMediaChanged,
  onSave,
  onDirtyChange,
}: {
  initial: HeroContent;
  mediaFiles: MediaFile[];
  onMediaChanged: () => void;
  onSave: (value: HeroContent) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState<HeroContent>(initial);
  const [saving, setSaving] = useState(false);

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

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Hero Section"
        description="Edit headline copy, availability status, portrait, CTAs, and visible hero elements."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setDraft(initial)}
      />

      <div className={SECTION_CARD_CLASS + ' space-y-5'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hero-greeting" className={LABEL_CLASS}>
              Greeting / Intro Line
            </label>
            <input
              id="hero-greeting"
              type="text"
              value={draft.greeting}
              onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hero-availability" className={LABEL_CLASS}>
              Availability Status
            </label>
            <input
              id="hero-availability"
              type="text"
              value={draft.availability}
              onChange={(e) => setDraft({ ...draft, availability: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="hero-headline" className={LABEL_CLASS}>
            Main Headline
          </label>
          <input
            id="hero-headline"
            type="text"
            value={draft.headline}
            onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="hero-description" className={LABEL_CLASS}>
            Description
          </label>
          <textarea
            id="hero-description"
            rows={4}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-white/[0.07]">
          <div>
            <label htmlFor="hero-btn1-text" className={LABEL_CLASS}>
              Primary Button Text
            </label>
            <input
              id="hero-btn1-text"
              type="text"
              value={draft.primaryButtonText}
              onChange={(e) => setDraft({ ...draft, primaryButtonText: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hero-btn1-href" className={LABEL_CLASS}>
              Primary Button Link
            </label>
            <input
              id="hero-btn1-href"
              type="text"
              value={draft.primaryButtonHref}
              onChange={(e) => setDraft({ ...draft, primaryButtonHref: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hero-btn2-text" className={LABEL_CLASS}>
              Secondary Button Text
            </label>
            <input
              id="hero-btn2-text"
              type="text"
              value={draft.secondaryButtonText}
              onChange={(e) => setDraft({ ...draft, secondaryButtonText: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hero-btn2-href" className={LABEL_CLASS}>
              Secondary Button Link
            </label>
            <input
              id="hero-btn2-href"
              type="text"
              value={draft.secondaryButtonHref}
              onChange={(e) => setDraft({ ...draft, secondaryButtonHref: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/[0.07] space-y-4">
          <ImageUploadField
            label="Hero Portrait Image"
            value={draft.portraitUrl}
            onChange={(url) => setDraft({ ...draft, portraitUrl: url })}
            mediaFiles={mediaFiles}
            onMediaChanged={onMediaChanged}
            previewAspect="aspect-[4/5]"
            helperText="Leave empty to use the built-in developer portrait."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="hero-cap-title" className={LABEL_CLASS}>
                Portrait Caption Name
              </label>
              <input
                id="hero-cap-title"
                type="text"
                value={draft.captionTitle}
                onChange={(e) => setDraft({ ...draft, captionTitle: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="hero-cap-sub" className={LABEL_CLASS}>
                Portrait Subtitle
              </label>
              <input
                id="hero-cap-sub"
                type="text"
                value={draft.captionSubtitle}
                onChange={(e) => setDraft({ ...draft, captionSubtitle: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="hero-cap-loc" className={LABEL_CLASS}>
                Location Label
              </label>
              <input
                id="hero-cap-loc"
                type="text"
                value={draft.captionLocation}
                onChange={(e) => setDraft({ ...draft, captionLocation: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.07]">
          <p className={LABEL_CLASS + ' mb-2.5'}>Visible Hero Elements</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['showAvailability', 'Availability badge'],
                ['showPortrait', 'Portrait panel'],
                ['showSocials', 'Social links row'],
                ['showSecondaryButton', 'Secondary CTA button'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#09090b] px-3 py-2.5 text-sm text-zinc-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                  className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. ABOUT EDITOR
// ---------------------------------------------------------------------------
export function AboutEditor({
  initial,
  mediaFiles,
  onMediaChanged,
  onSave,
  onDirtyChange,
}: {
  initial: AboutContent;
  mediaFiles: MediaFile[];
  onMediaChanged: () => void;
  onSave: (value: AboutContent) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState<AboutContent>(initial);
  const [marqueeText, setMarqueeText] = useState(initial.marqueeItems.join(', '));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(initial);
    setMarqueeText(initial.marqueeItems.join(', '));
  }, [initial]);

  const computed: AboutContent = {
    ...draft,
    marqueeItems: marqueeText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };

  const dirty = JSON.stringify(computed) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(computed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="About Me"
        description="Edit your biography, experience summary, optional profile photo, marquee keywords, and achievements."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => {
          setDraft(initial);
          setMarqueeText(initial.marqueeItems.join(', '));
        }}
      />

      <div className={SECTION_CARD_CLASS + ' space-y-5'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="about-eyebrow" className={LABEL_CLASS}>
              Section Eyebrow
            </label>
            <input
              id="about-eyebrow"
              type="text"
              value={draft.eyebrow}
              onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="about-heading" className={LABEL_CLASS}>
              Heading
            </label>
            <input
              id="about-heading"
              type="text"
              value={draft.heading}
              onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="about-desc" className={LABEL_CLASS}>
            Primary Biography
          </label>
          <textarea
            id="about-desc"
            rows={3}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="about-extra" className={LABEL_CLASS}>
            Secondary Paragraph / Introduction
          </label>
          <textarea
            id="about-extra"
            rows={3}
            value={draft.extra}
            onChange={(e) => setDraft({ ...draft, extra: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="about-exp" className={LABEL_CLASS}>
              Experience Summary
            </label>
            <input
              id="about-exp"
              type="text"
              value={draft.experienceSummary}
              onChange={(e) => setDraft({ ...draft, experienceSummary: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="about-note" className={LABEL_CLASS}>
              Footer Note under Stats
            </label>
            <input
              id="about-note"
              type="text"
              value={draft.editableNote}
              onChange={(e) => setDraft({ ...draft, editableNote: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="about-marquee" className={LABEL_CLASS}>
            Ticker Marquee Items (comma separated)
          </label>
          <input
            id="about-marquee"
            type="text"
            value={marqueeText}
            onChange={(e) => setMarqueeText(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <ImageUploadField
          label="Optional About Section Portrait"
          value={draft.portraitUrl}
          onChange={(url) => setDraft({ ...draft, portraitUrl: url })}
          mediaFiles={mediaFiles}
          onMediaChanged={onMediaChanged}
          previewAspect="aspect-[4/3]"
        />
      </div>

      <div className={SECTION_CARD_CLASS + ' space-y-4'}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            Achievements & Milestones
          </h2>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                achievements: [
                  ...draft.achievements,
                  { id: newId(), title: '', description: '' },
                ],
              })
            }
            className={SECONDARY_BTN_CLASS + ' py-1.5 px-3 text-xs'}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Achievement</span>
          </button>
        </div>

        {draft.achievements.length === 0 ? (
          <p className="text-sm text-zinc-500">No achievements added yet.</p>
        ) : (
          <div className="space-y-3">
            {draft.achievements.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-3 rounded-lg border border-white/[0.08] bg-[#09090b] p-3 sm:grid-cols-[1fr_1.6fr_auto] items-start"
              >
                <input
                  type="text"
                  value={item.title}
                  placeholder="Achievement title"
                  onChange={(e) => {
                    const next = [...draft.achievements];
                    next[idx] = { ...item, title: e.target.value };
                    setDraft({ ...draft, achievements: next });
                  }}
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  value={item.description}
                  placeholder="Short description"
                  onChange={(e) => {
                    const next = [...draft.achievements];
                    next[idx] = { ...item, description: e.target.value };
                    setDraft({ ...draft, achievements: next });
                  }}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      achievements: draft.achievements.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove achievement"
                  className="rounded-lg border border-red-500/25 p-2.5 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. STATISTICS EDITOR
// ---------------------------------------------------------------------------
export function StatisticsEditor({
  initial,
  onSave,
  onDirtyChange,
}: {
  initial: StatisticItem[];
  onSave: (items: StatisticItem[]) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [items, setItems] = useState<StatisticItem[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  const dirty = JSON.stringify(items) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(items.map((item, idx) => ({ ...item, order: idx })));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Statistics"
        description="Update numeric highlights displayed in the Hero stats strip and About section."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setItems(initial)}
      />

      <div className={SECTION_CARD_CLASS + ' space-y-3'}>
        {items.map((stat, idx) => (
          <div
            key={stat.id}
            className="grid grid-cols-1 gap-3 rounded-lg border border-white/[0.08] bg-[#09090b] p-3.5 sm:grid-cols-[110px_1fr_1fr_auto] items-center"
          >
            <input
              type="text"
              value={stat.value}
              placeholder="2+"
              aria-label="Stat value"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...stat, value: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS + ' tabular-nums font-semibold'}
            />
            <input
              type="text"
              value={stat.label}
              placeholder="Years Experience"
              aria-label="Stat label"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...stat, label: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <input
              type="text"
              value={stat.note}
              placeholder="Short note"
              aria-label="Stat note"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...stat, note: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setItems(reorderList(items, idx, -1))}
                aria-label="Move up"
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 hover:text-white disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => setItems(reorderList(items, idx, 1))}
                aria-label="Move down"
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 hover:text-white disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = [...items];
                  next[idx] = { ...stat, visible: !stat.visible };
                  setItems(next);
                }}
                aria-label="Toggle visibility"
                className={`rounded-lg border p-2 ${
                  stat.visible
                    ? 'border-white/[0.08] text-emerald-400'
                    : 'border-white/[0.08] text-zinc-500'
                }`}
              >
                {stat.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                aria-label="Delete statistic"
                className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: newId(),
                value: '10+',
                label: 'New Metric',
                note: 'Highlight',
                order: items.length,
                visible: true,
              },
            ])
          }
          className={SECONDARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          <span>Add Statistic</span>
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. SERVICES EDITOR
// ---------------------------------------------------------------------------
const SERVICE_ICONS: ServiceIconKey[] = [
  'globe',
  'layout',
  'sparkles',
  'rocket',
  'smartphone',
  'refresh',
  'code',
  'layers',
  'cpu',
];

export function ServicesEditor({
  initial,
  mediaFiles,
  onMediaChanged,
  onSave,
  onDirtyChange,
}: {
  initial: ServiceItem[];
  mediaFiles: MediaFile[];
  onMediaChanged: () => void;
  onSave: (items: ServiceItem[]) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [items, setItems] = useState<ServiceItem[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  const dirty = JSON.stringify(items) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(
        items.map((item, idx) => ({
          ...item,
          order: idx,
          number: item.number || `${String(idx + 1).padStart(2, '0')}.`,
        }))
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Services"
        description="Manage offered services, descriptions, icons, deliverables, and display order."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setItems(initial)}
      />

      <div className="space-y-4">
        {items.map((service, idx) => (
          <div key={service.id} className={SECTION_CARD_CLASS + ' space-y-4'}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
              <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                Service {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => setItems(reorderList(items, idx, -1))}
                  aria-label="Move service up"
                  className="rounded-lg border border-white/[0.08] p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => setItems(reorderList(items, idx, 1))}
                  aria-label="Move service down"
                  className="rounded-lg border border-white/[0.08] p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...items];
                    next[idx] = { ...service, visible: !service.visible };
                    setItems(next);
                  }}
                  className="rounded-lg border border-white/[0.08] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/[0.05]"
                >
                  {service.visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  aria-label="Delete service"
                  className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_160px_100px]">
              <div>
                <label className={LABEL_CLASS}>Service Title</label>
                <input
                  type="text"
                  value={service.title}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...service, title: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Icon</label>
                <select
                  value={service.icon}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...service, icon: e.target.value as ServiceIconKey };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                >
                  {SERVICE_ICONS.map((iconKey) => (
                    <option key={iconKey} value={iconKey}>
                      {iconKey}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Number</label>
                <input
                  type="text"
                  value={service.number}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...service, number: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS + ' tabular-nums'}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  rows={2}
                  value={service.description}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...service, description: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Deliverables Line</label>
                <textarea
                  rows={2}
                  value={service.deliverables}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...service, deliverables: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <ImageUploadField
              label="Optional Service Image"
              value={service.imageUrl || ''}
              onChange={(url) => {
                const next = [...items];
                next[idx] = { ...service, imageUrl: url };
                setItems(next);
              }}
              mediaFiles={mediaFiles}
              onMediaChanged={onMediaChanged}
              previewAspect="aspect-[16/9]"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: newId(),
                number: `${String(items.length + 1).padStart(2, '0')}.`,
                title: 'New Service',
                description: 'Describe what you deliver for clients.',
                deliverables: 'Key deliverables',
                icon: 'sparkles',
                imageUrl: '',
                order: items.length,
                visible: true,
              },
            ])
          }
          className={SECONDARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. SKILLS EDITOR
// ---------------------------------------------------------------------------
const SKILL_ICONS: SkillIconKey[] = [
  'html',
  'css',
  'js',
  'react',
  'nextjs',
  'tailwind',
  'node',
  'python',
  'supabase',
  'firebase',
  'git',
  'ai',
];

export function SkillsEditor({
  initial,
  onSave,
  onDirtyChange,
}: {
  initial: SkillItem[];
  onSave: (items: SkillItem[]) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [items, setItems] = useState<SkillItem[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  const dirty = JSON.stringify(items) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(items.map((item, idx) => ({ ...item, order: idx })));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Skills & Technologies"
        description="Edit technologies, category groups, proficiency percentages, and display order."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setItems(initial)}
      />

      <div className={SECTION_CARD_CLASS + ' space-y-3'}>
        {items.map((skill, idx) => (
          <div
            key={skill.id}
            className="grid grid-cols-1 gap-3 rounded-lg border border-white/[0.08] bg-[#09090b] p-3.5 lg:grid-cols-[1.1fr_1.1fr_130px_1fr_auto] items-center"
          >
            <input
              type="text"
              value={skill.name}
              placeholder="React"
              aria-label="Skill name"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...skill, name: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <input
              type="text"
              value={skill.group}
              placeholder="Frontend"
              aria-label="Skill group"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...skill, group: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <select
              value={skill.iconKey}
              aria-label="Skill icon"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...skill, iconKey: e.target.value as SkillIconKey };
                setItems(next);
              }}
              className={INPUT_CLASS}
            >
              {SKILL_ICONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <input
                  type="text"
                  value={skill.levelLabel}
                  aria-label="Proficiency label"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...skill, levelLabel: e.target.value };
                    setItems(next);
                  }}
                  className="bg-transparent text-zinc-300 focus:outline-none w-24"
                />
                <span className="tabular-nums text-zinc-200">{skill.level}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={skill.level}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...skill, level: Number(e.target.value) };
                  setItems(next);
                }}
                className="w-full accent-blue-500"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setItems(reorderList(items, idx, -1))}
                aria-label="Move skill up"
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 hover:text-white disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => setItems(reorderList(items, idx, 1))}
                aria-label="Move skill down"
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 hover:text-white disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = [...items];
                  next[idx] = { ...skill, visible: !skill.visible };
                  setItems(next);
                }}
                aria-label="Toggle visibility"
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-300"
              >
                {skill.visible ? <Eye className="h-3.5 w-3.5 text-emerald-400" /> : <EyeOff className="h-3.5 w-3.5 text-zinc-500" />}
              </button>
              <button
                type="button"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                aria-label="Delete skill"
                className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: newId(),
                name: 'TypeScript',
                group: 'Frontend',
                level: 85,
                levelLabel: 'Advanced',
                iconKey: 'js',
                order: items.length,
                visible: true,
              },
            ])
          }
          className={SECONDARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. WORK PROCESS EDITOR
// ---------------------------------------------------------------------------
const PROCESS_ICONS: ProcessIconKey[] = [
  'compass',
  'pen',
  'code',
  'rocket',
  'check',
  'layers',
];

export function ProcessEditor({
  initial,
  onSave,
  onDirtyChange,
}: {
  initial: WorkProcessStep[];
  onSave: (items: WorkProcessStep[]) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [items, setItems] = useState<WorkProcessStep[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  const dirty = JSON.stringify(items) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(
        items.map((item, idx) => ({
          ...item,
          order: idx,
          number: item.number || String(idx + 1).padStart(2, '0'),
        }))
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Work Process"
        description="Edit your step-by-step client workflow from discovery to launch."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setItems(initial)}
      />

      <div className="space-y-4">
        {items.map((step, idx) => (
          <div key={step.id} className={SECTION_CARD_CLASS + ' space-y-4'}>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                Step {step.number}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => setItems(reorderList(items, idx, -1))}
                  className="rounded-lg border border-white/[0.08] p-1.5 text-zinc-400 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => setItems(reorderList(items, idx, 1))}
                  className="rounded-lg border border-white/[0.08] p-1.5 text-zinc-400 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  className="rounded-lg border border-red-500/20 p-1.5 text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[100px_1fr_160px]">
              <div>
                <label className={LABEL_CLASS}>Step #</label>
                <input
                  type="text"
                  value={step.number}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...step, number: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS + ' tabular-nums'}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Title</label>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...step, title: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Icon</label>
                <select
                  value={step.icon}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...step, icon: e.target.value as ProcessIconKey };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                >
                  {PROCESS_ICONS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Summary</label>
                <input
                  type="text"
                  value={step.summary}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...step, summary: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Details</label>
                <input
                  type="text"
                  value={step.detail}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...step, detail: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: newId(),
                number: String(items.length + 1).padStart(2, '0'),
                title: 'New Step',
                summary: 'Short step summary',
                detail: 'How this step delivers value.',
                icon: 'check',
                order: items.length,
                visible: true,
              },
            ])
          }
          className={SECONDARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          <span>Add Process Step</span>
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. TESTIMONIALS EDITOR
// ---------------------------------------------------------------------------
export function TestimonialsEditor({
  initial,
  mediaFiles,
  onMediaChanged,
  onSave,
  onDirtyChange,
}: {
  initial: TestimonialItem[];
  mediaFiles: MediaFile[];
  onMediaChanged: () => void;
  onSave: (items: TestimonialItem[]) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [items, setItems] = useState<TestimonialItem[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  const dirty = JSON.stringify(items) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(items.map((item, idx) => ({ ...item, order: idx })));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Testimonials"
        description="Manage client reviews, star ratings, roles, and optional avatars."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setItems(initial)}
      />

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={item.id} className={SECTION_CARD_CLASS + ' space-y-4'}>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="text-sm font-medium text-white">
                {item.name || 'New Testimonial'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => setItems(reorderList(items, idx, -1))}
                  className="rounded-lg border border-white/[0.08] p-1.5 text-zinc-400 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => setItems(reorderList(items, idx, 1))}
                  className="rounded-lg border border-white/[0.08] p-1.5 text-zinc-400 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...items];
                    next[idx] = { ...item, visible: !item.visible };
                    setItems(next);
                  }}
                  className="rounded-lg border border-white/[0.08] px-2.5 py-1 text-xs text-zinc-300"
                >
                  {item.visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  className="rounded-lg border border-red-500/20 p-1.5 text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className={LABEL_CLASS}>Client Name</label>
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, name: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Role</label>
                <input
                  type="text"
                  value={item.role}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, role: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Company</label>
                <input
                  type="text"
                  value={item.company}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, company: e.target.value };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Rating (1–5)</label>
                <select
                  value={item.rating}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, rating: Number(e.target.value) };
                    setItems(next);
                  }}
                  className={INPUT_CLASS}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Quote</label>
              <textarea
                rows={2}
                value={item.quote}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, quote: e.target.value };
                  setItems(next);
                }}
                className={INPUT_CLASS}
              />
            </div>

            <ImageUploadField
              label="Optional Client Avatar"
              value={item.avatarUrl || ''}
              onChange={(url) => {
                const next = [...items];
                next[idx] = { ...item, avatarUrl: url };
                setItems(next);
              }}
              mediaFiles={mediaFiles}
              onMediaChanged={onMediaChanged}
              previewAspect="aspect-square"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: newId(),
                name: 'New Client',
                role: 'Founder',
                company: 'Company',
                initials: 'NC',
                accentClass: 'from-blue-600/35 to-indigo-900/40 text-blue-200',
                rating: 5,
                quote: 'Clear communication and fast execution.',
                order: items.length,
                visible: true,
              },
            ])
          }
          className={SECONDARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          <span>Add Testimonial</span>
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. CONTACT CONFIG EDITOR
// ---------------------------------------------------------------------------
export function ContactConfigEditor({
  initial,
  onSave,
  onDirtyChange,
}: {
  initial: ContactConfig;
  onSave: (value: ContactConfig) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState<ContactConfig>(initial);
  const [typesText, setTypesText] = useState(initial.projectTypes.join('\n'));
  const [budgetsText, setBudgetsText] = useState(initial.budgetRanges.join('\n'));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(initial);
    setTypesText(initial.projectTypes.join('\n'));
    setBudgetsText(initial.budgetRanges.join('\n'));
  }, [initial]);

  const computed: ContactConfig = {
    ...draft,
    projectTypes: typesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    budgetRanges: budgetsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
  };

  const dirty = JSON.stringify(computed) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(computed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Contact Information"
        description="Configure your public contact email, location, availability, dropdown options, and form labels."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => {
          setDraft(initial);
          setTypesText(initial.projectTypes.join('\n'));
          setBudgetsText(initial.budgetRanges.join('\n'));
        }}
      />

      <div className={SECTION_CARD_CLASS + ' space-y-5'}>
        <div>
          <label htmlFor="contact-heading" className={LABEL_CLASS}>
            Section Heading
          </label>
          <input
            id="contact-heading"
            type="text"
            value={draft.heading}
            onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="contact-desc" className={LABEL_CLASS}>
            Section Description
          </label>
          <textarea
            id="contact-desc"
            rows={2}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="contact-email" className={LABEL_CLASS}>
              Public Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="contact-loc" className={LABEL_CLASS}>
              Location
            </label>
            <input
              id="contact-loc"
              type="text"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="contact-avail" className={LABEL_CLASS}>
              Availability Status
            </label>
            <input
              id="contact-avail"
              type="text"
              value={draft.availabilityStatus}
              onChange={(e) =>
                setDraft({ ...draft, availabilityStatus: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-white/[0.07]">
          <div>
            <label htmlFor="contact-types" className={LABEL_CLASS}>
              Project Type Options (one per line)
            </label>
            <textarea
              id="contact-types"
              rows={5}
              value={typesText}
              onChange={(e) => setTypesText(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="contact-budgets" className={LABEL_CLASS}>
              Budget Range Options (one per line)
            </label>
            <textarea
              id="contact-budgets"
              rows={5}
              value={budgetsText}
              onChange={(e) => setBudgetsText(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/[0.07]">
          <p className={LABEL_CLASS + ' mb-3'}>Form Field Labels</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                ['fullName', 'Full Name Label'],
                ['email', 'Email Label'],
                ['projectType', 'Project Type Label'],
                ['budgetRange', 'Budget Label'],
                ['message', 'Message Label'],
                ['submitButton', 'Submit Button Text'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="text-[11px] text-zinc-500 block mb-1">{label}</label>
                <input
                  type="text"
                  value={draft.formLabels[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      formLabels: { ...draft.formLabels, [key]: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. SOCIAL LINKS EDITOR
// ---------------------------------------------------------------------------
const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'github',
  'linkedin',
  'instagram',
  'twitter',
  'youtube',
  'website',
];

export function SocialLinksEditor({
  initial,
  onSave,
  onDirtyChange,
}: {
  initial: SocialLinkItem[];
  onSave: (items: SocialLinkItem[]) => Promise<void>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [items, setItems] = useState<SocialLinkItem[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  const dirty = JSON.stringify(items) !== JSON.stringify(initial);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(items.map((item, idx) => ({ ...item, order: idx })));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <EditorHeader
        title="Social Media Links"
        description="Manage social profiles displayed in the hero section, contact section, and footer."
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onReset={() => setItems(initial)}
      />

      <div className={SECTION_CARD_CLASS + ' space-y-3'}>
        {items.map((link, idx) => (
          <div
            key={link.id}
            className="grid grid-cols-1 gap-3 rounded-lg border border-white/[0.08] bg-[#09090b] p-3.5 lg:grid-cols-[130px_130px_150px_1fr_auto] items-center"
          >
            <select
              value={link.platform}
              aria-label="Platform"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...link, platform: e.target.value as SocialPlatform };
                setItems(next);
              }}
              className={INPUT_CLASS}
            >
              {SOCIAL_PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={link.label}
              placeholder="GitHub"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...link, label: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <input
              type="text"
              value={link.handle}
              placeholder="@handle"
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...link, handle: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <input
              type="text"
              value={link.href}
              placeholder="https://..."
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...link, href: e.target.value };
                setItems(next);
              }}
              className={INPUT_CLASS}
            />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setItems(reorderList(items, idx, -1))}
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => setItems(reorderList(items, idx, 1))}
                className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = [...items];
                  next[idx] = { ...link, visible: !link.visible };
                  setItems(next);
                }}
                className="rounded-lg border border-white/[0.08] p-2"
              >
                {link.visible ? (
                  <Eye className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                className="rounded-lg border border-red-500/20 p-2 text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: newId(),
                platform: 'website',
                label: 'Website',
                handle: 'portfolio',
                href: 'https://',
                order: items.length,
                visible: true,
              },
            ])
          }
          className={SECONDARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          <span>Add Social Link</span>
        </button>
      </div>
    </div>
  );
}
