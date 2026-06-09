import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Phone,
  LogOut,
  User,
  ChevronDown,
  Eye,
} from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useUserAuth } from "../context/UserAuthContext";

const primaryLinks = [
  { label: "Home", href: "/#home", match: (p) => p === "/" },
  { label: "Properties", href: "/properties", match: (p) => p === "/properties" },
  { label: "Sell Property", href: "/#sell-property", match: () => false },
  { label: "Your Selling", href: "/my-listings", match: (p) => p === "/my-listings" },
];

const moreLinks = [
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

function NavLink({ link, solidNav, onClick, className = "" }) {
  const location = useLocation();
  const isActive = link.match(location.pathname);

  return (
    <Link
      to={link.href}
      onClick={onClick}
      className={`text-sm font-medium whitespace-nowrap transition-colors duration-300 hover:text-gold ${
        isActive ? "text-gold" : solidNav ? "text-navy/80" : "text-white/90"
      } ${className}`}
    >
      {link.label}
    </Link>
  );
}

export default function Navbar() {
  const { settings, contact } = useSite();
  const { user, subscription, logout } = useUserAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const userRef = useRef(null);
  const moreRef = useRef(null);

  const isHome = location.pathname === "/";
  const solidNav = !isHome || isScrolled;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    setIsMobileOpen(false);
    setUserOpen(false);
    setMoreOpen(false);
  }, [location]);

  useEffect(() => {
    const close = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleNavClick = (href) => {
    setIsMobileOpen(false);
    setMoreOpen(false);
    if (href.startsWith("/#") && location.pathname === "/") {
      const id = href.replace("/#", "");
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const firstName = user?.name?.split(" ")[0] || "Account";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        solidNav
          ? "bg-white/95 backdrop-blur-md shadow-lg shadow-navy/5"
          : "bg-transparent"
      }`}
    >
      <div className="container-custom px-4 sm:px-6 lg:px-8">
        {/* 3-column grid prevents overlap: logo | nav | actions */}
        <div className="grid grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_auto_1fr] items-center gap-x-4 h-16">
          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 bg-navy rounded-sm flex items-center justify-center group-hover:bg-gold transition-colors duration-300">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 text-gold group-hover:text-navy transition-colors"
                fill="currentColor"
              >
                <path d="M12 3L2 12h3v8h6v-5h2v5h6v-8h3L12 3z" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <span
                className={`font-display text-base font-bold leading-tight block ${
                  solidNav ? "text-navy" : "text-white"
                }`}
              >
                {settings.company.name}
              </span>
              <p
                className={`text-[9px] tracking-[0.18em] uppercase leading-none ${
                  solidNav ? "text-gold" : "text-gold-light"
                }`}
              >
                {settings.company.tagline}
              </p>
            </div>
          </Link>

          {/* ── Center nav (desktop xl+) ── */}
          <div className="hidden xl:flex items-center justify-center gap-6">
            {primaryLinks.map((link) => (
              <NavLink
                key={link.label}
                link={link}
                solidNav={solidNav}
                onClick={() => handleNavClick(link.href)}
              />
            ))}

            {/* More dropdown */}
            <div ref={moreRef} className="relative">
              <button
                onClick={() => setMoreOpen((v) => !v)}
                className={`flex items-center gap-1 text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                  solidNav ? "text-navy/80" : "text-white/90"
                }`}
              >
                More
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                />
              </button>
              {moreOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-40 bg-white rounded-sm shadow-xl border border-gray-100 py-1.5 z-50">
                  {moreLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => handleNavClick(link.href)}
                      className="block px-4 py-2.5 text-sm text-navy/80 hover:text-gold hover:bg-gray-50 transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Right actions ── */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
            {/* User dropdown — desktop xl+ */}
            <div ref={userRef} className="relative hidden xl:block">
              <button
                onClick={() => setUserOpen((v) => !v)}
                className={`flex items-center gap-1.5 text-sm font-medium px-2.5 py-1.5 rounded-sm transition-colors hover:text-gold ${
                  solidNav ? "text-navy" : "text-white"
                }`}
              >
                <User className="w-4 h-4 text-gold shrink-0" />
                <span className="max-w-[100px] truncate">{firstName}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${userOpen ? "rotate-180" : ""}`}
                />
              </button>
              {userOpen && (
                <div className="absolute top-full right-0 mt-2 w-52 bg-white rounded-sm shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-50">
                    <p className="text-sm font-semibold text-navy truncate">{user?.name}</p>
                    {subscription && (
                      <p className="flex items-center gap-1.5 text-xs text-gold-dark mt-1">
                        <Eye className="w-3 h-3" />
                        {subscription.remaining} views left
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setUserOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-navy/70 hover:text-gold hover:bg-gray-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Phone — icon only */}
            <a
              href={`tel:+91${contact.phonePrimary}`}
              title={contact.phonePrimaryDisplay}
              className={`hidden sm:flex p-2 rounded-sm transition-colors hover:text-gold ${
                solidNav ? "text-navy" : "text-white"
              }`}
            >
              <Phone className="w-4 h-4 text-gold" />
            </a>

            {/* CTA — hidden on small, shown sm+ */}
            <Link
              to="/#contact"
              onClick={() => handleNavClick("/#contact")}
              className="hidden sm:inline-flex btn-primary !py-2 !px-4 !text-[11px] whitespace-nowrap"
            >
              Get in Touch
            </Link>

            {/* Hamburger — below xl */}
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className={`xl:hidden p-2 shrink-0 ${solidNav ? "text-navy" : "text-white"}`}
              aria-label="Toggle menu"
            >
              {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Slide-down menu — below xl */}
      {isMobileOpen && (
        <div className="xl:hidden bg-white border-t border-gray-100 shadow-xl animate-fade-in max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="container-custom px-4 py-5 flex flex-col">
            {[...primaryLinks, ...moreLinks].map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => handleNavClick(link.href)}
                className={`font-medium py-3 border-b border-gray-50 transition-colors ${
                  link.match?.(location.pathname) ? "text-gold" : "text-navy"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-5 pt-4 border-t border-gray-100 space-y-3">
              <div className="flex items-center gap-2 text-navy font-medium">
                <User className="w-4 h-4 text-gold" />
                {user?.name}
              </div>
              {subscription && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-gold/10 text-gold-dark">
                  <Eye className="w-3 h-3" />
                  {subscription.remaining} views left
                </span>
              )}
              <button
                onClick={logout}
                className="flex items-center gap-2 text-navy/70 font-medium"
              >
                <LogOut className="w-4 h-4 text-gold" />
                Logout
              </button>
              <a
                href={`tel:+91${contact.phonePrimary}`}
                className="flex items-center gap-2 text-navy font-medium"
              >
                <Phone className="w-4 h-4 text-gold" />
                {contact.phonePrimaryDisplay}
              </a>
              <Link
                to="/#contact"
                onClick={() => handleNavClick("/#contact")}
                className="btn-primary block text-center !py-3 !text-xs"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
