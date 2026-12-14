"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, MessageCircle, Search, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/format";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { useShortlist } from "@/components/store/ShortlistProvider";

interface HeaderProps {
  storeName: string;
  alternateName: string;
  whatsappNumber: string;
  phoneDisplay: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Collections" },
  { href: "/about", label: "About Us" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function Header({
  storeName,
  alternateName,
  whatsappNumber,
  phoneDisplay,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { items: shortlistItems, setDrawerOpen } = useShortlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-all duration-300",
        scrolled
          ? "border-ebony/15 bg-ebony/95 text-cream shadow-boutique-hover backdrop-blur-md"
          : "border-ebony bg-mustard text-ebony"
      )}
    >
      {/* Top heritage bar — collapses smoothly on scroll */}
      <div
        className={cn(
          "overflow-hidden bg-ebony text-center text-[11px] font-medium tracking-wider text-mustard-bright transition-all duration-300",
          scrolled ? "max-h-0 py-0 opacity-0" : "max-h-10 py-1.5 opacity-100"
        )}
      >
        <div className="boutique-container truncate">
          {storeName} &middot; {alternateName} &middot; SINCE 1980 &middot; Sipri Bazar,
          Jhansi &middot;{" "}
          <a
            href={`tel:${phoneDisplay.replace(/\s+/g, "")}`}
            className="underline decoration-mustard/70 underline-offset-2 hover:text-white"
          >
            {phoneDisplay}
          </a>
        </div>
      </div>

      <div className="boutique-container">
        <div
          className={cn(
            "flex items-center justify-between gap-4 transition-all duration-300",
            scrolled ? "h-16" : "h-20"
          )}
        >
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border transition lg:hidden",
              scrolled
                ? "border-mustard/50 bg-ebony-charcoal text-mustard hover:bg-mustard hover:text-ebony"
                : "border-ebony bg-cream text-ebony hover:bg-ebony hover:text-mustard"
            )}
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Left: Brand Lockup (SAHELI MEMSAAB / FASHION / SINCE 1980) */}
          <Link href="/" className="group flex flex-col leading-none">
            <span
              className={cn(
                "font-script font-bold tracking-normal transition-all duration-300",
                scrolled
                  ? "text-2xl text-mustard"
                  : "text-2xl text-ebony sm:text-3xl"
              )}
            >
              Saheli Memsaab
            </span>
            <span
              className={cn(
                "mt-0.5 flex items-center gap-2 font-heading text-[10px] font-bold uppercase tracking-[0.22em] transition-colors",
                scrolled ? "text-cream/90" : "text-ebony"
              )}
            >
              <span>FASHION</span>
              <span aria-hidden="true">&middot;</span>
              <span>SINCE 1980</span>
            </span>
          </Link>

          {/* Right: Desktop Navigation */}
          <div className="flex items-center gap-3 lg:gap-6">
            <nav
              aria-label="Primary Navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
                      scrolled
                        ? active
                          ? "text-mustard"
                          : "text-cream/85 hover:text-mustard"
                        : active
                          ? "text-ebony"
                          : "text-ebony/80 hover:text-ebony"
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "absolute inset-x-3.5 bottom-0.5 h-0.5 origin-left rounded-full transition-transform duration-300",
                        scrolled ? "bg-mustard" : "bg-ebony",
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open store visit shortlist (${shortlistItems.length} saved)`}
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full border transition",
                  scrolled
                    ? "border-white/20 bg-ebony-charcoal text-cream hover:border-mustard hover:text-mustard"
                    : "border-ebony/35 bg-cream/90 text-ebony hover:border-ebony hover:bg-ebony hover:text-mustard"
                )}
              >
                <Heart
                  className={cn("h-4 w-4", shortlistItems.length > 0 && "fill-current")}
                />
                {shortlistItems.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-mustard px-1 text-[10px] font-bold text-ebony ring-1 ring-ebony">
                    {shortlistItems.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Search collection"
                aria-expanded={searchOpen}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border transition",
                  scrolled
                    ? "border-white/20 bg-ebony-charcoal text-cream hover:border-mustard hover:text-mustard"
                    : "border-ebony/35 bg-cream/90 text-ebony hover:border-ebony hover:bg-ebony hover:text-mustard"
                )}
              >
                <Search className="h-4 w-4" />
              </button>

              <a
                href={buildGeneralWhatsAppUrl(undefined, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Enquire on WhatsApp"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold tracking-wide transition-all duration-200 sm:px-4",
                  scrolled
                    ? "bg-mustard text-ebony hover:bg-mustard-bright"
                    : "bg-ebony text-mustard hover:bg-ebony-charcoal"
                )}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Enquire</span>
              </a>

              <Link
                href="/admin"
                title="Store Admin Dashboard"
                aria-label="Store Admin Dashboard"
                className={cn(
                  "hidden h-9 w-9 items-center justify-center rounded-full border transition md:inline-flex",
                  scrolled
                    ? "border-white/20 bg-ebony-charcoal text-cream/80 hover:border-mustard hover:text-mustard"
                    : "border-ebony/30 bg-cream/80 text-ebony hover:border-ebony"
                )}
              >
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Expandable Search */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="border-t border-current/15 py-3 animate-fade-up"
          >
            <div className="flex items-center gap-2">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search kurtis, suits, dupattas, leggings, casual tops..."
                aria-label="Search products"
                autoFocus
                className="input-field"
              />
              <button
                type="submit"
                className={cn(
                  "shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition",
                  scrolled
                    ? "bg-mustard text-ebony hover:bg-mustard-bright"
                    : "bg-ebony text-mustard hover:bg-ebony-charcoal"
                )}
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-full p-2 opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-ebony/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-col justify-between bg-ebony p-6 text-cream shadow-2xl">
            <div>
              <div className="flex items-start justify-between border-b border-white/15 pb-5">
                <div>
                  <p className="font-script text-3xl font-bold text-mustard">
                    Saheli Memsaab
                  </p>
                  <p className="mt-1 font-heading text-[11px] font-bold uppercase tracking-[0.22em] text-cream/90">
                    FASHION &middot; {alternateName}
                  </p>
                  <p className="mt-1 font-heading text-[10px] font-bold uppercase tracking-[0.28em] text-mustard">
                    &mdash; SINCE 1980 &mdash;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-full p-2 text-cream/80 hover:bg-white/10 hover:text-mustard"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1.5" aria-label="Mobile Navigation">
                {NAV_LINKS.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname?.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "rounded-xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.14em] transition-colors",
                        active
                          ? "bg-mustard text-ebony"
                          : "text-cream/85 hover:bg-white/10 hover:text-mustard"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href="/admin"
                  className="mt-3 flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-cream/75 hover:border-mustard hover:text-mustard"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
              </nav>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-4">
              <p className="text-xs text-cream/70">
                Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi – 284003
              </p>
              <a
                href={buildGeneralWhatsAppUrl(undefined, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-yellow w-full py-3"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
