export type AuthPersona = "client" | "vendor";

export function parseAuthPersona(value: string | string[] | undefined): AuthPersona {
  return value === "vendor" ? "vendor" : "client";
}
