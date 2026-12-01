"use client";

import { FormEvent, ReactNode, useState } from "react";
import { MarketingLink as Link } from "./link";
import { marketingPages } from "./content";
import { recordAcceptedEnquiry } from "./lead-analytics";
import { submitLead } from "./submit-enquiry";

export const enquiryServices = [
  "Full truckload",
  "Part truckload",
  "Courier",
  "Express parcel",
  "Warehousing",
  "TMS",
  "WMS",
  "Tracking",
  "GPS",
  "Invoicing",
  "Value-added services",
  "Fulfilment",
  "Customer programme",
  "Transporter programme",
  "Pilot programme",
  "Careers",
  "Investor enquiry",
  "Media enquiry",
  "General enquiry",
];

const enquiryAliases: Record<string, string> = {
  "Freight forwarding": "Courier",
  SALT: "TMS",
  "Digital Courier": "Courier",
  ShunAssist: "Value-added services",
  "Sponsorship enquiry": "General enquiry",
  "Partnership enquiry": "General enquiry",
};

export function resolveEnquiryService(value: string): string {
  if (enquiryServices.includes(value)) return value;
  return enquiryAliases[value] ?? "General enquiry";
}

export function getEnquiryServiceForPath(pathname: string): string {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  if (!slug || slug === "enquire") return "General enquiry";
  const page = marketingPages.find(item => item.slug === slug);
  return resolveEnquiryService(page?.enquiry ?? "General enquiry");
}

const freightServices = new Set(["Full truckload", "Part truckload", "Courier", "Express parcel", "Customer programme"]);
const storageServices = new Set(["Warehousing", "WMS", "Fulfilment"]);
const peopleServices = new Set(["Pilot programme", "Careers"]);

type EnquiryFormProps = {
  initialService: string;
  initialMessage?: string;
  variant: "page" | "drawer";
  onSuccess?: (reference: string) => void;
  submitLabel?: string;
  submittingLabel?: string;
  submitIcon?: ReactNode;
};

