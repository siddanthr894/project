"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { Category, StoreSettings } from "@/types/database";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingActions } from "./FloatingActions";

interface StorefrontChromeProps {
  settings: StoreSettings;
  categories: Category[];
  children: React.ReactNode;
}

export function StorefrontChrome({
  settings,
  categories,
  children,
}: StorefrontChromeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <Header
        storeName={settings.store_name}
        alternateName={settings.alternate_name}
        whatsappNumber={settings.whatsapp_number}
        phoneDisplay={settings.phone_display}
      />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
      <FloatingActions whatsappDigits={settings.whatsapp_number} />
    </>
  );
}
