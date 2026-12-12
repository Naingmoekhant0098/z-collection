import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

/**
 * Compact table pagination.
 *
 * Deliberately built from plain <button>s instead of the shadcn
 * `ui/pagination` primitives: those inject `buttonVariants`
 * (`size-9` = 36px, `text-sm` = 14px, `py-2`, `has-[>svg]:px-3`, 16px icons)
 * which tailwind-merge does not fully override with `h-8 w-8 text-[11px]`
 * (`size-9` survives next to `h-8/w-8`, `py-2`/`has-[>svg]:px-3` survive
 * next to `px-2.5`). That mismatch made every button render oversized
 * with too-large text/icons. Plain buttons keep the size/font exact:
 * 32px tall, 11px text — matching the tables that use this.
 */
export default function CustomPagination({ currentPage, totalPages, onPageChange }) {
  // Clamp into a sane range so stale state (e.g. page 5 after a filter
  // shrinks results to 2 pages, or totalPages=0 from an empty result)
  // can never render broken controls.
  const total = Math.max(1, Number(totalPages) || 1);
  const current = Math.min(Math.max(1, Number(currentPage) || 1), total);

  // Nothing to paginate — don't render a lone disabled "1".
  if (total <= 1) return null;

  const go = (page) => {
    if (page >= 1 && page <= total && page !== current) onPageChange(page);
  };

  const getPageNumbers = () => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages = [1];
    if (current > 3) pages.push("...");

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) pages.push(i);
    }

    if (current < total - 2) pages.push("...");
    if (!pages.includes(total)) pages.push(total);
    return pages;
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300";
  const navBtn = `inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200/70 bg-white px-2.5 text-[11px] font-normal text-slate-600 transition-colors hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600 disabled:pointer-events-none disabled:opacity-40 ${focusRing}`;

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:justify-between">
      <p
        aria-live="polite"
        className="w-full text-center text-[11px] font-normal text-slate-400 tabular-nums sm:w-auto sm:text-left"
      >
        Page {current} of {total}
      </p>

      <nav aria-label="Pagination">
        <ul className="flex items-center gap-1">
          <li>
            <button
              type="button"
              aria-label="Go to previous page"
              disabled={current === 1}
              onClick={() => go(current - 1)}
              className={navBtn}
            >
              <ChevronLeft className="size-3.5" />
              <span className="hidden sm:inline">Previous</span>
            </button>
          </li>

          {getPageNumbers().map((page, index) =>
            page === "..." ? (
              <li key={`ellipsis-${index}`} aria-hidden="true">
                <span className="flex h-8 w-6 items-center justify-center text-slate-300">
                  <MoreHorizontal className="size-3.5" />
                </span>
              </li>
            ) : (
              <li key={page}>
                <button
                  type="button"
                  aria-label={`Go to page ${page}`}
                  aria-current={current === page ? "page" : undefined}
                  onClick={() => go(page)}
                  className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-[11px] leading-none tabular-nums transition-colors ${focusRing} ${
                    current === page
                      ? "bg-pink-500 font-medium text-white shadow-sm hover:bg-pink-600"
                      : "border border-slate-200/70 bg-white font-normal text-slate-600 hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600"
                  }`}
                >
                  {page}
                </button>
              </li>
            )
          )}

          <li>
            <button
              type="button"
              aria-label="Go to next page"
              disabled={current === total}
              onClick={() => go(current + 1)}
              className={navBtn}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="size-3.5" />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
