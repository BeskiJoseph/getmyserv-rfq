import {
  BriefcaseBusiness,
  Calculator,
  ChevronRight,
  CodeXml,
  MapPin,
  Megaphone,
  MessageSquare,
  PaintRoller,
  Scale,
  Tags,
} from "lucide-react";
import type { RequestItem } from "@rfq/shared";
import { formatCurrency, formatDate } from "../../../lib/format";

const iconProps = { size: 27, strokeWidth: 1.8 };
function CategoryIcon({ category }: { category: string }) {
  switch (category) {
    case "IT & Technology":
      return <CodeXml {...iconProps} />;
    case "Accounting & Finance":
      return <Calculator {...iconProps} />;
    case "Business Services":
      return <BriefcaseBusiness {...iconProps} />;
    case "Marketing & Design":
      return <Megaphone {...iconProps} />;
    case "Construction & Maintenance":
      return <PaintRoller {...iconProps} />;
    case "Legal & Consulting":
      return <Scale {...iconProps} />;
    default:
      return <Tags {...iconProps} />;
  }
}

export function RequestCard({
  item,
  onOpen,
}: {
  item: RequestItem;
  onOpen: (id: string) => void;
}) {
  return (
    <article className="request-card">
      <div className="request-icon">
        <CategoryIcon category={item.category} />
      </div>
      <div className="request-copy">
        <h3>
          <button type="button" onClick={() => onOpen(item.id)}>
            {item.title}
          </button>
        </h3>
        <div className="request-meta">
          <span>{item.category}</span>
          <span aria-hidden="true" className="meta-dot">
            ·
          </span>
          <span>
            <MapPin size={13} />
            {item.city}
          </span>
        </div>
        {item.description && <p>{item.description}</p>}
      </div>
      <div className="request-budget">
        <strong>{formatCurrency(item.budget)}</strong>
        <span>Budget</span>
      </div>
      <div className="request-right">
        <span className="quote-badge">
          <MessageSquare size={15} />
          {item.quoteCount} {item.quoteCount === 1 ? "quote" : "quotes"}
        </span>
        <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
      </div>
      <button
        type="button"
        className="icon-button detail-button"
        aria-label={`View details for ${item.title}`}
        onClick={() => onOpen(item.id)}
      >
        <ChevronRight size={22} />
      </button>
    </article>
  );
}
