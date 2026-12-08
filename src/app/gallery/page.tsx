import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getStoreSettings } from "@/lib/repository";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LookbookGallery, type LookbookItem } from "@/components/store/LookbookGallery";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export const metadata: Metadata = {
  title: "Fashion Lookbook & Gallery",
  description:
    "Explore the editorial fashion lookbook and store gallery of Saheli Memsaab Fashion — Since 1980, Sipri Bazar, Jhansi.",
};

export const dynamic = "force-dynamic";

export const EDITORIAL_LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: "look-suits-1",
    src: "/images/editorial/cat-suits.jpg",
    alt: "Editorial suit and palazzo look at Saheli Memsaab Fashion",
    title: "Suit & Palazzo Silhouettes",
    category: "Suits",
    caption: "Readymade ethnic sets crafted for everyday elegance and festive ease.",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "look-dupattas-1",
    src: "/images/editorial/cat-dupattas.jpg",
    alt: "Flowing chiffon and zari border dupattas",
    title: "Flowing Dupatta Drapes",
    category: "Dupattas",
    caption: "Mustard gold, ivory, and black border weaves for versatile pairing.",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "look-kurtis-1",
    src: "/images/editorial/cat-kurtis.jpg",
    alt: "Everyday embroidered cotton kurti lookbook",
    title: "Everyday Straight Kurtis",
    category: "Kurtis",
    caption: "Breathable cotton and rayon kurtis for work, college, and daily wear.",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "look-dress-mat-1",
    src: "/images/editorial/cat-dress-materials.jpg",
    alt: "Unstitched three-piece dress material sets",
    title: "Unstitched Dress Materials",
    category: "Dress Materials",
    caption: "Coordinated three-piece suit fabrics ready for custom tailoring.",
    aspectClass: "aspect-square",
  },
  {
    id: "look-tops-1",
    src: "/images/editorial/cat-casual-tops.jpg",
    alt: "Contemporary casual tunic top editorial portrait",
    title: "Casual Tunics & Tops",
    category: "Casual Tops",
    caption: "Effortless contemporary silhouettes in warm everyday palettes.",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "look-trousers-1",
    src: "/images/editorial/cat-trousers.jpg",
    alt: "Tailored straight trousers and palazzos",
    title: "Tailored Bottoms & Trousers",
    category: "Trousers",
    caption: "Crisp straight pants and relaxed palazzos for mix-and-match looks.",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "look-leggings-1",
    src: "/images/editorial/cat-leggings.jpg",
    alt: "Comfort stretch leggings paired with cream tunic",
    title: "Stretch Comfort Leggings",
    category: "Leggings",
    caption: "Everyday ankle and churidar leggings in dependable dark and neutral tones.",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "look-store-display",
    src: "/images/editorial/store-boutique-display.jpg",
    alt: "Women's clothing boutique display",
    title: "Curated Boutique Aisles",
    category: "Lookbook",
    caption: "Representative boutique mood — visit us in Sipri Bazar, Jhansi.",
    aspectClass: "aspect-[4/3]",
  },
  {
    id: "look-signboard-real",
    src: "/images/store/saheli-memsaab-signboard.jpg",
    alt: "Actual shop signboard of Saheli Memsaab Fashion Suit & Dupatta",
    title: "Our Sipri Bazar Identity",
    category: "Actual Store Signboard",
    caption: "Saheli Memsaab Fashion · Suit & Dupatta · Sipri Bazar, Jhansi.",
    aspectClass: "aspect-[16/10]",
  },
];

export default async function GalleryPage() {
  const settings = await getStoreSettings();

  return (
    <div className="bg-cream pb-20">
      <section className="border-b border-cream-border bg-ebony py-14 text-cream sm:py-20">
        <div className="boutique-container">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
          />
          <div className="max-w-3xl space-y-4">
            <span className="inline-block rounded-full bg-mustard px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-ebony">
              {settings.store_name} &mdash; SINCE 1980
            </span>
            <h1 className="font-editorial text-4xl font-semibold leading-tight text-white sm:text-6xl">
              Fashion Lookbook &amp; Store Gallery
            </h1>
            <p className="text-sm leading-relaxed text-cream/80 sm:text-base">
              A curated visual journal of everyday kurtis, Suit &amp; Dupatta
              ensembles, casual tops, tailored bottoms, and unstitched dress
              materials. Tap any image to inspect full-screen.
            </p>
          </div>
        </div>
      </section>

      <section className="boutique-container pt-12 sm:pt-16">
        <LookbookGallery items={EDITORIAL_LOOKBOOK_ITEMS} layout="masonry" />

        <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl border-2 border-ebony bg-mustard p-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-editorial text-3xl font-semibold text-ebony">
              See Something You Love?
            </h2>
            <p className="mt-1 text-sm font-medium text-ebony-charcoal">
              Browse our live collection or message us directly on WhatsApp to check
              current in-store stock.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">
              <span>Explore Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppButton
              label="WhatsApp Enquiry"
              phoneDigits={settings.whatsapp_number}
              variant="outline"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
