import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@rfq/shared";

export function Pagination({
  meta,
  onPage,
}: {
  meta: PageMeta;
  onPage: (page: number) => void;
}) {
  const start =
    meta.total === 0
      ? 0
      : Math.min((meta.page - 1) * meta.limit + 1, meta.total);
  const end = Math.min(meta.page * meta.limit, meta.total);
  return (
    <div className="pagination" aria-label="Pagination">
      <span>
        {meta.total > 0 && meta.page > meta.totalPages
          ? "Page out of range"
          : `Showing ${start}–${end} of ${meta.total}`}
      </span>
      <div className="pagination-buttons">
        <button
          className="icon-button"
          type="button"
          disabled={meta.page <= 1}
          aria-label="Previous page"
          onClick={() => onPage(meta.page - 1)}
        >
          <ChevronLeft size={19} />
        </button>
        <button
          className="icon-button"
          type="button"
          disabled={meta.page >= meta.totalPages}
          aria-label="Next page"
          onClick={() => onPage(meta.page + 1)}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}
