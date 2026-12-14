"use client";

import { Share2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface ShareProductButtonProps {
  productName: string;
  slug: string;
}

export function ShareProductButton({ productName, slug }: ShareProductButtonProps) {
  const { showToast } = useToast();

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/shop/${slug}`
        : `/shop/${slug}`;
    const shareText = `Look at "${productName}" from Saheli Memsaab Fashion (Sipri Bazar, Jhansi):`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${productName} | Saheli Memsaab Fashion`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast({
        type: "success",
        title: "Product link copied",
        description: "Paste in WhatsApp or any chat to share with family.",
      });
    } catch {
      const waShare = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
      window.open(waShare, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center justify-center gap-2 rounded-full border border-ebony/30 bg-white px-5 py-3 text-sm font-semibold text-ebony transition-all duration-200 hover:border-ebony hover:bg-cream active:scale-[0.98]"
    >
      <Share2 className="h-4 w-4" />
      <span>Share With Family</span>
    </button>
  );
}
