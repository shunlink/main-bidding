"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { EnquiryForm, getEnquiryServiceForPath, resolveEnquiryService } from "./marketing/enquiry-form";

export function EnquiryDrawer() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reference, setReference] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [initialService, setInitialService] = useState("General enquiry");
  const [initialMessage, setInitialMessage] = useState("");
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const originalPath = useRef("");

  const openDrawer = useCallback((options?: { sourcePath?: string; service?: string; message?: string }) => {
    if (open || closing) return;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const currentPath = options?.sourcePath ?? `${window.location.pathname}${window.location.search}${window.location.hash}`;
    originalPath.current = currentPath;
    setInitialService(
      resolveEnquiryService(options?.service ?? getEnquiryServiceForPath(window.location.pathname)),
    );
    setInitialMessage(options?.message ?? "");
    setSuccess(false);
    setReference("");
    if (window.location.pathname !== "/enquire") window.history.pushState({ enquiryDrawer: true }, "", "/enquire");
    setOpen(true);
  }, [closing, open]);

  const closeDrawer = useCallback(() => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
      setSuccess(false);
      setReference("");
      if (window.location.pathname === "/enquire" && originalPath.current !== "/enquire") {
        window.history.replaceState(window.history.state, "", originalPath.current || "/");
      }
      previousFocus.current?.focus();
    }, 280);
  }, [closing]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!target) return;
      const url = new URL(target.href, window.location.href);
      if (url.origin !== window.location.origin || (url.pathname !== "/enquire" && url.pathname !== "/enquiry")) return;
      event.preventDefault();
      openDrawer();
    };
    const handleOpenEnquiry = (event: Event) => {
      const detail = (event as CustomEvent<{ service?: string; message?: string }>).detail;
      openDrawer({
        service: detail?.service ?? "General enquiry",
        message: detail?.message ?? "",
      });
    };
    const handlePopState = () => {
      if (open && window.location.pathname !== "/enquire") closeDrawer();
      else if (!open && window.location.pathname === "/enquire") openDrawer({ sourcePath: window.location.pathname });
    };
    document.addEventListener("click", handleClick, true);
    window.addEventListener("sl:open-enquiry", handleOpenEnquiry);
    window.addEventListener("popstate", handlePopState);
    if (window.location.pathname === "/enquire") window.setTimeout(() => openDrawer({ sourcePath: "/" }), 0);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("sl:open-enquiry", handleOpenEnquiry);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [closeDrawer, open, openDrawer]);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("sl-enquiry-drawer-open");
    window.dispatchEvent(new CustomEvent("sl:close-nav"));
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("sl-enquiry-drawer-open");
    };
  }, [closeDrawer, open]);

  if (!open) return null;

  return (
    <div className={`sl-enquiry-drawer-layer${closing ? " is-closing" : ""}`} aria-label="Enquiry drawer">
      <button className="sl-enquiry-drawer-backdrop" type="button" aria-label="Close enquiry drawer" onClick={closeDrawer} />
      <aside className="sl-enquiry-drawer" role="dialog" aria-modal="true" aria-labelledby="sl-enquiry-drawer-title">
        <header className="sl-enquiry-drawer-header">
          <div>
            <p className="sl-enquiry-drawer-kicker">YOUR NEXT MOVE</p>
            <h2 id="sl-enquiry-drawer-title">Enquire now.</h2>
            <p>Tell us what you have in mind and our team will get back to you.</p>
          </div>
          <button ref={closeButton} className="sl-enquiry-drawer-close" type="button" aria-label="Close enquiry drawer" onClick={closeDrawer}>
            <X />
          </button>
        </header>

        <div className="sl-enquiry-drawer-body">
          {success ? (
            <div className="sl-enquiry-drawer-success" role="status">
              <CheckCircle2 />
              <h3>Your request is with our team.</h3>
              <p>We&apos;ll review your requirements and contact you using the details you provided.</p>
              {reference && <small className="sl-enquiry-drawer-reference">Reference: {reference}</small>}
              <button type="button" onClick={() => { setSuccess(false); setReference(""); setFormKey(key => key + 1); }}>
                Send another enquiry <ArrowRight />
              </button>
            </div>
          ) : (
            <EnquiryForm
              key={`${initialService}-${formKey}-${initialMessage.slice(0, 24)}`}
              initialService={initialService}
              initialMessage={initialMessage}
              variant="drawer"
              onSuccess={id => { setReference(id); setSuccess(true); }}
              submitLabel="Submit enquiry"
              submittingLabel="Sending enquiry..."
              submitIcon={<ArrowRight />}
            />
          )}
        </div>
      </aside>
    </div>
  );
}
