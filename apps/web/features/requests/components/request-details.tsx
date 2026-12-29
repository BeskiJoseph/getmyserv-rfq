"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X, MapPin, Tag, CalendarDays, MessageSquare } from "lucide-react";
import { useRequest } from "../use-request-queries";
import { formatCurrency, formatDate } from "../../../lib/format";
import { errorMessage } from "../../../lib/api-client";

export function RequestDetails({
  id,
  onClose,
  onRestoreFocus,
}: {
  id: string | null;
  onClose: () => void;
  onRestoreFocus: () => void;
}) {
  const query = useRequest(id);
  const item = query.data;
  return (
    <Dialog.Root
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="dialog-content"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onRestoreFocus();
          }}
        >
          <Dialog.Close
            aria-label="Close request details"
            className="icon-button dialog-close"
          >
            <X size={21} />
          </Dialog.Close>
          <Dialog.Title>{item?.title ?? "Request details"}</Dialog.Title>
          <Dialog.Description className="dialog-subtitle">
            Public service request information.
          </Dialog.Description>
          {query.isPending && (
            <p role="status" className="dialog-loading">
              Loading request…
            </p>
          )}
          {query.isError && (
            <div className="form-alert error" role="alert">
              {errorMessage(query.error)}{" "}
              <button
                type="button"
                className="secondary-button"
                onClick={() => void query.refetch()}
              >
                Retry
              </button>
            </div>
          )}
          {item && (
            <>
              <div className="detail-meta">
                <span>
                  <Tag size={16} />
                  {item.category}
                </span>
                <span>
                  <MapPin size={16} />
                  {item.city}
                </span>
                <span>
                  <CalendarDays size={16} />
                  {formatDate(item.createdAt)}
                </span>
              </div>
              <div className="detail-stats">
                <div>
                  <span>Estimated budget</span>
                  <strong>{formatCurrency(item.budget)}</strong>
                </div>
                <div>
                  <span>
                    <MessageSquare size={16} /> Quotes received
                  </span>
                  <strong>{item.quoteCount}</strong>
                </div>
              </div>
              <h3>Request description</h3>
              <p className="detail-description">
                {item.description ?? "No additional description provided."}
              </p>
              <p className="detail-note">
                This assessment displays quotation counts only. Individual
                quotes and provider details are not public.
              </p>
            </>
          )}
          <Dialog.Close className="secondary-button dialog-footer">
            Close
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
