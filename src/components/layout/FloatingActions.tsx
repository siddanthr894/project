"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Heart, MessageCircle } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { useShortlist } from "@/components/store/ShortlistProvider";

export function FloatingActions({
  whatsappDigits,
}: {
  whatsappDigits?: string | null;
}) {
  const [showTop, setShowTop] = useState(false);
  const { items, setDrawerOpen } = useShortlist();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ebony bg-mustard text-ebony shadow-boutique transition-all hover:bg-ebony hover:text-mustard-bright"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {items.length > 0 && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={`Open shortlist with ${items.length} saved items`}
          className="flex items-center gap-2 rounded-full border-2 border-ebony bg-mustard px-4 py-2.5 text-xs font-bold text-ebony shadow-boutique-hover transition-all hover:bg-mustard-bright"
        >
          <Heart className="h-4 w-4 fill-ebony" />
          <span>Shortlist ({items.length})</span>
        </button>
      )}

      <a
        href={buildGeneralWhatsAppUrl(undefined, whatsappDigits)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Saheli Memsaab Fashion on WhatsApp"
        className="group flex items-center gap-2 rounded-full border-2 border-mustard-bright bg-ebony px-4 py-3 text-sm font-semibold text-mustard-bright shadow-boutique-hover transition-all hover:bg-ebony-soft"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </div>
  );
}
