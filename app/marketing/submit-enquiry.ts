export type LeadPayload = {
  kind: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  role: string;
  origin?: string;
  destination?: string;
  vehicleType?: string;
  message: string;
  website?: string;
};

export function normalizeIndianPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export async function submitLead(payload: LeadPayload): Promise<{ reference: string }> {
  const phone = normalizeIndianPhone(payload.phone);
  if (!/^\d{10}$/.test(phone)) {
    throw new Error("Enter a valid 10-digit mobile number");
  }

  const response = await fetch("/api/leads", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, phone }),
  });

  let result: { error?: string; ok?: boolean; result?: { id?: string; accepted?: boolean } };
  try {
    result = await response.json();
  } catch {
    throw new Error("Unexpected server response. Please try again.");
  }

  if (!response.ok || !result.ok || !result.result?.accepted) {
    throw new Error(result.error || "Your request could not be saved. Please try again.");
  }

  return { reference: result.result.id || "Received" };
}
