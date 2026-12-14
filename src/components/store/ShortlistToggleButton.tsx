"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/format";
import { useShortlist, type ShortlistedItem } from "./ShortlistProvider";

interface ShortlistToggleButtonProps {
  item: ShortlistedItem;
  variant?: "icon" | "pill";
  className?: string;
}

export function ShortlistToggleButton({
  item,
  variant = "icon",
  className,
}: ShortlistToggleButtonProps) {
  const { isShortlisted, toggleItem } = useShortlist();
  const saved = isShortlisted(item.id);

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => toggleItem(item)}
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98]",
          saved
            ? "border-ebony bg-mustard text-ebony"
            : "border-ebony/30 bg-white text-ebony hover:border-ebony hover:bg-cream",
          className
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-ebony")} />
        <span>{saved ? "Saved in Shortlist" : "Save for Store Visit"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItem(item);
      }}
      aria-label={saved ? `Remove ${item.name} from shortlist` : `Save ${item.name} to shortlist`}
      aria-pressed={saved}
      title={saved ? "Saved in shortlist" : "Save for store visit"}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all duration-200 active:scale-95",
        saved
          ? "border-ebony bg-mustard text-ebony"
          : "border-ebony/20 bg-white/90 text-ebony hover:border-ebony hover:bg-mustard",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-ebony")} />
    </button>
  );
}
