"use client";
import { useRef, useState } from "react";
import { Header } from "../../components/header";
import { Hero } from "../../components/hero";
import {
  EmptyState,
  ErrorState,
  RequestSkeletons,
} from "../../components/ui/feedback";
import { errorMessage } from "../../lib/api-client";
import {
  Filters,
  SearchBox,
  ViewToggle,
  type ViewMode,
} from "./components/filters";
import { MarketplaceStats } from "./components/marketplace-stats";
import { Pagination } from "./components/pagination";
import { RequestCard } from "./components/request-card";
import { RequestDetails } from "./components/request-details";
import { RequestForm } from "./components/request-form";
import { useMarketplaceFilters } from "./use-marketplace-filters";
import { useRequests } from "./use-request-queries";

export function Marketplace() {
  const { filters, detailId, update, reset, showDetail, hasFilters } =
    useMarketplaceFilters();
  const [view, setView] = useState<ViewMode>("list");
  const requests = useRequests(filters);
  const lastFocused = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const onOpen = (id: string) => {
    lastFocused.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    showDetail(id);
  };
  const onRestoreFocus = () => {
    if (lastFocused.current?.isConnected) lastFocused.current.focus();
    else heading.current?.focus();
    lastFocused.current = null;
  };
  return (
    <>
      <Header />
      <main className="shell">
        <Hero />
        <div className="marketplace-layout">
          <aside
            className="marketplace-sidebar"
            aria-label="Create request and statistics"
          >
            <RequestForm onCreated={() => reset()} />
            <MarketplaceStats />
          </aside>
          <section
            className="marketplace-content"
            id="browse-requests"
            aria-labelledby="browse-title"
          >
            <div className="browse-header">
              <div>
                <h2 id="browse-title" ref={heading} tabIndex={-1}>
                  Service Requests
                </h2>
                <p aria-live="polite">
                  {requests.data
                    ? `${requests.data.meta.total.toLocaleString("en-AE")} requests found`
                    : requests.isPending
                      ? "Finding requests…"
                      : "Requests unavailable"}
                </p>
              </div>
              <div className="browse-actions">
                <SearchBox search={filters.search} onChange={update} />
                <ViewToggle view={view} onChange={setView} />
              </div>
            </div>
            <Filters
              filters={filters}
              onChange={update}
              hasFilters={hasFilters}
              onReset={reset}
            />
            {requests.data && (
              <div className="list-toolbar">
                <span>
                  {requests.isFetching
                    ? "Updating…"
                    : "Available service requests"}
                </span>
                <Pagination
                  meta={requests.data.meta}
                  onPage={(page) => update({ page }, false)}
                />
              </div>
            )}
            {requests.isPending && <RequestSkeletons />}
            {requests.isError && (
              <ErrorState
                message={errorMessage(requests.error)}
                onRetry={() => void requests.refetch()}
              />
            )}
            {!requests.isPending &&
              !requests.isError &&
              requests.data?.data.length === 0 && (
                <EmptyState
                  onReset={reset}
                  hasFilters={hasFilters || filters.page > 1}
                />
              )}
            {requests.isSuccess && requests.data.data.length > 0 && (
              <>
                <div
                  className={view === "list" ? "request-stack" : "request-grid"}
                >
                  {requests.data.data.map((item) => (
                    <RequestCard key={item.id} item={item} onOpen={onOpen} />
                  ))}
                </div>
                {requests.data.meta.totalPages > 1 && (
                  <div className="bottom-pagination">
                    <Pagination
                      meta={requests.data.meta}
                      onPage={(page) => {
                        update({ page }, false);
                        heading.current?.scrollIntoView({
                          block: "start",
                          behavior: "smooth",
                        });
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <span>GetMyServ RFQ</span>
        <span>Sample data only · United Arab Emirates</span>
      </footer>
      <RequestDetails
        id={detailId}
        onClose={() => showDetail(null)}
        onRestoreFocus={onRestoreFocus}
      />
    </>
  );
}
