import { FilePlus2, Search, MessagesSquare } from "lucide-react";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-skyline" aria-hidden="true" />
      <div className="hero-content">
        <h1 id="hero-title">Find the right service, get multiple quotes</h1>
        <p>Post a service request or discover opportunities across the UAE.</p>
        <div className="hero-steps">
          <span>
            <i>
              <FilePlus2 size={21} />
            </i>
            Post a request
          </span>
          <span>
            <i>
              <Search size={21} />
            </i>
            Explore opportunities
          </span>
          <span>
            <i>
              <MessagesSquare size={21} />
            </i>
            See quote counts
          </span>
        </div>
      </div>
    </section>
  );
}
