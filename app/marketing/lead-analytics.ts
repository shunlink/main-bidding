const services: Record<string, { type: string; customer: boolean }> = {
  "Full truckload": { type: "full_truckload", customer: true },
  "Part truckload": { type: "part_truckload", customer: true },
  "Courier": { type: "courier", customer: true },
  "Express parcel": { type: "express_parcel", customer: true },
  "Warehousing": { type: "warehousing", customer: true },
  "TMS": { type: "tms", customer: true },
  "WMS": { type: "wms", customer: true },
  "Tracking": { type: "tracking", customer: true },
  "GPS": { type: "gps", customer: true },
  "Invoicing": { type: "invoicing", customer: true },
  "Value-added services": { type: "value_added_services", customer: true },
  "Fulfilment": { type: "fulfilment", customer: true },
  "Customer programme": { type: "customer_programme", customer: true },
  "Transporter programme": { type: "transporter_programme", customer: false },
  "Pilot programme": { type: "pilot_programme", customer: false },
  "Careers": { type: "careers", customer: false },
  "Investor enquiry": { type: "investor_enquiry", customer: false },
  "Media enquiry": { type: "media_enquiry", customer: false },
  "General enquiry": { type: "general_enquiry", customer: false },
};

/** Run only after the API confirms a saved enquiry. Honeypot responses lack
 * a reference. Neither references nor user-entered fields go to Analytics. */
export function recordAcceptedEnquiry(service: string, reference?: string) {
  try {
    if (!reference || typeof window === "undefined" || !["shunlink.in", "www.shunlink.in"].includes(window.location.hostname)) return;
    const selection = Object.hasOwn(services, service) ? services[service] : undefined;
    const analytics = window as Window & { gtag?: (...args: unknown[]) => void };
    if (!selection || typeof analytics.gtag !== "function") return;
    analytics.gtag("event", selection.customer ? "generate_lead" : "enquiry_submitted", {
      send_to: "G-ZPLEP6F6DS",
      form_id: "public_enquiry",
      service_type: selection.type,
    });
  } catch {
    // Analytics being unavailable must never turn a saved enquiry into an error.
  }
}
