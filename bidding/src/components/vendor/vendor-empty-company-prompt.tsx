/** Shown inside {@link VendorPageShell} when no carrier company is selected. */
export function VendorEmptyCompanyPrompt({ context }: { context: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-600">
      Select a carrier company to {context}.
    </p>
  );
}