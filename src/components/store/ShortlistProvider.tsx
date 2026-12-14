"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useToast } from "@/components/ui/ToastProvider";

export interface ShortlistedItem {
  id: string;
  slug: string;
  name: string;
  sku: string;
  categoryName: string;
  imageUrl: string;
  price: number | null;
  selectedSize?: string;
  selectedColor?: string;
}

interface ShortlistContextValue {
  items: ShortlistedItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  isShortlisted: (id: string) => boolean;
  toggleItem: (item: ShortlistedItem) => void;
  removeItem: (id: string) => void;
  clearShortlist: () => void;
}

const STORAGE_KEY = "saheli_shortlist_v1";

const ShortlistContext = createContext<ShortlistContextValue | null>(null);

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<ShortlistedItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, 25));
        }
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, hydrated]);

  const isShortlisted = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const toggleItem = useCallback(
    (item: ShortlistedItem) => {
      setItems((prev) => {
        const exists = prev.some((x) => x.id === item.id);
        if (exists) {
          showToast({
            type: "info",
            title: "Removed from shortlist",
            description: item.name,
          });
          return prev.filter((x) => x.id !== item.id);
        }
        showToast({
          type: "success",
          title: "Saved to Store Visit Shortlist",
          description: `${item.name} — tap Shortlist anytime to send on WhatsApp.`,
        });
        return [item, ...prev].slice(0, 25);
      });
    },
    [showToast]
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const clearShortlist = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <ShortlistContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        isShortlisted,
        toggleItem,
        removeItem,
        clearShortlist,
      }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) {
    throw new Error("useShortlist must be used within a ShortlistProvider");
  }
  return ctx;
}
