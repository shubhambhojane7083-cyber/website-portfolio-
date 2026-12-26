// Shared public-site button styles.
// Keep new buttons on these tokens instead of inventing one-off variants —
// the design audit flagged too many distinct button styles.

/** Primary action — solid blue (hero CTA, nav CTA, contact submit, live demo). */
export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]';

/** Secondary action — outline/ghost (hero secondary, source code, modal actions). */
export const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-zinc-200 border border-white/[0.14] hover:border-white/[0.28] hover:bg-white/[0.04] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]';

/** Small primary — compact variant for cards/toolbars (project card links). */
export const BTN_PRIMARY_SM =
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

/** Small secondary — compact outline variant. */
export const BTN_SECONDARY_SM =
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-zinc-200 border border-white/[0.12] hover:border-white/[0.26] hover:bg-white/[0.05] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

/** Icon-only button — modal close, overlay actions (size via width/height utilities). */
export const BTN_ICON =
  'inline-flex items-center justify-center rounded-lg bg-black/70 border border-white/[0.16] text-zinc-100 hover:bg-black hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';
