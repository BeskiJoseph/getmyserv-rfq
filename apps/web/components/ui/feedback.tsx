import { AlertCircle, SearchX, RefreshCw } from "lucide-react";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="state-panel" role="alert">
      <span className="state-icon error-icon">
        <AlertCircle size={25} />
      </span>
      <h3>Could not load requests</h3>
      <p>{message}</p>
      <button type="button" className="secondary-button" onClick={onRetry}>
        <RefreshCw size={16} /> Try again
      </button>
    </div>
  );
}

export function EmptyState({
  onReset,
  hasFilters,
}: {
  onReset: () => void;
  hasFilters: boolean;
}) {
  return (
    <div className="state-panel">
      <span className="state-icon">
        <SearchX size={28} />
      </span>
      <h3>No requests found</h3>
      <p>
        {hasFilters
          ? "Try a different search or change your filters."
          : "Be the first to post a service request."}
      </p>
      {hasFilters && (
        <button type="button" className="secondary-button" onClick={onReset}>
          Clear filters
        </button>
      )}
    </div>
  );
}

export function RequestSkeletons() {
  return (
    <div role="status" aria-label="Loading requests" className="request-stack">
      {Array.from({ length: 4 }, (_, i) => (
        <div className="request-card skeleton-card" key={i}>
          <span className="skeleton skeleton-icon" />
          <div className="skeleton-body">
            <span className="skeleton skeleton-title" />
            <span className="skeleton skeleton-line" />
            <span className="skeleton skeleton-line short" />
          </div>
          <span className="skeleton skeleton-amount" />
        </div>
      ))}
    </div>
  );
}
