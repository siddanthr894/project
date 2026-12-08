import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Phone, Sparkles } from "lucide-react";
import { getStoreSettings, listCategories } from "@/lib/repository";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Saheli Memsaab Fashion — Since 1980 (Suit & Dupatta), a women's readymade clothing store in Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    listCategories(false),
  ]);

  const fullAddress = `${settings.address_line}, ${settings.city}, ${settings.state} – ${settings.postal_code}, ${settings.country}`;

  return (
    <div className="pb-20">
      {/* Dark editorial banner */}
      <section className="bg-ebony py-14 text-cream sm:py-20">
        <div className="boutique-container">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "About Us" }]}
          />

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-block rounded-2xl bg-mustard px-5 py-3 text-ebony">
                <p className="font-script text-3xl font-bold leading-none sm:text-4xl">
                  Saheli Memsaab
                </p>
                <p className="mt-1 font-heading text-xs font-extrabold uppercase tracking-[0.22em]">
                  FASHION &middot; {settings.alternate_name} &mdash; SINCE 1980
                </p>
              </div>

              <h1 className="font-editorial text-4xl font-semibold leading-tight text-white sm:text-6xl">
                Fashion That Carries a Legacy.
              </h1>

              <p className="text-base leading-relaxed text-cream/85 sm:text-lg">
                {settings.about_story}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-mustard/40 bg-ebony-charcoal shadow-boutique-hover">
                <Image
                  src="/images/editorial/brand-story-heritage.jpg"
                  alt="Saheli Memsaab Fashion curated ethnic suits and dupattas since 1980"
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="boutique-container mt-14 max-w-5xl space-y-12">
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-cream-border bg-white p-6 shadow-boutique sm:p-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-mustard text-ebony">
              <Sparkles className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-editorial text-3xl font-semibold text-ebony">
              What We Focus On
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ebony-charcoal">
              Our focus is clear: offering women and girls approachable, stylish, and
              comfortable readymade clothing and dress materials without inflated
              prices. Whether you are shopping for daily college or office wear or a
              coordinated Suit &amp; Dupatta set, our store brings everyday and
              traditional wear together under one roof.
            </p>
          </div>

          <div className="rounded-3xl border border-cream-border bg-white p-6 shadow-boutique sm:p-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-mustard text-ebony">
              <MapPin className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-editorial text-3xl font-semibold text-ebony">
              Rooted in Sipri Bazar &mdash; Since 1980
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ebony-charcoal">
              Serving shoppers as{" "}
              <strong>{settings.store_name} &mdash; SINCE 1980</strong> at{" "}
              {fullAddress}, our retail store welcomes both in-person visits and
              direct WhatsApp enquiries for sizing, color options, and availability.
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm font-bold text-ebony">
              <Phone className="h-4 w-4" />
              <span>{settings.phone_display}</span>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-cream-border bg-cream-warm/80 p-6 sm:p-8">
          <h2 className="font-editorial text-3xl font-semibold text-ebony">
            Collections We Stock
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="rounded-full border border-ebony/25 bg-white px-4 py-2 text-sm font-semibold text-ebony transition hover:border-ebony hover:bg-mustard"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">
              <span>EXPLORE COLLECTION</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppButton
              label="Chat With Us on WhatsApp"
              phoneDigits={settings.whatsapp_number}
              variant="outline"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
