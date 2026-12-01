export type NavLink = { label: string; href: string };

export type NavSection = {
  label: string;
  href?: string;
  description?: string;
  items: NavLink[];
};

export const contactInfo = {
  email: "founder@shunlink.in",
  enquireHref: "/enquire",
  signInHref: "/programmes/customer",
};

export const homeNavItems: NavLink[] = [
  { label: "About Us", href: "/company/about" },
  // { label: "Founding team", href: "/company/founding-team" },
  { label: "Investor Message", href: "/company/investor-message" },
  { label: "Scribe / Insights", href: "/" },
  { label: "Government Initiatives", href:"/"}
];

export const productNavItems: NavLink[] = [
  { label: "Full Truck Load", href: "/products/full-truckload" },
  { label: "Part Truck Load", href: "/products/part-truckload" },
  { label: "Courier Express Parcel", href: "/products/courier" },
  { label: "Freight Forwarding", href: "/products/freight-forwarding" },
  { label: "Warehousing", href: "/products/warehousing" },
];

export const serviceNavSections: NavSection[] = [
  {
    label: "SALT",
    href: "/solutions/salt",
    items: [
      { label: "TMS", href: "/solutions/tms" },
      { label: "WMS", href: "/solutions/wms" },
      { label: "GPS", href: "/solutions/gps" },
      { label: "VU360", href: "/solutions/tracking" },
      { label: "Fulfilment", href: "/solutions/fulfilment" },
      { label: "Check out", href: "/solutions/invoicing" },
      { label : "Invoice Module", href: "/solutions/invoicing" }
    ],
  },
  {
    label: "Value Added Services",
    href: "/solutions/vas",
    items: [
      { label: "FASTag", href: "/solutions/vas#enquire" },
      { label: "Micro Lending", href: "/solutions/vas#enquire" },
      { label: "Own a truck", href: "/solutions/vas#enquire" },
      { label: "Insurance", href: "/solutions/vas#enquire" },
      { label: "Challan Settlement", href: "/solutions/vas#enquire" },
    ],
  },
  {
    label: "Digital Courier",
    href: "/solutions/digital-courier",
    items: [
      { label: "Shun Lite", href: "/products/courier" },
      { label: "ShunX", href: "/products/express-parcel" },
    ],
  },
  {
    label: "ShunAssist",
    href: "/solutions/shunassist",
    items: [
      { label: "Fuel pump", href: "/solutions/shunassist" },
      { label: "Restaurant & dhaba", href: "/solutions/shunassist" },
      { label: "Charging station", href: "/solutions/shunassist" },
      { label: "Park yourself", href: "/solutions/shunassist" },
    ],
  },
];

export const partnerNavItems: NavLink[] = [
  { label: "Customer · Get started", href: "/programmes/customer" },
  // { label: "Customer · Sign in", href: "/team" },
  { label: "Bidding portal", href: "/bidding" },
  { label: "Transporters", href: "/programmes/transporter" },
  { label: "Saarthi (for Driver's & Pilots)", href: "/programmes/pilot" },
  { label: "Careers", href:"/careers"}
];

export const communityNavItems: NavLink[] = [
  { label: "Sponsorship", href: "/company/sponsorship" },
  { label: "Media Corner", href: "/company/media" },
  { label: "Logistics Trivia", href: "/company/logistics-trivia" },
  { label: "Green Pencil Foundation", href: "/company/green-pencil-foundation" },
];

export const footerProductLinks: NavLink[] = [
  { label: "Full Truck Load", href: "/products/full-truckload" },
  { label: "Part Truck Load", href: "/products/part-truckload" },
  { label: "Courier Express", href: "/products/courier" },
  { label: "Freight Forwarding", href: "/products/freight-forwarding" },
  { label: "Warehousing", href: "/products/warehousing" },
];

export type FooterLinkGroup = { title: string; href?: string; };

export const footerPlatformGroups: FooterLinkGroup[] = [
  {
    title: "SALT",
    href: "/solutions/salt",
  },
  {
    title: "Digital Courier",
    href: "/solutions/digital-courier",
  },
  {
    title: "VAS",
    href: "/solutions/vas",
  },
  {
    title: "ShunAssist",
    href: "/solutions/shunassist",
  },
];

export const footerPartnerLinks: NavLink[] = [
  { label: "Customers", href: "/programmes/customer" },
  { label: "Transporters", href: "/programmes/transporter" },
  { label: "Saarthi (For Drivers)", href: "/programmes/pilot" },
];

export const footerCompanyLinks: NavLink[] = [
  { label: "About Us", href: "/company/about" },
  { label: "Careers", href: "/careers" },
  { label: "News & Updates", href: "/company/media" },
  { label: "Contact Us", href: "/enquire" },
];

export const footerSocialLinks = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/shunlink" },
  { label: "X", href: "https://x.com/shunlink" },
  { label: "YouTube", href: "https://www.youtube.com/@shunlink" },
  { label: "Instagram", href: "https://www.instagram.com/shunlink" },
] as const;

export const companyFooterLinks: NavLink[] = [
  { label: "About us", href: "/company/about" },
  { label: "Our vision", href: "/company/vision" },
  { label: "Investor message", href: "/company/investor-message" },
  { label: "Scribe / insights", href: "/company/scribe" },
  { label: "Privacy", href: "/privacy" },
];

export type NavMegaMenu = {
  label: string;
  panelId: string;
  introTitle: string;
  introNote: string;
  kind: "links" | "sections";
  /** When set, the nav label links here; the chevron still opens the mega menu. */
  triggerHref?: string;
  items?: NavLink[];
  sections?: NavSection[];
};

export const primaryNavMenus: NavMegaMenu[] = [
  {
    label: "Home",
    panelId: "nav-home",
    introTitle: "Every connection matters.",
    introNote: "Freight. Technology. People.",
    kind: "links",
    triggerHref: "/",
    items: homeNavItems,
  },
  {
    label: "Products",
    panelId: "nav-products",
    introTitle: "Movement for every load.",
    introNote: "Freight products built around your lane.",
    kind: "links",
    items: productNavItems,
  },
  {
    label: "Services",
    panelId: "nav-services",
    introTitle: "Technology that moves with you.",
    introNote: "SALT, digital tools, VAS and find my.",
    kind: "sections",
    sections: serviceNavSections,
  },
  {
    label: "Partner Us",
    panelId: "nav-partner",
    introTitle: "Grow with the network.",
    introNote: "Customers, transporters, fleets and Saarthi.",
    kind: "links",
    items: partnerNavItems,
  },
  {
    label: "Community",
    panelId: "nav-community",
    introTitle: "Beyond the movement.",
    introNote: "Stories, media and initiatives.",
    kind: "links",
    items: communityNavItems,
  },
];
