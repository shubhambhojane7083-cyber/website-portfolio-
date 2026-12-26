import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { MediaFile, ProjectItem } from '../../../../shared/portfolioTypes';
import { portfolioApi } from '../../utils/api';
import { ProjectModal } from '../ProjectModal';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageUploadField } from './ImageUploadField';
import {
  INPUT_CLASS,
  LABEL_CLASS,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  SECTION_CARD_CLASS,
} from './adminTypes';

interface ProjectsManagerProps {
  projects: ProjectItem[];
  mediaFiles: MediaFile[];
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error', text: string) => void;
}

type DraftProject = Omit<ProjectItem, 'id' | 'order'> & { id?: string; order?: number };

const EMPTY_PROJECT: DraftProject = {
  title: '',
  subtitle: '',
  category: 'Websites',
  year: String(new Date().getFullYear()),
  description: '',
  overview: '',
  highlights: [],
  tags: [],
  image: '',
  additionalImages: [],
  imageAlt: '',
  visualType: 'image',
  liveUrl: '',
  sourceUrl: '',
  isPlaceholderLinks: false,
  featured: false,
  status: 'published',
};

export function ProjectsManager({
  projects,
  mediaFiles,
  onRefresh,
  onToast,
}: ProjectsManagerProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editing, setEditing] = useState<DraftProject | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => a.order - b.order),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedProjects.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [sortedProjects, query, categoryFilter, statusFilter]);

  const openCreate = () => {
    setEditing({ ...EMPTY_PROJECT });
    setTagsInput('');
    setHighlightsInput('');
    setNewGalleryUrl('');
  };

  const openEdit = (project: ProjectItem) => {
    setEditing({ ...project });
    setTagsInput(project.tags.join(', '));
    setHighlightsInput(project.highlights.join('\n'));
    setNewGalleryUrl('');
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      onToast('error', 'Project title is required.');
      return;
    }

    setSaving(true);
    const payload: Partial<ProjectItem> = {
      ...editing,
      title: editing.title.trim(),
      subtitle: editing.subtitle.trim(),
      description: editing.description.trim(),
      overview: editing.overview.trim() || editing.description.trim(),
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      highlights: highlightsInput
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean),
      imageAlt: editing.imageAlt.trim() || `${editing.title.trim()} preview`,
    };

    try {
      if (editing.id) {
        await portfolioApi.updateProject(editing.id, payload);
        onToast('success', `Updated "${payload.title}".`);
      } else {
        await portfolioApi.createProject(payload);
        onToast('success', `Created "${payload.title}".`);
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUpdate = async (project: ProjectItem, patch: Partial<ProjectItem>) => {
    try {
      await portfolioApi.updateProject(project.id, patch);
      await onRefresh();
      onToast('success', `Updated "${project.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to update project.');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sortedProjects.length) return;
    const next = [...sortedProjects];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    try {
      await portfolioApi.reorderProjects(next.map((p) => p.id));
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to reorder projects.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await portfolioApi.deleteProject(deleteTarget.id);
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', `Deleted "${deleteTarget.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  const addGalleryImage = (url: string) => {
    if (!editing || !url.trim()) return;
    setEditing({
      ...editing,
      additionalImages: [...(editing.additionalImages || []), url.trim()],
    });
    setNewGalleryUrl('');
  };

  const removeGalleryImage = (idx: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      additionalImages: (editing.additionalImages || []).filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
            Projects Manager
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create, edit, preview, reorder, publish, or save portfolio projects as drafts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className={PRIMARY_BTN_CLASS}
          data-testid="add-project-btn"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects by title or tech..."
            className={INPUT_CLASS + ' pl-9'}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-white/[0.12] bg-[#101014] px-3 py-2 text-xs text-zinc-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Websites">Websites</option>
            <option value="Applications">Applications</option>
            <option value="AI Projects">AI Projects</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
            className="rounded-lg border border-white/[0.12] bg-[#101014] px-3 py-2 text-xs text-zinc-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Projects List */}
      <div className="rounded-xl border border-white/[0.08] bg-[#101014] divide-y divide-white/[0.06] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-sm text-zinc-400">No matching projects found.</p>
          </div>
        ) : (
          filtered.map((project) => {
            const globalIdx = sortedProjects.findIndex((p) => p.id === project.id);
            return (
              <div
                key={project.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-white/[0.02] transition-colors"
                data-testid={`project-row-${project.id}`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#09090b] flex items-center justify-center">
                    {project.visualType === 'rolex' ? (
                      <span className="font-display text-[11px] font-semibold text-zinc-400">
                        Rolex SVG
                      </span>
                    ) : project.image ? (
                      <img
                        src={project.image}
                        alt={project.imageAlt || project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[11px] text-zinc-600">No img</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-semibold text-white truncate">
                        {project.title}
                      </h3>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          project.status === 'published'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {project.status}
                      </span>
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-blue-300">
                          <Star className="h-3 w-3 fill-blue-400 text-blue-400" />
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400 truncate">
                      {project.category} · {project.year}
                      {project.subtitle ? ` · ${project.subtitle}` : ''}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 truncate">
                      {project.tags.slice(0, 4).join(' · ') || 'No tags'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    title="Move up"
                    aria-label={`Move ${project.title} up`}
                    disabled={globalIdx === 0}
                    onClick={() => handleMove(globalIdx, -1)}
                    className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Move down"
                    aria-label={`Move ${project.title} down`}
                    disabled={globalIdx === sortedProjects.length - 1}
                    onClick={() => handleMove(globalIdx, 1)}
                    className="rounded-lg border border-white/[0.08] p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Toggle Featured"
                    aria-label={`Toggle featured for ${project.title}`}
                    onClick={() =>
                      handleQuickUpdate(project, { featured: !project.featured })
                    }
                    className={`rounded-lg border p-2 transition-colors ${
                      project.featured
                        ? 'border-blue-500/40 bg-blue-500/10 text-blue-300'
                        : 'border-white/[0.08] text-zinc-400 hover:bg-white/[0.06]'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickUpdate(project, {
                        status: project.status === 'published' ? 'draft' : 'published',
                      })
                    }
                    className="rounded-lg border border-white/[0.08] px-2.5 py-2 text-xs text-zinc-300 hover:bg-white/[0.06]"
                  >
                    {project.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    title="Preview"
                    aria-label={`Preview ${project.title}`}
                    onClick={() => setPreviewProject(project)}
                    className="rounded-lg border border-white/[0.08] p-2 text-zinc-300 hover:bg-white/[0.06]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Edit"
                    aria-label={`Edit ${project.title}`}
                    onClick={() => openEdit(project)}
                    className="rounded-lg border border-white/[0.08] p-2 text-zinc-200 hover:bg-white/[0.08]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    aria-label={`Delete ${project.title}`}
                    onClick={() => setDeleteTarget(project)}
                    className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-editor-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-white/[0.12] bg-[#101014] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <h2
                id="project-editor-heading"
                className="font-display text-lg font-semibold text-white"
              >
                {editing.id ? `Edit Project — ${editing.title}` : 'Add New Project'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close project editor"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-title" className={LABEL_CLASS}>
                    Project Title *
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="e.g. PrintX"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="proj-subtitle" className={LABEL_CLASS}>
                    Subtitle
                  </label>
                  <input
                    id="proj-subtitle"
                    type="text"
                    value={editing.subtitle}
                    onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                    placeholder="Online Printing Platform"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="proj-cat" className={LABEL_CLASS}>
                    Category
                  </label>
                  <select
                    id="proj-cat"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as ProjectItem['category'],
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Websites">Websites</option>
                    <option value="Applications">Applications</option>
                    <option value="AI Projects">AI Projects</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="proj-year" className={LABEL_CLASS}>
                    Year
                  </label>
                  <input
                    id="proj-year"
                    type="text"
                    value={editing.year}
                    onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="proj-status" className={LABEL_CLASS}>
                    Status
                  </label>
                  <select
                    id="proj-status"
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as ProjectItem['status'],
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="proj-desc" className={LABEL_CLASS}>
                  Short Description
                </label>
                <textarea
                  id="proj-desc"
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="proj-overview" className={LABEL_CLASS}>
                  Detailed Case Study Overview
                </label>
                <textarea
                  id="proj-overview"
                  rows={3}
                  value={editing.overview}
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-tags" className={LABEL_CLASS}>
                    Technologies Used (comma separated)
                  </label>
                  <input
                    id="proj-tags"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="React, TypeScript, Tailwind CSS"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="proj-visual" className={LABEL_CLASS}>
                    Visual Mode
                  </label>
                  <select
                    id="proj-visual"
                    value={editing.visualType}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        visualType: e.target.value as 'image' | 'rolex',
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="image">Image Thumbnail</option>
                    <option value="rolex">Interactive Watch SVG</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="proj-highlights" className={LABEL_CLASS}>
                  Key Highlights (one per line)
                </label>
                <textarea
                  id="proj-highlights"
                  rows={3}
                  value={highlightsInput}
                  onChange={(e) => setHighlightsInput(e.target.value)}
                  placeholder="Real-time order tracking&#10;Automated quote calculator"
                  className={INPUT_CLASS}
                />
              </div>

              {editing.visualType === 'image' && (
                <div className={SECTION_CARD_CLASS + ' bg-[#0c0c10] space-y-4'}>
                  <ImageUploadField
                    label="Project Thumbnail"
                    value={editing.image}
                    onChange={(url) => setEditing({ ...editing, image: url })}
                    mediaFiles={mediaFiles}
                    onMediaChanged={onRefresh}
                  />
                  <div>
                    <label htmlFor="proj-alt" className={LABEL_CLASS}>
                      Thumbnail Alt Text
                    </label>
                    <input
                      id="proj-alt"
                      type="text"
                      value={editing.imageAlt}
                      onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              <div className={SECTION_CARD_CLASS + ' bg-[#0c0c10] space-y-3'}>
                <p className={LABEL_CLASS + ' mb-0'}>Additional Gallery Images</p>
                {(editing.additionalImages || []).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {editing.additionalImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="relative group rounded-lg overflow-hidden border border-white/[0.1] aspect-[4/3]"
                      >
                        <img
                          src={imgUrl}
                          alt={`Gallery ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          aria-label="Remove gallery image"
                          className="absolute right-1.5 top-1.5 rounded bg-black/75 p-1 text-red-300 hover:bg-black"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <ImageUploadField
                  label="Upload or paste additional image"
                  value={newGalleryUrl}
                  onChange={(url) => {
                    if (url) addGalleryImage(url);
                  }}
                  mediaFiles={mediaFiles}
                  onMediaChanged={onRefresh}
                  helperText="Select or upload an image to append it to the project modal gallery."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-live" className={LABEL_CLASS}>
                    Live Demo URL
                  </label>
                  <input
                    id="proj-live"
                    type="text"
                    value={editing.liveUrl}
                    onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                    placeholder="https://..."
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="proj-source" className={LABEL_CLASS}>
                    Source Code URL
                  </label>
                  <input
                    id="proj-source"
                    type="text"
                    value={editing.sourceUrl}
                    onChange={(e) => setEditing({ ...editing, sourceUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600"
                  />
                  <span>Featured project</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isPlaceholderLinks}
                    onChange={(e) =>
                      setEditing({ ...editing, isPlaceholderLinks: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-white/[0.2] bg-[#09090b] text-blue-600"
                  />
                  <span>Show placeholder links notice</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={SECONDARY_BTN_CLASS}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className={PRIMARY_BTN_CLASS}
                data-testid="save-project-btn"
              >
                {saving ? 'Saving...' : editing.id ? 'Save Changes' : 'Create Project'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      <ProjectModal project={previewProject} onClose={() => setPreviewProject(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        description={`This will permanently remove "${deleteTarget?.title || ''}" from your portfolio.`}
        confirmLabel="Delete Project"
        busy={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
