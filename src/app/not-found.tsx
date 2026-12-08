import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="boutique-container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="rounded-full bg-mustard px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-ebony">
        404 &middot; Page Not Found
      </span>
      <h1 className="mt-4 font-heading text-4xl font-bold text-ebony sm:text-5xl">
        We Could Not Find That Page
      </h1>
      <p className="mt-3 max-w-md text-sm text-ebony-charcoal">
        The item or page you requested may have moved or been updated in our
        catalogue.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary">
          <ArrowLeft className="h-4 w-4" />
          <span>Browse Collection</span>
        </Link>
        <Link href="/" className="btn-secondary">
          Return Home
        </Link>
      </div>
    </div>
  );
}
