import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  getFeaturedProducts,
  getNewArrivals,
  getStoreSettings,
  listCategories,
} from "@/lib/repository";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ProductCard } from "@/components/store/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { LookbookGallery } from "@/components/store/LookbookGallery";
import { EDITORIAL_LOOKBOOK_ITEMS } from "@/app/gallery/page";
import { cn } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, featured, arrivals] = await Promise.all([
    getStoreSettings(),
    listCategories(false),
    getFeaturedProducts(4),
    getNewArrivals(4),
  ]);

  const fullAddress = `${settings.address_line}, ${settings.city}, ${settings.state} – ${settings.postal_code}, ${settings.country}`;

  return (
    <div className="overflow-x-clip">
      {/* =====================================================================
          1. FULL-SCREEN EDITORIAL FASHION HERO
          ===================================================================== */}
      <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-ebony text-cream">
        <Image
          src="/images/editorial/hero-ethnic-editorial.jpg"
          alt="Saheli Memsaab Fashion Indian women's ethnic suit and dupatta editorial showcase"
          fill
          priority
          sizes="100vw"
          className="animate-hero-zoom object-cover object-center lg:object-[72%_center]"
        />

        {/* Editorial dark gradient scrim for crisp contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-ebony/95 via-ebony/75 to-ebony/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ebony/85 via-transparent to-ebony/35" />

        <div className="boutique-container relative z-10 py-16 sm:py-20 lg:py-24">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            {/* Signboard Heritage Identity Lockup */}
            <div className="inline-flex flex-col rounded-2xl border border-ebony bg-mustard px-5 py-3.5 text-ebony shadow-boutique-hover sm:px-7 sm:py-4">
              <span className="font-script text-3xl font-bold leading-none sm:text-4xl">
                Saheli Memsaab
              </span>
              <span className="mt-1 font-heading text-xs font-extrabold uppercase tracking-[0.28em] sm:text-sm">
                FASHION &middot; {settings.alternate_name}
              </span>
              <span className="mt-1.5 border-t border-ebony/45 pt-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.32em]">
                &mdash; SINCE 1980 &mdash;
              </span>
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {settings.hero_headline}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
              {settings.hero_subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/shop" className="btn-yellow">
                <span>EXPLORE COLLECTION</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-mustard/75 bg-ebony/70 px-7 py-3.5 text-sm font-semibold tracking-wider text-mustard backdrop-blur-sm transition-all duration-300 hover:bg-mustard hover:text-ebony"
              >
                <span>CONTACT US</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium tracking-wide text-cream/80 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-mustard" />
                Sipri Bazar, Jhansi, UP – 284003
              </span>
              <a
                href={`tel:${settings.phone_display.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:text-mustard"
              >
                <Phone className="h-4 w-4 text-mustard" />
                {settings.phone_display}
              </a>
            </div>
          </div>
        </div>

        {/* Scrolling indicator */}
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-mustard/90 sm:flex"
        >
          <span>Scroll</span>
          <span className="h-8 w-px bg-mustard/80 animate-scroll-line" />
        </div>
      </section>

      {/* =====================================================================
          2. SHOP BY COLLECTION (Asymmetric Editorial Showcase — 7 Categories)
          ===================================================================== */}
      <section className="bg-cream py-16 sm:py-24">
        <div className="boutique-container space-y-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-ebony-muted">
                  Curated Wardrobe
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
                  Shop by Collection
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ebony underline decoration-mustard decoration-2 underline-offset-4 hover:text-ebony-charcoal"
              >
                <span>View All Collections</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
            {categories.map((cat, idx) => {
              // Varied editorial masonry proportions for all 7 categories
              const layoutClasses = [
                "lg:col-span-7 aspect-[4/3] lg:aspect-[16/10]",
                "lg:col-span-5 aspect-[4/5] lg:aspect-auto lg:h-full",
                "lg:col-span-4 aspect-[4/5]",
                "lg:col-span-4 aspect-[4/5]",
                "lg:col-span-4 aspect-[4/5]",
                "lg:col-span-6 aspect-[4/3]",
                "lg:col-span-6 aspect-[4/3]",
              ][idx % 7];

              return (
                <Reveal
                  key={cat.id}
                  delayMs={idx * 60}
                  className={cn("h-full", layoutClasses.split(" ").find((c) => c.startsWith("lg:col-span-")))}
                >
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className={cn(
                      "group relative block w-full overflow-hidden rounded-3xl bg-ebony shadow-boutique transition-all duration-500 hover:shadow-boutique-hover",
                      layoutClasses.replace(/lg:col-span-\d+/g, "")
                    )}
                  >
                    <Image
                      src={cat.image_url || "/images/editorial/cat-kurtis.jpg"}
                      alt={`${cat.name} collection at Saheli Memsaab Fashion`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 45vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ebony/90 via-ebony/30 to-transparent transition-opacity duration-300 group-hover:opacity-95" />

                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                      <span className="inline-block rounded-full bg-mustard px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ebony">
                        Collection 0{idx + 1}
                      </span>
                      <h3 className="mt-2.5 font-editorial text-3xl font-semibold text-white sm:text-4xl">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 max-w-md text-xs leading-relaxed text-cream/85 sm:text-sm">
                        {cat.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-mustard transition-transform duration-300 group-hover:translate-x-1">
                        <span>Explore Collection</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. FEATURED COLLECTION (Clean Cream/White Asymmetric Catalogue)
          ===================================================================== */}
      <section className="bg-white py-16 sm:py-24">
        <div className="boutique-container space-y-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-ebony-muted">
                  Selected Silhouettes
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
                  Featured Collection
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ebony underline decoration-mustard decoration-2 underline-offset-4"
              >
                <span>Shop Full Catalogue</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-12">
            {featured.map((product, idx) => (
              <Reveal
                key={product.id}
                delayMs={idx * 75}
                className={
                  idx === 0
                    ? "md:col-span-12 lg:col-span-8"
                    : idx === 1
                      ? "md:col-span-6 lg:col-span-4"
                      : "md:col-span-6 lg:col-span-6"
                }
              >
                <ProductCard
                  product={product}
                  whatsappDigits={settings.whatsapp_number}
                  featuredWide={idx === 0}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. BRAND STORY — SINCE 1980 (Black & Charcoal Heritage Section)
          ===================================================================== */}
      <section className="bg-ebony py-16 text-cream sm:py-24">
        <div className="boutique-container grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-mustard/35 bg-ebony-charcoal shadow-boutique-hover">
              <Image
                src="/images/editorial/brand-story-heritage.jpg"
                alt="Saheli Memsaab Fashion curated ethnic suits and dupattas since 1980"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute bottom-5 left-5 rounded-2xl border border-ebony bg-mustard px-5 py-3 text-ebony shadow-lg">
                <p className="font-heading text-xs font-extrabold uppercase tracking-[0.26em]">
                  SAHELI MEMSAAB FASHION
                </p>
                <p className="mt-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.3em]">
                  SINCE 1980
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={120} className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-10 bg-mustard" />
              <span className="font-heading text-xs font-bold uppercase tracking-[0.28em] text-mustard">
                {settings.store_name} &middot; SINCE 1980
              </span>
            </div>

            <h2 className="font-editorial text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
              Fashion That Carries a Legacy.
            </h2>

            <p className="text-base leading-relaxed text-cream/85 sm:text-lg">
              {settings.about_story}
            </p>

            <p className="text-sm leading-relaxed text-cream/70 sm:text-base">
              Known across Chaman Ganj and Azad Ganj in Sipri Bazar, Jhansi for{" "}
              <strong className="text-mustard">Suit &amp; Dupatta</strong> collections
              alongside everyday kurtis, casual tops, leggings, trousers, and dress
              materials, our store focuses on approachable quality and styles that fit
              your budget.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/about" className="btn-yellow">
                <span>Read Our Story</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppButton
                label="Message Store Team"
                phoneDigits={settings.whatsapp_number}
                variant="outline"
                className="border-mustard/60 bg-transparent text-mustard hover:bg-mustard hover:text-ebony"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          5. NEW ARRIVALS & PROMOTIONAL STATEMENT
          ===================================================================== */}
      <section className="bg-cream py-16 sm:py-24">
        <div className="boutique-container space-y-12">
          {settings.promo_banner_enabled && (
            <Reveal>
              <div className="rounded-3xl border-2 border-ebony bg-mustard px-6 py-10 text-ebony shadow-boutique sm:px-12 sm:py-12">
                <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="max-w-2xl space-y-2.5">
                    <p className="font-heading text-xs font-extrabold uppercase tracking-[0.26em] text-ebony">
                      {settings.store_name} &mdash; SINCE 1980
                    </p>
                    <h2 className="font-editorial text-3xl font-semibold text-ebony sm:text-4xl">
                      {settings.promo_banner_title}
                    </h2>
                    <p className="text-sm font-medium leading-relaxed text-ebony-charcoal sm:text-base">
                      {settings.promo_banner_text}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/shop?sort=newest" className="btn-primary">
                      <span>Browse New Arrivals</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-ebony-muted">
                  Latest Catalogue Additions
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop?sort=newest"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ebony underline decoration-mustard decoration-2 underline-offset-4"
              >
                <span>See All Arrivals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {arrivals.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 70}>
                <ProductCard
                  product={product}
                  whatsappDigits={settings.whatsapp_number}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. FASHION LOOKBOOK / GALLERY PREVIEW
          ===================================================================== */}
      <section className="bg-white py-16 sm:py-24">
        <div className="boutique-container space-y-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-ebony-muted">
                  Visual Lookbook
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
                  Editorial Gallery
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ebony underline decoration-mustard decoration-2 underline-offset-4"
              >
                <span>Open Full Lookbook</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <LookbookGallery
            items={EDITORIAL_LOOKBOOK_ITEMS.slice(0, 6)}
            layout="editorial"
          />
        </div>
      </section>

      {/* =====================================================================
          7. WHY CHOOSE US (5 Honest Pillars)
          ===================================================================== */}
      <section className="border-y border-cream-border bg-cream-warm/60 py-16 sm:py-24">
        <div className="boutique-container space-y-12">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-ebony-muted">
                The Saheli Memsaab Standard
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
                Why Choose Us
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                num: "01",
                icon: Tag,
                title: "Affordable Fashion",
                body: "Budget-friendly everyday wear and ethnic sets curated for real value.",
              },
              {
                num: "02",
                icon: Sparkles,
                title: "Wide Clothing Collection",
                body: "Kurtis, suits, dupattas, leggings, casual tops, trousers, and dress materials.",
              },
              {
                num: "03",
                icon: ShieldCheck,
                title: "Traditional & Modern Styles",
                body: "Wearable silhouettes suited for daily errands, work, college, and celebrations.",
              },
              {
                num: "04",
                icon: MapPin,
                title: "Local Shopping Experience",
                body: "Friendly in-person service in Sipri Bazar paired with direct WhatsApp support.",
              },
              {
                num: "05",
                icon: HeartHandshake,
                title: "Since 1980",
                body: "Long-standing neighborhood trust serving generations of women in Jhansi.",
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delayMs={idx * 60}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-cream-border bg-white p-6 shadow-boutique transition-transform duration-300 hover:-translate-y-1">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-mustard text-ebony">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <span className="font-editorial text-2xl font-semibold text-ebony-muted/60">
                        {item.num}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-bold text-ebony">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ebony-charcoal sm:text-sm">
                      {item.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Testimonials — Only rendered if owner adds genuine reviews */}
      {settings.testimonials && settings.testimonials.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="boutique-container space-y-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-ebony-muted">
                Verified Words
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-ebony">
                Customer Reflections
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {settings.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-2xl border border-cream-border bg-cream p-6 shadow-boutique"
                >
                  <p className="text-sm italic leading-relaxed text-ebony-charcoal">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-4 border-t border-cream-border pt-3 text-xs font-bold text-ebony">
                    {t.customer_name} &middot;{" "}
                    <span className="font-normal text-ebony-muted">{t.location}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          8. CONTACT & STORE LOCATION (With Store Photo, Map & Direct Actions)
          ===================================================================== */}
      <section className="bg-white py-16 sm:py-24">
        <div className="boutique-container">
          <div className="grid items-stretch gap-8 overflow-hidden rounded-3xl border-2 border-ebony bg-cream shadow-boutique-hover lg:grid-cols-12">
            {/* Left: Store Details & Buttons */}
            <div className="flex flex-col justify-between space-y-6 p-6 sm:p-10 lg:col-span-6">
              <div className="space-y-4">
                <div className="inline-block rounded-xl bg-mustard px-4 py-2 text-ebony">
                  <p className="font-heading text-xs font-extrabold uppercase tracking-[0.22em]">
                    SAHELI MEMSAAB FASHION
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em]">
                    SUIT &amp; DUPATTA &middot; SINCE 1980
                  </p>
                </div>

                <h2 className="font-editorial text-4xl font-semibold text-ebony sm:text-5xl">
                  Visit Our Store in Sipri Bazar
                </h2>

                <div className="space-y-3 text-sm text-ebony-charcoal sm:text-base">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-ebony" />
                    <span>{fullAddress}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-ebony" />
                    <a
                      href={`tel:${settings.phone_display.replace(/\s+/g, "")}`}
                      className="font-bold text-ebony hover:underline"
                    >
                      {settings.phone_display}
                    </a>
                  </p>
                  <p className="flex items-start gap-2.5 text-xs text-ebony-muted sm:text-sm">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ebony" />
                    <span>
                      {settings.business_hours
                        ? settings.business_hours
                        : "Call or WhatsApp before visiting to confirm current store timings."}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`tel:${settings.phone_display.replace(/\s+/g, "")}`}
                  className="btn-yellow py-3"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Now</span>
                </a>
                <WhatsAppButton
                  label="WhatsApp"
                  phoneDigits={settings.whatsapp_number}
                  size="md"
                  className="py-3"
                />
                <a
                  href={settings.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-3"
                >
                  <span>Directions</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right: Store Signboard Photo + Map Integration */}
            <div className="grid grid-rows-2 gap-4 bg-ebony p-4 sm:p-6 lg:col-span-6">
              <div className="relative min-h-[210px] overflow-hidden rounded-2xl border border-mustard/40">
                <Image
                  src="/images/store/saheli-memsaab-signboard.jpg"
                  alt="Saheli Memsaab Fashion Suit & Dupatta physical shop signboard in Sipri Bazar, Jhansi"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ebony/85 to-transparent p-3">
                  <p className="text-xs font-semibold text-mustard">
                    Physical Storefront · Sipri Bazar, Jhansi
                  </p>
                </div>
              </div>

              <div className="relative min-h-[210px] overflow-hidden rounded-2xl border border-white/15 bg-ebony-charcoal">
                <iframe
                  title="Saheli Memsaab Fashion Sipri Bazar Jhansi Location Map"
                  src="https://www.google.com/maps?q=Chaman+Ganj+Sipri+Bazar+Jhansi+284003&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
