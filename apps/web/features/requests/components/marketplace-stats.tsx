"use client";
import { FileText, MessagesSquare, Layers3 } from "lucide-react";
import { errorMessage } from "../../../lib/api-client";
import { useMarketplaceStats } from "../use-request-queries";

export function MarketplaceStats() {
  const stats = useMarketplaceStats();
  const metrics = [
    {
      label: "Total requests",
      value: stats.data?.totalRequests,
      icon: FileText,
      color: "violet",
    },
    {
      label: "Total quotes",
      value: stats.data?.totalQuotes,
      icon: MessagesSquare,
      color: "blue",
    },
    {
      label: "Categories",
      value: stats.data?.categories,
      icon: Layers3,
      color: "purple",
    },
  ];
  return (
    <section className="panel stats-panel" aria-label="Marketplace statistics">
      {stats.isError && (
        <div className="stats-error" role="alert">
          {errorMessage(stats.error)}{" "}
          <button onClick={() => void stats.refetch()} type="button">
            Retry
          </button>
        </div>
      )}
      <div className="stats-grid">
        {metrics.map(({ label, value, icon: Icon, color }) => (
          <div className={`stat-tile ${color}`} key={label}>
            <Icon size={27} strokeWidth={1.8} />
            {stats.isPending ? (
              <span
                className="skeleton stat-placeholder"
                aria-label="Loading"
              />
            ) : (
              <strong>
                {value === undefined ? "—" : value.toLocaleString("en-AE")}
              </strong>
            )}
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
