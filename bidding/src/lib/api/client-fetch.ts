type ApiErrorShape = { error?: { message?: string; code?: string } };

export async function parseJsonBody<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export function messageFromApiBody(
  body: unknown,
  fallback: string,
  httpStatus?: number,
): string {
  if (body && typeof body === "object" && "error" in body) {
    const err = (body as ApiErrorShape).error;
    if (err?.message?.trim()) return err.message.trim();
  }
  if (httpStatus && httpStatus >= 500) {
    return "Something went wrong on our side. Please try again.";
  }
  return fallback;
}