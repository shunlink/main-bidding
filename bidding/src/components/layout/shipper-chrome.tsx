"use client";

import { createContext, useContext, type ReactNode } from "react";

type ShipperChromeValue = {
  user: { name?: string | null; email?: string | null };
  actions?: ReactNode;
  portal?: "client" | "vendor";
};

const ShipperChromeContext = createContext<ShipperChromeValue>({ user: {}, portal: "client" });

export function ShipperChromeProvider({
  user,
  actions,
  portal = "client",
  children,
}: ShipperChromeValue & { children: ReactNode }) {
  return (
    <ShipperChromeContext.Provider value={{ user, actions, portal }}>{children}</ShipperChromeContext.Provider>
  );
}

export function useShipperChrome() {
  return useContext(ShipperChromeContext);
}
