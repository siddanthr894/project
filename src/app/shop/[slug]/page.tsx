import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getRelatedProducts,
  getStoreSettings,
} from "@/lib/repository";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductCard } from "@/components/store/ProductCard";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const primaryImage =
    product.images?.find((img) => img.is_primary) || product.images?.[0];

  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} | SAHELI MEMSAAB FASHION`,
      description: product.description.slice(0, 155),
      images: primaryImage ? [{ url: primaryImage.url, alt: primaryImage.alt_text }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, 4);
  const fullAddress = `${settings.address_line}, ${settings.city}, ${settings.state} – ${settings.postal_code}`;

  const structuredData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    category: product.category?.name,
    brand: {
      "@type": "Brand",
      name: settings.store_name,
    },
  };

  if (product.images.length > 0) {
    structuredData.image = product.images.map((i) => i.url);
  }

  if (product.price != null) {
    structuredData.offers = {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.availability_status === "out_of_stock"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStoreOnly",
    };
  }

  return (
    <div className="boutique-container py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Collection", href: "/shop" },
          ...(product.category
            ? [
                {
                  label: product.category.name,
                  href: `/shop?category=${product.category.slug}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />

      <ProductDetailClient
        product={product}
        whatsappDigits={settings.whatsapp_number}
        storeAddress={fullAddress}
      />

      {related.length > 0 && (
        <section className="mt-16 border-t border-cream-border pt-12 sm:mt-20">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ebony-muted">
              More From Our Store
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-semibold text-ebony sm:text-4xl">
              Related Styles
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappDigits={settings.whatsapp_number}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
