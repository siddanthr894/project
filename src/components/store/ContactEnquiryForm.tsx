"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { enquiryFormSchema, type EnquiryFormValues } from "@/lib/validation";
import { useToast } from "@/components/ui/ToastProvider";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

interface ContactEnquiryFormProps {
  whatsappNumber: string;
}

export function ContactEnquiryForm({ whatsappNumber }: ContactEnquiryFormProps) {
  const { showToast } = useToast();
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      customer_name: "",
      phone: "",
      email: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: EnquiryFormValues) => {
    setServerError(null);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();

      if (!response.ok) {
        const msg = data.error || "Unable to submit your enquiry right now.";
        setServerError(msg);
        showToast({ type: "error", title: "Enquiry not submitted", description: msg });
        return;
      }

      setSubmittedName(values.customer_name);
      reset();
      showToast({
        type: "success",
        title: "Enquiry saved",
        description: "Thank you! Our team can also assist faster on WhatsApp.",
      });
    } catch {
      const msg = "Network error while sending your enquiry. Please message us on WhatsApp.";
      setServerError(msg);
      showToast({ type: "error", title: "Connection issue", description: msg });
    }
  };

  if (submittedName) {
    return (
      <div className="rounded-2xl border-2 border-ebony bg-mustard-soft/50 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-ebony" />
          <div>
            <h3 className="font-heading text-2xl font-bold text-ebony">
              Thank you, {submittedName}!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ebony-charcoal">
              Your enquiry has been recorded in our store inbox. For the quickest
              response on size availability or current stock, feel free to chat with us
              directly on WhatsApp.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <WhatsAppButton
                label="Message on WhatsApp Now"
                phoneDigits={whatsappNumber}
              />
              <button
                type="button"
                onClick={() => setSubmittedName(null)}
                className="btn-secondary px-5 py-2.5"
              >
                Send Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {serverError}
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="customer_name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal"
          >
            Your Name *
          </label>
          <input
            id="customer_name"
            type="text"
            placeholder="e.g. Priya Sharma"
            className="input-field"
            {...register("customer_name")}
          />
          {errors.customer_name && (
            <p className="mt-1 text-xs text-red-700">{errors.customer_name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal"
          >
            Phone / WhatsApp Number *
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="e.g. +91 98XXXXXXXX"
            className="input-field"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal"
        >
          Email (Optional)
        </label>
        <input
          id="email"
          type="email"
          placeholder="you@example.com"
          className="input-field"
          {...register("email")}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="message"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal"
        >
          Enquiry Message *
        </label>
        <textarea
          id="message"
          rows={4}
          placeholder="Tell us what you are looking for (category, preferred size, or store visit query)..."
          className="input-field resize-y"
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-700">{errors.message.message}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Submit Enquiry</span>
            </>
          )}
        </button>
        <p className="text-xs text-ebony-muted">
          Prefer instant reply? Use the WhatsApp button directly.
        </p>
      </div>
    </form>
  );
}
