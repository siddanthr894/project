import { MessageCircle } from "lucide-react";
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  type ProductEnquiryPayload,
} from "@/lib/whatsapp";
import { cn } from "@/lib/format";

interface WhatsAppButtonProps {
  label?: string;
  product?: ProductEnquiryPayload;
  topic?: string;
  phoneDigits?: string | null;
  variant?: "solid" | "outline" | "yellow";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function WhatsAppButton({
  label = "Enquire on WhatsApp",
  product,
  topic,
  phoneDigits,
  variant = "solid",
  size = "md",
  className,
}: WhatsAppButtonProps) {
  const href = product
    ? buildProductWhatsAppUrl(product, phoneDigits)
    : buildGeneralWhatsAppUrl(topic, phoneDigits);

  const variantClasses = {
    solid: "bg-ebony text-mustard-bright hover:bg-ebony-soft shadow-sm",
    outline:
      "border-2 border-ebony bg-cream text-ebony hover:bg-mustard hover:border-ebony",
    yellow: "bg-mustard text-ebony hover:bg-mustard-bright shadow-sm",
  }[variant];

  const sizeClasses = {
    sm: "px-3.5 py-2 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-6 py-3.5 text-sm sm:text-base",
  }[size];

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        product ? `Enquire about ${product.productName} on WhatsApp` : label
      }
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-200 active:scale-[0.99]",
        variantClasses,
        sizeClasses,
        className
      )}
    >
      <MessageCircle className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>{label}</span>
    </a>
  );
}
