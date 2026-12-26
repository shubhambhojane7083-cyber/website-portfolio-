import { useMemo, useState } from 'react';
import {
  Check,
  Mail,
  MailOpen,
  Reply,
  Search,
  Trash2,
} from 'lucide-react';
import type { ContactMessage } from '../../../../shared/portfolioTypes';
import { portfolioApi } from '../../utils/api';
import { ConfirmDialog } from './ConfirmDialog';
import {
  INPUT_CLASS,
  SECONDARY_BTN_CLASS,
  SECTION_CARD_CLASS,
  formatRelativeDate,
} from './adminTypes';

interface MessagesInboxProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error', text: string) => void;
}

export function MessagesInbox({
  messages,
  onRefresh,
  onToast,
}: MessagesInboxProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    messages[0]?.id || null
  );
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((msg) => {
      if (filter === 'unread' && msg.read) return false;
      if (filter === 'read' && !msg.read) return false;
      if (!q) return true;
      return (
        msg.fullName.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.projectType.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, query]);

  const selected =
    filtered.find((m) => m.id === selectedId) || filtered[0] || null;

  const handleToggleRead = async (msg: ContactMessage) => {
    setBusyId(msg.id);
    try {
      await portfolioApi.setMessageRead(msg.id, !msg.read);
      await onRefresh();
      onToast(
        'success',
        msg.read ? 'Message marked as unread.' : 'Message marked as read.'
      );
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Unable to update message status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await portfolioApi.deleteMessage(deleteTarget.id);
      if (selectedId === deleteTarget.id) {
        setSelectedId(null);
      }
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', 'Message deleted.');
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Unable to delete message.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const unreadTotal = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-white tracking-[-0.02em]">
          Contact Messages
        </h1>
        <p className="mt-1 text-sm text-zinc-400 tabular-nums">
          {messages.length} total inquiries · {unreadTotal} unread
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by sender, email, or project type..."
            className={INPUT_CLASS + ' pl-9'}
          />
        </div>
        <div className="inline-flex rounded-lg border border-white/[0.1] bg-[#101014] p-1">
          {(['all', 'unread', 'read'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={SECTION_CARD_CLASS + ' py-14 text-center'}>
          <Mail className="mx-auto h-7 w-7 text-zinc-600 mb-3" />
          <p className="text-sm font-medium text-zinc-300">No messages found</p>
          <p className="mt-1 text-xs text-zinc-500">
            {messages.length === 0
              ? 'New client submissions from your contact form will appear here.'
              : 'Try adjusting your search query or filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr] items-start">
          {/* Message List */}
          <div className="rounded-xl border border-white/[0.08] bg-[#101014] divide-y divide-white/[0.06] overflow-hidden max-h-[600px] overflow-y-auto">
            {filtered.map((msg) => {
              const active = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setSelectedId(msg.id)}
                  className={`block w-full px-4 py-3.5 text-left transition-colors ${
                    active ? 'bg-blue-600/12' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="truncate text-sm font-medium text-white">
                      {msg.fullName}
                    </span>
                    {!msg.read && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase text-blue-400">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                    {msg.projectType} · {msg.budgetRange}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-500">
                    {msg.message}
                  </p>
                  <p className="mt-2 text-[11px] text-zinc-600 tabular-nums">
                    {formatRelativeDate(msg.createdAt)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Pane */}
          {selected && (
            <div className={SECTION_CARD_CLASS + ' space-y-5'}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-white/[0.07] pb-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-semibold text-white">
                      {selected.fullName}
                    </h2>
                    {!selected.read && (
                      <span className="rounded bg-blue-600/20 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                        Unread
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${selected.email}`}
                    className="mt-1 inline-block text-sm text-blue-400 hover:underline break-all"
                  >
                    {selected.email}
                  </a>
                  <p className="mt-1.5 text-xs text-zinc-500 tabular-nums">
                    Received {formatRelativeDate(selected.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleToggleRead(selected)}
                    className={SECONDARY_BTN_CLASS + ' py-2 px-3 text-xs'}
                  >
                    {selected.read ? (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => setDeleteTarget(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500 mb-0.5">Project Type</dt>
                  <dd className="text-zinc-200 font-medium">{selected.projectType}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 mb-0.5">Estimated Budget</dt>
                  <dd className="text-zinc-200 font-medium">{selected.budgetRange}</dd>
                </div>
              </dl>

              <div className="rounded-lg border border-white/[0.08] bg-[#09090b] p-4">
                <p className="text-xs text-zinc-500 mb-2">Message</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                  {selected.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(
                    `Re: ${selected.projectType} inquiry`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
                >
                  <Reply className="h-4 w-4" />
                  <span>Reply via Email</span>
                </a>
                {selected.read && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                    <MailOpen className="h-3.5 w-3.5" />
                    Read
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete message?"
        description={`This will permanently remove the inquiry from ${deleteTarget?.fullName || 'this sender'}.`}
        confirmLabel="Delete Message"
        busy={Boolean(busyId)}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
