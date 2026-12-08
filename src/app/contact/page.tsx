import type { Metadata } from "next";
import Image from "next/image";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { getStoreSettings } from "@/lib/repository";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ContactEnquiryForm } from "@/components/store/ContactEnquiryForm";

export const metadata: Metadata = {
  title: "Contact & Visit",
  description:
    "Contact Saheli Memsaab Fashion — Since 1980 at +91 6388475712 or visit Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi, UP 284003.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const fullAddress = `${settings.address_line}, ${settings.city}, ${settings.state} – ${settings.postal_code}, ${settings.country}`;

  return (
    <div className="pb-20">
      <section className="bg-ebony py-14 text-cream sm:py-16">
        <div className="boutique-container">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Contact & Visit" }]}
          />
          <div className="max-w-3xl space-y-3">
            <span className="inline-block rounded-full bg-mustard px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-ebony">
              {settings.store_name} &middot; {settings.alternate_name} &middot; SINCE 1980
            </span>
            <h1 className="font-editorial text-4xl font-semibold text-white sm:text-6xl">
              Contact &amp; Store Location
            </h1>
            <p className="text-sm leading-relaxed text-cream/80 sm:text-base">
              Have a question about an outfit, size availability, or visiting our
              Sipri Bazar store? Call us, message on WhatsApp, or submit an enquiry
              below.
            </p>
          </div>
        </div>
      </section>

      <div className="boutique-container mt-12 grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-cream-border bg-white shadow-boutique">
            <div className="relative aspect-[16/10] w-full bg-ebony">
              <Image
                src="/images/store/saheli-memsaab-signboard.jpg"
                alt="Saheli Memsaab Fashion physical storefront signboard"
                fill
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover"
              />
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="font-script text-3xl font-bold text-ebony">
                Saheli Memsaab
              </h2>
              <p className="mt-0.5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-ebony-muted">
                Fashion &middot; {settings.alternate_name} &mdash; SINCE 1980
              </p>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-ebony" />
                  <div>
                    <dt className="font-bold text-ebony">Store Address</dt>
                    <dd className="mt-0.5 text-ebony-charcoal">{fullAddress}</dd>
                    <a
                      href={settings.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-ebony underline decoration-mustard decoration-2 underline-offset-2"
                    >
                      <span>Open Directions in Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-ebony" />
                  <div>
                    <dt className="font-bold text-ebony">Phone &amp; WhatsApp</dt>
                    <dd className="mt-0.5">
                      <a
                        href={`tel:${settings.phone_display.replace(/\s+/g, "")}`}
                        className="font-semibold text-ebony-charcoal hover:text-ebony hover:underline"
                      >
                        {settings.phone_display}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ebony" />
                  <div>
                    <dt className="font-bold text-ebony">Store Hours</dt>
                    <dd className="mt-0.5 text-ebony-charcoal">
                      {settings.business_hours
                        ? settings.business_hours
                        : "Not listed online yet — please call or WhatsApp before visiting to confirm today's store hours."}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-7 grid grid-cols-2 gap-3 border-t border-cream-border pt-6">
                <a
                  href={`tel:${settings.phone_display.replace(/\s+/g, "")}`}
                  className="btn-yellow py-2.5 text-xs sm:text-sm"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Now</span>
                </a>
                <WhatsAppButton
                  label="WhatsApp"
                  phoneDigits={settings.whatsapp_number}
                  size="md"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Map integration */}
          <div className="overflow-hidden rounded-3xl border border-cream-border bg-white shadow-boutique">
            <iframe
              title="Saheli Memsaab Fashion Sipri Bazar Jhansi Map"
              src="https://www.google.com/maps?q=Chaman+Ganj+Sipri+Bazar+Jhansi+284003&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-64 w-full border-0"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-cream-border bg-white p-6 shadow-boutique sm:p-8">
            <h2 className="font-editorial text-3xl font-semibold text-ebony sm:text-4xl">
              Send a Store Enquiry
            </h2>
            <p className="mt-1.5 text-sm text-ebony-charcoal">
              Fill in your details and we will record your enquiry for our store team
              to review.
            </p>
            <div className="mt-6">
              <ContactEnquiryForm whatsappNumber={settings.whatsapp_number} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
