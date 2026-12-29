import Link from "next/link";
import { Handshake, Menu, Search } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="GetMyServ home">
          <span className="brand-icon">
            <Handshake size={21} strokeWidth={2.6} />
          </span>
          <span>
            GetMyServ<span className="brand-period">.</span>
          </span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#create-request" className="nav-primary">
            <Menu size={16} /> Request a Quote
          </a>
          <a href="#browse-requests">
            <Search size={16} /> Browse Requests
          </a>
        </nav>
        <span className="demo-indicator">
          <span /> Sample-data demo
        </span>
      </div>
    </header>
  );
}