export function EnquiryForm({
  initialService,
  initialMessage = "",
  variant,
  onSuccess,
  submitLabel = "Let's make it happen",
  submittingLabel = "Sending your enquiry…",
  submitIcon,
}: EnquiryFormProps) {
  const [service, setService] = useState(() => resolveEnquiryService(initialService));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const freight = freightServices.has(service);
  const storage = storageServices.has(service);
  const people = peopleServices.has(service);
  const supplier = service === "Transporter programme";
  const specialized = freight || storage || people || supplier;

  const formClass = variant === "drawer" ? "sl-enquiry-drawer-form" : "sl-enquiry-form";
  const fullClass = variant === "drawer" ? "sl-enquiry-drawer-full" : "sl-full";
  const consentClass = variant === "drawer" ? "sl-enquiry-drawer-consent" : "sl-consent sl-full";
  const errorClass = variant === "drawer" ? "sl-enquiry-drawer-error" : "sl-form-error sl-full";
  const submitClass = variant === "drawer"
    ? "sl-button sl-button-yellow sl-enquiry-drawer-submit"
    : "sl-button sl-button-black sl-full";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const details = [
      data.message,
      data.cargo && `Cargo / weight: ${data.cargo}`,
      data.shipmentDate && `Preferred date: ${data.shipmentDate}`,
      data.storage && `Storage requirements: ${data.storage}`,
      data.experience && `Experience: ${data.experience}`,
      data.fleet && `Fleet / lanes: ${data.fleet}`,
    ].filter(Boolean).join("\n");

    setBusy(true);
    setError("");

    try {
      const { reference } = await submitLead({
        kind: freight ? "truck_request" : "network_enquiry",
        name: String(data.name || ""),
        company: String(data.company || ""),
        phone: String(data.phone || ""),
        email: String(data.email || ""),
        role: service,
        origin: String(data.origin || ""),
        destination: String(data.destination || ""),
        vehicleType: String(data.vehicleType || ""),
        message: `${service}\n${details}`.slice(0, 1000),
        website: String(data.website || ""),
      });
      recordAcceptedEnquiry(service, reference);
      onSuccess?.(reference);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Connection interrupted. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={formClass} onSubmit={submit}>
      {variant === "drawer" ? (
        <p className="sl-enquiry-drawer-required">Fields marked * are required</p>
      ) : (
        <div className="sl-form-heading">
          <h3>Talk to SHUN LINK</h3>
          <span>Fields marked * are required</span>
        </div>
      )}

      <label className={fullClass}>
        I&apos;m interested in *
        <select name="service" value={service} onChange={event => setService(event.target.value)} required>
          {enquiryServices.map(item => <option key={item}>{item}</option>)}
        </select>
      </label>

      <label>
        {variant === "drawer" ? "Name *" : "Your name *"}
        <input name="name" required maxLength={100} autoComplete="name" placeholder="Full name" />
      </label>

      <label>
        Mobile number *
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          pattern={variant === "drawer" ? "[0-9+ ()-]{10,20}" : "[0-9]{10}"}
          maxLength={variant === "drawer" ? 20 : 10}
          title={variant === "drawer" ? undefined : "Enter a 10-digit Indian mobile number"}
          required
          autoComplete={variant === "drawer" ? "tel" : "tel-national"}
          placeholder={variant === "drawer" ? "10-digit mobile number" : "10-digit Indian number"}
        />
      </label>

      <label>
        {people ? "Current city" : "Company *"}
        <input
          name={people ? "origin" : "company"}
          required={!people}
          maxLength={120}
          autoComplete={people ? "address-level2" : "organization"}
          placeholder={people ? "Where are you based?" : "Company name"}
        />
      </label>

      <label>
        {variant === "drawer" ? "Email *" : "Email address"}
        <input
          name="email"
          type="email"
          maxLength={160}
          autoComplete="email"
          placeholder="you@company.com"
          required={variant === "drawer"}
        />
      </label>

      {freight && (
        <>
          <label>
            Origin *
            <input name="origin" required maxLength={100} placeholder="Pickup city / PIN code" />
          </label>
          <label>
            Destination *
            <input name="destination" required maxLength={100} placeholder="Delivery city / PIN code" />
          </label>
          <label>
            Cargo / approximate weight *
            <input name="cargo" required maxLength={180} placeholder="e.g. Machinery, 12 tonnes" />
          </label>
          <label>
            Preferred dispatch date
            <input name="shipmentDate" type="date" />
          </label>
          {service === "Full truckload" && (
            <label className={fullClass}>
              Vehicle preference
              <select name="vehicleType" defaultValue="">
                <option value="">Help me select a vehicle</option>
                <option>32 ft MXL</option>
                <option>32 ft SXL</option>
                <option>20 ft container</option>
                <option>Open truck</option>
                <option>Trailer</option>
              </select>
            </label>
          )}
        </>
      )}

      {storage && (
        <>
          <label className={fullClass}>
            Required location *
            <input name="origin" required maxLength={100} placeholder="City / region" />
          </label>
          <label className={fullClass}>
            Storage and order requirements *
            <input name="storage" required maxLength={220} placeholder="Pallets / area, inventory type, orders per day" />
          </label>
        </>
      )}

      {people && (
        <label className={fullClass}>
          Experience / area of interest *
          <input
            name="experience"
            required
            maxLength={200}
            placeholder={service === "Careers" ? "Your role, skills and experience" : "Vehicle experience and training interests"}
          />
        </label>
      )}

      {supplier && (
        <label className={fullClass}>
          Fleet and preferred lanes *
          <input name="fleet" required maxLength={220} placeholder="Vehicle types, fleet size and operating lanes" />
        </label>
      )}

      <label className={fullClass}>
        {!specialized ? "Your requirements *" : "Anything else we should know?"}
        <textarea
          name="message"
          rows={variant === "drawer" ? 6 : 3}
          maxLength={variant === "drawer" ? 1000 : 500}
          required={!specialized}
          defaultValue={initialMessage}
          placeholder={variant === "drawer"
            ? "Tell us about your requirements, preferences or enquiry."
            : "Share the details that will help us respond."}
        />
      </label>

      <label className="sl-honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <label className={consentClass}>
        <input type="checkbox" name="consent" required />
        <span>
          I agree to be contacted about this enquiry and have read the <Link href="/privacy">privacy notice</Link>
          {variant === "page" ? ". *" : "."}
        </span>
      </label>

      {error && <p className={errorClass} role="alert">{error}</p>}

      <button className={submitClass} type="submit" disabled={busy}>
        {busy ? submittingLabel : submitLabel}
        {submitIcon}
      </button>

      {variant === "page" && (
        <p className="sl-form-note sl-full">
          Availability, pricing and timelines are confirmed by our team. Please don&apos;t send KYC, banking details or other sensitive documents here.
        </p>
      )}
    </form>
  );
}
