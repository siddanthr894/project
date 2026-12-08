import Link from "next/link";
import { MapPin, Phone, ExternalLink } from "lucide-react";
import { STORE_IDENTITY } from "@/lib/constants";
import type { Category, StoreSettings } from "@/types/database";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

interface FooterProps {
  settings: StoreSettings;
  categories: Category[];
}

export function Footer({ settings, categories }: FooterProps) {
  const fullAddress = `${settings.address_line}, ${settings.city}, ${settings.state} – ${settings.postal_code}, ${settings.country}`;

  return (
    <footer className="border-t-2 border-ebony bg-ebony text-cream">
      <div className="boutique-container py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div>
              <h2 className="font-script text-3xl font-bold text-mustard">
                Saheli Memsaab
              </h2>
              <p className="mt-1 font-heading text-xs font-bold uppercase tracking-[0.22em] text-cream/95">
                Fashion &middot; {settings.alternate_name}
              </p>
              <p className="mt-1 font-heading text-[11px] font-bold uppercase tracking-[0.28em] text-mustard">
                &mdash; {STORE_IDENTITY.heritage} &mdash;
              </p>
            </div>
            <p className="text-sm leading-relaxed text-cream/75">
              Timeless Ethnic Style. Everyday Affordable. Women&apos;s readymade
              clothing store in Sipri Bazar, Jhansi. Browse online and connect on
              WhatsApp or visit us in store.
            </p>
            <WhatsAppButton
              label="WhatsApp Enquiry"
              phoneDigits={settings.whatsapp_number}
              variant="yellow"
              size="sm"
            />
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-mustard">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              {categories.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="transition-colors hover:text-mustard"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-mustard">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              <li>
                <Link href="/" className="hover:text-mustard">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-mustard">
                  Collections
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-mustard">
                  Lookbook Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-mustard">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-mustard">
                  Contact &amp; Directions
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-mustard">
                  Store Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-mustard">
              Visit Our Store
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mustard" />
                <span>{fullAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-mustard" />
                <a
                  href={`tel:${settings.phone_display.replace(/\s+/g, "")}`}
                  className="hover:text-mustard hover:underline"
                >
                  {settings.phone_display}
                </a>
              </li>
              {settings.business_hours ? (
                <li className="text-xs text-cream/75">
                  Hours: {settings.business_hours}
                </li>
              ) : (
                <li className="text-xs text-cream/65">
                  Call or WhatsApp before visiting to confirm current store timings.
                </li>
              )}
              <li>
                <a
                  href={settings.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-mustard hover:underline"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-cream/65 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {settings.store_name} &mdash;{" "}
            {STORE_IDENTITY.heritage} ({settings.alternate_name}). All rights reserved.
          </p>
          <p>
            Online catalogue &amp; WhatsApp enquiry showcase. In-store availability
            and final pricing confirmed directly by the store.
          </p>
        </div>
      </div>
    </footer>
  );
}
