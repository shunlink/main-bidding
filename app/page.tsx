import PublicSite from "./public-site";
import { PublicGoogleTag } from "./marketing/google-tag";
import type { Metadata } from "next";
import { publicMetadata, PublicStructuredData } from "./marketing/seo";

export const metadata: Metadata = publicMetadata();

export default function Home() {
  return <><PublicGoogleTag pathname="/" /><PublicStructuredData /><PublicSite /></>;
}
