export type MarketingPage = {
  slug: string;
  group: 'company' | 'products' | 'solutions' | 'programmes' | 'careers' | 'insights' | 'legal';
  label: string;
  eyebrow: string;
  title: string;
  intro: string;
  seo?: { title: string; description: string };
  relatedSlugs?: string[];
  status?: string;
  sections: { title: string; body: string }[];
  bullets?: string[];
  faq?: { question: string; answer: string }[];
  cta: string;
  enquiry: string;
};

export const marketingPages: MarketingPage[] = [
  {
    slug: 'company/about', group: 'company', label: 'About Us', eyebrow: 'About ShunLink',
    title: 'Building the infrastructure behind a more connected logistics ecosystem',
    intro: 'ShunLink is India’s first AI-powered 4PL marketplace, connecting businesses, fleet operators and drivers through intelligent technology, data and connected operations.',
    seo: {
      title: 'About Us | ShunLink',
      description: 'ShunLink is India’s first AI-powered 4PL marketplace, connecting businesses, fleet operators and drivers through intelligent technology, data and connected operations.',
    },
    sections: [
      { title: 'India’s First AI-Powered 4PL Marketplace', body: 'We are India’s first AI-powered 4PL marketplace that will enable businesses, fleet operators and pilots to co-create value for each other using the most intelligent engines and tools to run trade and commerce uninterrupted.' },
      { title: 'Built For Grassroots Adoption', body: 'With an awareness of the business drivers, the technology has been developed in such a way that adoption from the rarest set of the population will create a disruption in the truck operations and operator space. We intend to create a socially responsible pool of stakeholders out of the vast network of fleet and its people to grow with and around technology, keeping our customers’ interest intact.' },
      { title: 'The Road Ahead', body: 'The projected growth of trucking is going to be 4× of the current size and that will require a genuine technological effort and adoption of the same at grassroot level, and that is where we believe we could make a lot of difference. Shun Link is ready to partner, participate and re-program the supply chain for future needs.' },
    ],
    bullets: ['All stakeholders on one unified platform', 'AI-powered 4PL marketplace for India', 'Grassroots adoption across trucking operations', 'Partnering to reshape the supply chain'],
    faq: [
      { question: 'Who Is Shun Link For?', answer: 'We bring together enterprises, fleet owners, transport partners and pilots. Share your requirements or the capacity you offer to explore how we can work together.' },
      { question: 'Are All Marketplace Capabilities Available Today?', answer: 'Our platform and AI-driven capabilities are being developed in phases around real operating needs. Our team confirms the availability and scope of each service before engagement.' },
    ],
    cta: 'Build The Next Connection', enquiry: 'General enquiry',
  },
  {
    slug: 'company/vision', group: 'company', label: 'Our vision', eyebrow: 'The road ahead',
    title: 'Make logistics easier to understand. And better to work in.',
    intro: 'Our vision is a people-first logistics network where businesses can plan with greater clarity and the people delivering each movement have a stronger foundation to succeed.',
    sections: [
      { title: 'Connected decisions', body: 'We aim to bring shipment requirements, transport capacity, documentation and financial follow-through into a more coherent operating journey.' },
      { title: 'Practical technology', body: 'Technology should reduce unnecessary calls, repeated data entry and unclear handovers. Our product direction starts with the work that customers and operating teams actually need to complete.' },
      { title: 'Responsible expansion', body: 'We intend to build capabilities in stages, learn from operating experience and expand with appropriate partners. Expansion follows operational readiness and partner availability.' },
    ],
    bullets: ['Clarity across the shipment lifecycle', 'Better participation for transport partners and drivers', 'Phased growth grounded in operational learning'],
    faq: [{ question: 'Are these capabilities already available?', answer: 'The vision describes our direction. Individual product and solution pages identify areas for service enquiry or development; availability is confirmed during scoping.' }],
    cta: 'Explore a partnership', enquiry: 'General enquiry',
  },
  {
    slug: 'company/founding-team', group: 'company', label: 'Founding team', eyebrow: 'People behind SHUN LINK',
    title: 'Commercial experience. Financial discipline. Ground-level understanding.',
    intro: 'SHUN LINK’s founding team combines logistics operations, commercial leadership and finance. Their professional backgrounds inform the business we are building together.',
    sections: [
      { title: 'Hritesh Pathak · Founder', body: 'Hritesh brings experience in logistics commercial and P&L responsibilities, including roles at DTDC and Xpressbees. His perspective connects customer requirements with the commercial realities of execution.' },
      { title: 'Gaurav K Mishra, FRM · Co-founder', body: 'Gaurav brings a finance and valuation background, including experience at EY. His focus contributes financial discipline to business planning and growth decisions.' },
      { title: 'Sunil Kumar · Co-founder', body: 'Sunil brings more than 15 years of logistics experience across vendor management, supply and brokerage, with a background spanning Xpressbees, Delhivery, BlackBuck and GoGoX.' },
    ],
    bullets: ['Logistics commercial and P&L experience', 'Finance and valuation perspective', 'Transport supply and partner-network understanding'],
    faq: [{ question: 'Do the organisations mentioned endorse SHUN LINK?', answer: 'These names describe the founders’ professional backgrounds. They do not imply a current partnership, investment or endorsement.' }],
    cta: 'Connect with the team', enquiry: 'General enquiry',
  },
  {
    slug: 'company/sponsorship', group: 'company', label: 'Sponsorship', eyebrow: 'Community · Sponsorships',
    title: 'Backing ideas that create opportunity.',
    intro: 'ShunLink brings organizations, communities and industry stakeholders together to support learning, capability building and sustainable growth across the logistics ecosystem.',
    seo: {
      title: 'Sponsorship | ShunLink',
      description: 'Partner with ShunLink to support co-learning, skill development, entrepreneurship and community growth across the logistics ecosystem.',
    },
    sections: [
      { title: 'The purpose', body: 'When we come together, we create more — connecting partners with programs that strengthen learning, capability building and the logistics ecosystem.' },
      { title: 'What sponsorship can enable', body: 'From co-learning and skill development to entrepreneurship and community growth, sponsorship can support initiatives that create lasting opportunity.' },
      { title: 'Who can partner', body: 'Corporates, CSR partners, foundations, educational institutions, industry bodies and development organizations are welcome to collaborate with us.' },
    ],
    bullets: ['Co-learning and industry awareness', 'Skill development and certifications', 'Entrepreneurship support', 'Community growth programs'],
    faq: [{ question: 'How do I become a sponsor?', answer: 'Write to info@shunlink.in with your organization details and the initiatives you would like to explore. Our team will follow up to discuss fit and next steps.' }],
    cta: 'Become a sponsor', enquiry: 'Sponsorship enquiry',
  },
  {
    slug: 'company/investor-message', group: 'company', label: 'Investor message', eyebrow: 'Our investment perspective',
    title: 'Building a logistics business with connected ambition and practical steps.',
    intro: 'SHUN LINK’s strategic direction brings together a people-first marketplace and a longer-term 4PL coordination model. Our focus is on developing a useful operating foundation before broadening the ecosystem.',
    sections: [
      { title: 'The opportunity we see', body: 'Transport buyers and capacity partners often navigate fragmented conversations, records and handovers. We see an opportunity to connect these workflows and make responsibility clearer across the movement.' },
      { title: 'How we intend to grow', body: 'Our approach is phased: establish the transport operating model, improve its supporting technology and assess adjacent services through customer needs and partner capability.' },
      { title: 'A direct conversation', body: 'Prospective investors can request a discussion of the business model, development priorities and supporting information. Plans and projections are forward-looking, not evidence of achieved performance or assured returns.' },
    ],
    bullets: ['A transporter-led operating foundation', 'A people-first marketplace direction', 'Phased evaluation of 4PL and adjacent capabilities'],
    faq: [{ question: 'Are financial projections published on this page?', answer: 'No. This page explains the strategic direction. Any financial information should be discussed with the team in its appropriate context and with its assumptions.' }],
    cta: 'Discuss the business', enquiry: 'Investor enquiry',
  },
  {
    slug: 'company/green-pencil-foundation', group: 'company', label: 'Green Pencil Foundation', eyebrow: 'Community · Green Pencil Foundation',
    title: 'Empowering Minds. Sustaining Earth.',
    intro: 'Building healthier communities, stronger livelihoods and a more inclusive future for the people who power our economy.',
    seo: {
      title: 'Green Pencil Foundation | ShunLink',
      description: 'Green Pencil Foundation supports education, livelihoods, inclusion and sustainability for drivers, families and communities connected to logistics.',
    },
    sections: [
      { title: 'Our purpose', body: 'Behind every journey is a person — we work with drivers, pilots and underserved communities across the logistics ecosystem.' },
      { title: 'What we want to change', body: 'From education and skills to healthcare, financial literacy and environmental resilience — turning opportunity into lasting impact.' },
      { title: 'Collective action', body: 'We partner with corporates, governments, institutions, community leaders and citizens to deliver meaningful programmes.' },
    ],
    bullets: ['Education and skills', 'Livelihoods and inclusion', 'Healthcare and financial literacy', 'Environmental sustainability'],
    faq: [{ question: 'How can we partner with Green Pencil Foundation?', answer: 'Use the partner enquiry on this page or contact info@shunlink.in to discuss CSR, programme and community partnerships.' }],
    cta: 'Partner with Green Pencil', enquiry: 'Partnership enquiry',
  },
  {
    slug: 'company/logistics-trivia', group: 'company', label: 'Logistics trivia', eyebrow: 'Community · Logistics trivia',
    title: 'Making logistics easier to understand.',
    intro: 'Practical knowledge on India\'s evolving logistics and supply chain ecosystem — from policy and infrastructure to technology and multimodal connectivity.',
    seo: {
      title: 'Logistics Trivia | ShunLink',
      description: 'Explore practical logistics trivia on policy, infrastructure, multimodal connectivity, digital transformation and industry best practices.',
    },
    sections: [
      { title: 'What we cover', body: 'Key topics across policy, infrastructure, multimodal logistics, digital transformation and industry best practices.' },
      { title: 'Latest articles', body: 'Short, practical articles that simplify complex logistics topics for businesses, operators and professionals.' },
      { title: 'Who it\'s for', body: 'Built for businesses, fleet operators, drivers, professionals and supply chain teams across the logistics ecosystem.' },
    ],
    bullets: ['Policy and government initiatives', 'Infrastructure and MMLPs', 'Multimodal connectivity', 'Digital logistics insights'],
    faq: [{ question: 'Will interactive trivia be available?', answer: 'The listing is designed to support future interactive questions from our CMS. Today you can explore article cards; interactive formats will appear as they are published.' }],
    cta: 'Explore articles', enquiry: 'General enquiry',
  },
  {
    slug: 'company/scribe', group: 'company', label: 'Scribe / Insights', eyebrow: 'Notes from the movement',
    title: 'A clearer view of the work behind every shipment.',
    intro: 'Scribe is SHUN LINK’s home for original perspectives on freight preparation, transport partnerships and the people who keep operations moving.',
    sections: [
      { title: 'Useful before dispatch', body: 'Our freight-ready guide explains the shipment details and decisions worth settling before requesting a vehicle. Good preparation gives everyone a clearer starting point.' },
      { title: 'People before process diagrams', body: 'Our pilot-first perspective explores why driver onboarding, practical learning and clear handovers matter—and how that thinking informs a programme still in development.' },
    ],
    bullets: ['Practical preparation guides', 'Perspectives from the transport workflow', 'Original updates as our programmes develop'],
    faq: [{ question: 'Can I suggest a topic?', answer: 'Yes. Share an operational question or a topic you would like us to explore. Please remove customer-confidential or personal information from your suggestion.' }],
    cta: 'Suggest a topic', enquiry: 'General enquiry',
  },
  {
    slug: 'company/media', group: 'company', label: 'Media corner', eyebrow: 'Community · Media corner',
    title: 'Stories shaping the future of logistics.',
    intro: 'ShunLink is committed to driving meaningful conversations around logistics, technology, entrepreneurship, driver empowerment and inclusive economic growth.',
    seo: {
      title: 'Media Corner | ShunLink',
      description: 'Media stories, industry conversations and enquiries about ShunLink — logistics, technology, entrepreneurship and inclusive growth.',
    },
    sections: [
      { title: 'Company enquiries', body: 'Journalists and event organisers can contact us with the subject, format and deadline of their request. We will identify the appropriate person to discuss it.' },
      { title: 'Company and brand information', body: 'Contact our team for current company details, founder profiles and approved brand materials. We can help with background information, fact-checking and requests for attributed commentary.' },
    ],
    bullets: ['Interview and speaking requests', 'Company background and fact-checking', 'Approved identity and brand-material requests'],
    faq: [{ question: 'Where can I find confirmed press coverage?', answer: 'Only verified coverage will be added here. Contact the team if you need to check a statement or publication concerning SHUN LINK.' }],
    cta: 'Contact the media team', enquiry: 'Media enquiry',
  },
  {
    slug: 'products/full-truckload', group: 'products', label: 'Full truckload', eyebrow: 'Products · Full truckload (FTL)',
    title: "The right truck. The right load. The right connection.",
    seo: {"title":"Full Truckload (FTL) | ShunLink","description":"Dedicated full truckload capacity on ShunLink's AI-enabled marketplace — verified fleet operators, real-time tracking and pan-India FTL movement."},
    relatedSlugs: ["products/part-truckload","insights/freight-ready","programmes/customer"],
    intro: 'Discuss dedicated truck capacity for your shipment, with requirements coordinated around the route, cargo, vehicle specification and reporting window.',
    sections: [
      { title: 'Start with the operating requirement', body: 'Share loading and unloading locations, cargo description, weight, dimensions and handling needs. Our team uses these details to discuss suitable vehicle capacity and placement requirements.' },
      { title: 'Agree the commercial scope', body: 'Freight, reporting expectations, loading arrangements and any waiting or additional charges should be clear before confirmation. Final availability and terms depend on the movement.' },
      { title: 'Plan the handovers', body: 'Identify the contacts at both ends, required shipment documents and delivery evidence. Tracking and communication arrangements are agreed for the specific service.' },
    ],
    bullets: ['Dedicated-capacity enquiries for a defined shipment', 'Vehicle requirements matched to cargo information', 'Placement, documentation and delivery expectations discussed upfront'],
    faq: [
      { question: 'Can you give an instant guaranteed freight rate?', answer: 'A quote requires the route, cargo, vehicle and timing details. The team confirms availability and commercial terms; an enquiry is not a confirmed booking.' },
      { question: 'What should I include in my request?', answer: 'Include origin, destination, shipment date, cargo and weight, preferred vehicle type and a contact number. Mention unusual dimensions or handling conditions.' },
    ],
    cta: 'Request truck capacity', enquiry: 'Full truckload',
  },
  {
    slug: 'products/part-truckload', group: 'products', label: 'Part truckload', eyebrow: 'Products · Part truckload (PTL)',
    title: "The space you need. The network you can trust.",
    seo: {"title":"Part Truckload (PTL) | ShunLink","description":"ShunLink PTL connects businesses to shared freight capacity through intelligent consolidation — move smaller consignments efficiently across India."},
    relatedSlugs: ["products/full-truckload","insights/freight-ready","products/warehousing"],
    intro: 'Tell us about your smaller freight requirement. We will assess part-truckload options against the route, cargo characteristics and available partner services.',
    status: 'Route and partner availability to be confirmed',
    sections: [
      { title: 'Understand the shipment profile', body: 'Package count, dimensions, actual weight and cargo type help establish whether a shared-capacity service is suitable. Packaging and handling requirements are particularly important when goods pass through more than one handover.' },
      { title: 'Confirm the service boundaries', body: 'Pickup, hub handling, delivery arrangements, transit estimates and charges depend on the selected route and partner. These details are confirmed before you decide to proceed.' },
    ],
    bullets: ['Package-level information for a more useful assessment', 'Route-specific pickup and delivery discussion', 'Commercial scope confirmed before booking'],
    faq: [{ question: 'Is part truckload available on every route?', answer: 'No universal coverage is promised. The team checks route availability, partner capability and cargo suitability before offering a service.' }],
    cta: 'Discuss a part-load shipment', enquiry: 'Part truckload',
  },
  {
    slug: 'products/courier', group: 'products', label: 'Courier', eyebrow: 'Products · Courier express parcel (CEP)',
    title: "Every parcel. Right on time.",
    seo: {"title":"Courier Express Parcel (CEP) | ShunLink","description":"ShunLink CEP connects you to trusted express delivery networks with speed, visibility and reliable support from pickup to delivery across India."},
    intro: 'Enquire about document and small-package delivery requirements. Courier options are assessed by destination, shipment type and available delivery partners.',
    status: 'Serviceability and partner scope to be confirmed',
    sections: [
      { title: 'Choose with the package in mind', body: 'Share pickup and delivery pincodes, package dimensions, weight and a description of the contents. Fragile, restricted or special-handling items require a separate suitability check.' },
      { title: 'Know what is included', body: 'Collection, delivery attempts, transit estimates, returns and any value-related conditions depend on the confirmed service. Ask the team to clarify these before handing over the package.' },
    ],
    bullets: ['Document and small-package service enquiries', 'Pincode and contents checks before confirmation', 'Clear discussion of pickup, delivery and return conditions'],
    faq: [{ question: 'Can I book a courier immediately on this website?', answer: 'The website accepts enquiries. A team member must confirm serviceability, partner availability, charges and the agreed service scope before booking.' }],
    cta: 'Enquire about a courier', enquiry: 'Courier',
  },
  {
    slug: 'products/freight-forwarding', group: 'products', label: 'Freight forwarding', eyebrow: 'Products · Freight forwarding',
    title: 'Moving cargo. Managing complexity.',
    seo: {
      title: 'Freight Forwarding | ShunLink',
      description:
        'ShunLink freight forwarding connects businesses with trusted logistics partners for domestic and international cargo — compliant, coordinated and cost-effective.',
    },
    relatedSlugs: ['products/full-truckload', 'products/warehousing', 'programmes/customer'],
    intro:
      'Discuss domestic and international freight requirements with coordination across documentation, customs, planning and multimodal execution.',
    sections: [
      {
        title: 'Start with shipment scope',
        body: 'Share origin, destination, cargo details, incoterms and timing so the team can assess routing, partner availability and documentation needs.',
      },
      {
        title: 'Confirm commercial and compliance boundaries',
        body: 'Freight, customs support, insurance and handover responsibilities are clarified before you proceed — scope depends on lane and partner capability.',
      },
    ],
    bullets: [
      'Ocean, air and multimodal forwarding enquiries',
      'Customs and documentation coordination',
      'End-to-end shipment visibility discussions',
    ],
    faq: [
      {
        question: 'Is every lane and mode available immediately?',
        answer:
          'Forwarding options depend on route, cargo type and partner network. The team confirms availability and commercial terms for your specific movement.',
      },
    ],
    cta: 'Talk to ShunLink', enquiry: 'Freight forwarding',
  },
  {
    slug: 'products/express-parcel', group: 'products', label: 'Express parcel', eyebrow: 'Transport products / Express',
    title: "Express parcel enquiries for time-sensitive deliveries.",
    seo: {"title":"Express Parcel Delivery Enquiries","description":"Discuss time-sensitive parcel delivery with SHUN LINK. Share your route and deadline to check available services, pickup cut-offs and confirmed transit terms."},
    intro: 'Discuss time-sensitive parcel movements with a clear required delivery date. We assess available express options rather than assuming every destination has the same service.',
    status: 'Transit commitment subject to confirmed service',
    sections: [
      { title: 'Work backwards from the deadline', body: 'Tell us when the goods will be ready and when they are needed. Pickup cut-offs, route schedules and the delivery location influence whether a proposed option is suitable.' },
      { title: 'Keep the promise precise', body: 'The applicable transit estimate or commitment, tracking arrangement and exception process must be confirmed for the chosen partner and route. An express enquiry alone does not guarantee a delivery date.' },
    ],
    bullets: ['Required-by dates captured at enquiry', 'Parcel size and handling needs considered', 'Confirmed timelines instead of blanket speed promises'],
    faq: [{ question: 'Do you guarantee next-day delivery?', answer: 'Not as a general promise. Any time commitment depends on serviceability, readiness, cut-offs and the specific terms confirmed for your shipment.' }],
    cta: 'Discuss a time-sensitive shipment', enquiry: 'Express parcel',
  },
  {
    slug: 'products/warehousing', group: 'products', label: 'Warehousing', eyebrow: 'Products · Warehousing',
    title: 'More than storage. Built for what comes next.',
    seo: {
      title: 'Warehousing | ShunLink',
      description:
        'ShunLink warehousing connects storage, inventory management and dispatch — safe, visible and ready when your business needs to move.',
    },
    relatedSlugs: ['products/full-truckload', 'products/freight-forwarding', 'programmes/customer'],
    intro: 'Share your storage and distribution needs so we can explore an appropriate warehousing scope, location and partner arrangement.',
    status: 'Location and partner capability assessment',
    sections: [
      { title: 'Define the inventory requirement', body: 'SKU count, stock volume, storage duration, inbound frequency and handling conditions provide a practical starting point. Special temperature, safety or commodity requirements need explicit assessment.' },
      { title: 'Connect storage to dispatch', body: 'A useful warehouse discussion includes receiving, stock records, picking, packing and outbound movement—not simply floor area. We clarify which activities belong in the proposed scope.' },
      { title: 'Confirm the location and responsibility', body: 'Facility availability, partner responsibilities, commercial terms and reporting arrangements are established before engagement. We scope a partner-led solution around your location and inventory requirements.' },
    ],
    bullets: ['Location and storage-profile discovery', 'Inbound and outbound operating requirements', 'Defined facility, partner and reporting scope'],
    faq: [{ question: 'Can you confirm space from this enquiry?', answer: 'Not immediately. Space, facility suitability and partner availability must be checked against your requirements before a proposal is confirmed.' }],
    cta: 'Discuss storage requirements', enquiry: 'Warehousing',
  },
  {
    slug: 'solutions/salt',
    group: 'solutions',
    label: 'SALT',
    eyebrow: 'Services · SALT',
    title: 'SALT Software that connects logistics.',
    seo: {
      title: 'SALT | ShunLink',
      description:
        'SALT is ShunLink’s connected logistics platform — TMS, WMS, GPS, VU360, fulfillment, integrations and analytics on one stack.',
    },
    relatedSlugs: ['solutions/tms', 'solutions/wms', 'solutions/gps', 'products/warehousing'],
    intro:
      'Explore ShunLink SALT — software that connects transport, warehouse, visibility and fulfillment operations.',
    sections: [
      {
        title: 'Platform walkthrough',
        body: 'Discuss your operating model and which SALT modules fit your transport, warehouse and visibility requirements.',
      },
      {
        title: 'Integration scope',
        body: 'ERP, accounting, e-commerce and third-party tools can be connected where APIs and partner agreements allow.',
      },
    ],
    bullets: [
      'TMS, WMS, GPS and VU360 on one platform',
      'Fulfillment and analytics capabilities',
      'Integration services for your existing stack',
    ],
    cta: 'Talk to ShunLink',
    enquiry: 'SALT',
  },
  {
    slug: 'solutions/tms', group: 'solutions', label: 'TMS solution', eyebrow: 'Technology / Transport management',
    title: "Transport management system for transporter workflows.",
    seo: {"title":"Transport Management System (TMS) Walkthrough","description":"Explore SHUN LINK TMS workflows for client indents, vehicle placement, trip records, documentation and settlement. Request a walkthrough to assess your needs."},
    intro: 'Explore SHUN LINK’s transport-management approach to client indents, market-vehicle placement, trip records, documentation and financial follow-through.',
    status: 'Walkthrough and scope discussion',
    sections: [
      { title: 'From demand to placement', body: 'A transporter’s workflow connects client requirements to vehicles sourced through owners, brokers and other capacity partners. A walkthrough can focus on the handovers and records that matter to your operation.' },
      { title: 'From trip to closure', body: 'Shipment milestones, delivery evidence, customer billing and supplier settlement need a connected context. Discuss your required workflow and the features available in the current build.' },
      { title: 'Fit before rollout', body: 'Branch structures, user permissions, approval rules, data imports and external integrations are assessed against your actual requirements. We confirm the available features and any integration development before agreeing a rollout.' },
    ],
    bullets: ['Transporter-specific workflow discovery', 'A walkthrough shaped around your operating needs', 'Implementation and integration scope agreed separately'],
    faq: [{ question: 'Can I access internal operations from the public site?', answer: 'Employee and operations access is separate from the public website and requires authorised credentials. Contact the team for an appropriate product walkthrough.' }],
    cta: 'Request a TMS walkthrough', enquiry: 'TMS',
  },
  {
    slug: 'solutions/wms', group: 'solutions', label: 'WMS solution', eyebrow: 'Technology / Warehouse management',
    title: 'Shape a warehouse system around the work on the floor.',
    intro: 'Our WMS direction is in discovery. We are exploring the receiving, inventory and dispatch workflows needed to support a connected logistics operation.',
    status: 'Discovery and product roadmap',
    sections: [
      { title: 'Map the inventory journey', body: 'Receiving checks, bin locations, stock movements and order preparation are useful starting points for defining requirements. The right workflow depends on the inventory and service model.' },
      { title: 'Define the connection points', body: 'Discuss barcode needs, customer systems, inventory reporting and transport handovers before specifying integrations. The WMS offering is in discovery, with implementation scope and connection requirements to be established together.' },
    ],
    bullets: ['Receiving and stock-control requirements', 'Picking, packing and dispatch workflow discovery', 'Integration priorities for a scoped roadmap'],
    faq: [{ question: 'Is the SHUN LINK WMS available for immediate deployment?', answer: 'No production-ready WMS rollout is promised here. This is a discovery and roadmap offering; availability and implementation scope require a separate discussion.' }],
    cta: 'Share your WMS requirements', enquiry: 'WMS',
  },
  {
    slug: 'solutions/tracking', group: 'solutions', label: 'Tracking', eyebrow: 'Visibility / Shipment progress',
    title: 'Make the next shipment conversation better informed.',
    intro: 'Discuss the shipment milestones, location information and customer updates your operation needs. The available view depends on the tracking source and the service agreed for each movement.',
    sections: [
      { title: 'A location needs context', body: 'Reporting, loading, departure, arrival and delivery are different operational events. Decide which updates are important and who needs to act when a milestone changes.' },
      { title: 'Be clear about the source', body: 'Device data, partner feeds and manually reported updates have different coverage and freshness. Tracking availability and update frequency should be confirmed, not represented as universally continuous.' },
      { title: 'Share only what is appropriate', body: 'Customer-facing visibility should be limited to the relevant movement. Access, consent requirements and the treatment of driver information need to be part of the agreed setup.' },
    ],
    bullets: ['Shipment milestones with an operating purpose', 'Tracking-source and update-frequency assessment', 'Appropriate visibility for authorised recipients'],
    faq: [{ question: 'Is every shipment shown live on a map?', answer: 'No. Live location depends on an available and authorised tracking source. Confirm the specific tracking arrangement with the team for your shipment.' }],
    cta: 'Discuss shipment visibility', enquiry: 'Tracking',
  },
  {
    slug: 'solutions/gps', group: 'solutions', label: 'GPS', eyebrow: 'Visibility / Device connectivity',
    title: 'Connect vehicle data with a clearly defined use.',
    intro: 'GPS connectivity is part of our solution roadmap. Share your device or provider setup so we can assess integration requirements and the operational questions you want to answer.',
    status: 'Provider assessment and integration roadmap',
    sections: [
      { title: 'Begin with the existing setup', body: 'Provider access, supported data, device coverage and permission to use the information all matter. An assessment should establish these before suggesting a live feed.' },
      { title: 'Design useful exceptions', body: 'Location history, geofences and stoppage alerts may be relevant requirements. Their feasibility depends on data quality, the integration and the rules agreed for the operation.' },
    ],
    bullets: ['Existing device and provider discovery', 'Data access and permission assessment', 'Location and alert requirements for the roadmap'],
    faq: [{ question: 'Do you currently sell GPS devices or support every provider?', answer: 'No universal device supply or provider compatibility is claimed. Hardware arrangements and any proposed integration must be separately assessed and confirmed.' }],
    cta: 'Discuss GPS connectivity', enquiry: 'GPS',
  },
  {
    slug: 'solutions/invoicing', group: 'solutions', label: 'Invoicing', eyebrow: 'Operations / Financial handover',
    title: 'Give every freight charge a clearer trail.',
    intro: 'Explore how trip records, supporting documents and agreed commercial terms can support a more structured billing and settlement workflow.',
    sections: [
      { title: 'Build from the movement', body: 'Customer references, agreed freight, additional charges and delivery evidence provide the context needed to prepare and review a bill. Discuss which checks your team needs before billing.' },
      { title: 'Separate customer and supplier obligations', body: 'Customer billing and transport-partner settlement have different terms, supporting records and approval needs. A useful workflow keeps their relationship visible without treating them as the same transaction.' },
      { title: 'Scope compliance and integrations explicitly', body: 'Tax treatment, statutory e-invoice connectivity and accounting-system integrations require appropriate configuration and validation. We assess these requirements with your finance team and confirm the available implementation before rollout.' },
    ],
    bullets: ['Trip-linked billing requirements', 'Supporting records and review checkpoints', 'Accounting and statutory integration discovery'],
    faq: [{ question: 'Does a generated invoice automatically include a valid IRN?', answer: 'Do not assume so. Statutory e-invoicing depends on applicability, authorised connectivity and successful validation. Confirm the available implementation with the team and your finance adviser.' }],
    cta: 'Discuss billing workflows', enquiry: 'Invoicing',
  },
  {
    slug: 'solutions/vas', group: 'solutions', label: 'Value-added services', eyebrow: 'Services · Value added services',
    title: 'Value Added Services. Helping you keep moving.',
    seo: {
      title: 'Value Added Services | ShunLink',
      description:
        'FASTag, micro lending, truck ownership, insurance and challan settlement — value added services that help transporters keep moving.',
    },
    relatedSlugs: ['solutions/salt', 'programmes/transporter', 'programmes/pilot'],
    intro: 'Support beyond the core movement — tolls, financing, insurance and compliance services for your journey.',
    sections: [
      { title: 'Specify the task, not just the label', body: 'A packing or handling request should describe the goods, expected standard, location, volume and timing. Clear instructions help establish whether a partner can undertake the work.' },
      { title: 'Agree ownership and evidence', body: 'Responsibility, materials, charges and completion records should be agreed before the activity begins. Availability depends on the location and the capability of the proposed service partner.' },
    ],
    bullets: ['Handling and preparation requirement assessment', 'Location-specific partner and capability checks', 'Defined responsibilities and completion expectations'],
    faq: [{ question: 'Are these services automatically included in freight?', answer: 'No. Additional activities and charges must be separately specified and agreed as part of your service scope.' }],
    cta: 'Describe your additional requirements', enquiry: 'Value-added services',
  },
  {
    slug: 'solutions/digital-courier',
    group: 'solutions',
    label: 'Digital Courier',
    eyebrow: 'Services · Digital Courier',
    title: 'Ship Anything. Anywhere. Anytime. With Just One Tap.',
    seo: {
      title: 'Digital Courier | ShunLink',
      description:
        'ShunLink Digital Courier — ship parcels from your phone with air, surface and sea options, tracking and doorstep convenience.',
    },
    relatedSlugs: ['products/courier', 'products/express-parcel', 'solutions/salt'],
    intro: 'A smart digital shipping experience for individuals and businesses.',
    sections: [
      { title: 'Mobile-first shipping', body: 'Discuss how Digital Courier fits your parcel volumes, destinations and service expectations.' },
      { title: 'Mode and visibility', body: 'Air, surface and sea options depend on lane, partner capability and your timeline.' },
    ],
    bullets: ['One-tap shipment creation', 'Doorstep pickup and delivery', 'Tracking across the journey'],
    cta: 'Ship with ShunLink',
    enquiry: 'Digital Courier',
  },
  {
    slug: 'solutions/shunassist',
    group: 'solutions',
    label: 'ShunAssist',
    eyebrow: 'Services · ShunAssist',
    title: 'Your Smart Travel Companion on Every Journey.',
    seo: {
      title: 'ShunAssist | ShunLink',
      description:
        'ShunAssist helps you find food, fuel, parking, stays, vehicle assistance and essential services along every journey.',
    },
    relatedSlugs: ['solutions/vas', 'solutions/gps', 'solutions/digital-courier'],
    intro: 'Find essential services nearby and keep every journey moving.',
    sections: [
      { title: 'Find what you need', body: 'Locate dhabas, fuel, parking, charging, stays and assistance along your route.' },
      { title: 'Use it where you are', body: 'Open ShunAssist on mobile or web, choose a nearby place, and continue your journey.' },
    ],
    bullets: ['Nearby food, fuel and parking', 'Vehicle assistance and stay options', 'Mobile app and web platform'],
    cta: 'Explore ShunAssist',
    enquiry: 'ShunAssist',
  },
  {
    slug: 'solutions/fulfilment', group: 'solutions', label: 'Fulfilment', eyebrow: 'Connected logistics / Order execution',
    title: 'Plan the link from inventory to the customer’s door.',
    intro: 'Fulfilment is an area of service discovery for SHUN LINK. We are exploring requirements that connect stock, order preparation, dispatch and delivery partners.',
    status: 'Service discovery and partner roadmap',
    sections: [
      { title: 'Understand the order profile', body: 'Order volumes, SKU characteristics, sales channels, packaging standards and dispatch cut-offs shape the operating model. Share both the everyday requirement and the peaks you need to prepare for.' },
      { title: 'Scope the complete handover', body: 'Stock availability, picking, packing, shipping and returns each need a defined owner. Facility readiness, technology connections and delivery-partner availability are assessed before any commitment.' },
    ],
    bullets: ['Order and inventory-profile discovery', 'Pick-pack-dispatch workflow assessment', 'Facility and delivery-partner readiness checks'],
    faq: [{ question: 'Can I connect my store and start fulfilment today?', answer: 'An immediate self-service launch is not offered here. Integrations, location, partner capability and commercial scope must be assessed and agreed first.' }],
    cta: 'Explore a fulfilment requirement', enquiry: 'Fulfilment',
  },
  {
    slug: 'programmes/customer', group: 'programmes', label: 'Customer programme', eyebrow: 'Programmes / Customers',
    title: 'Build a transport relationship around your operating needs.',
    intro: 'Start with the routes, cargo and service expectations that matter to your business. Our customer programme is a structured conversation about an appropriate working arrangement.',
    sections: [
      { title: 'Map what you need to move', body: 'Share regular lanes, shipment frequency, cargo profile and vehicle needs. Seasonal changes and site-specific constraints are useful inputs when defining a service scope.' },
      { title: 'Agree how we will work together', body: 'Placement requests, reporting contacts, escalation paths, documents and commercial terms should be clear to both teams. Service commitments belong in the agreed arrangement, not in a general website promise.' },
    ],
    bullets: ['Route and shipment-profile discovery', 'A defined coordination and escalation approach', 'Commercial and documentation expectations agreed upfront'],
    faq: [{ question: 'Does submitting this form create a customer account or contract?', answer: 'No. It starts an enquiry. Account setup, verification and any service agreement follow a separate discussion.' }],
    cta: 'Explore the customer programme', enquiry: 'Customer programme',
  },
  {
    slug: 'programmes/transporter', group: 'programmes', label: 'Transporter programme', eyebrow: 'Programmes / Capacity partners',
    title: 'Bring your capacity. Start with a clear working relationship.',
    intro: 'Vehicle owners, transporters and brokers can express interest in working with SHUN LINK. Tell us about your capacity, preferred lanes and the role you play in the movement.',
    sections: [
      { title: 'Understand the capacity', body: 'Vehicle types, operating lanes, ownership or attachment arrangements and availability help us assess a potential fit. Registration does not promise a particular volume of work.' },
      { title: 'Verify before allocation', body: 'Identity, business details, vehicle documentation and agreed payment information may be needed during onboarding. Sensitive documents should only be shared through the process specified by the team.' },
      { title: 'Make commercial terms explicit', body: 'Reporting requirements, freight, advances, delivery evidence and settlement conditions are agreed for the applicable engagement. No instant-payment or guaranteed-earnings promise is implied.' },
    ],
    bullets: ['Owner, transporter and broker interest registration', 'Lane and vehicle-profile assessment', 'Documentation and commercial checks before engagement'],
    faq: [{ question: 'Will joining guarantee loads or income?', answer: 'No. Allocation depends on customer demand, route fit, availability, documentation and agreed commercial terms.' }],
    cta: 'Register your capacity interest', enquiry: 'Transporter programme',
  },
  {
    slug: 'programmes/pilot', group: 'programmes', label: 'Pilot programme', eyebrow: 'Programmes / The people behind the wheel',
    title: 'A better starting point for the people who move freight.',
    intro: 'We are developing a driver-focused pilot programme around onboarding, practical training, assessment and potential placement support. Register your interest as the programme takes shape.',
    status: 'Programme in development · Expressions of interest',
    sections: [
      { title: 'Onboarding with context', body: 'The proposed journey begins with understanding a participant’s driving background, documentation and learning needs. Eligibility and document checks will be defined before any intake is confirmed.' },
      { title: 'Learning grounded in the movement', body: 'Training topics under consideration include shipment handovers, documentation, communication and safe working practices. Curriculum, delivery partners and assessment arrangements are still being developed.' },
      { title: 'Assessment and future opportunities', body: 'Any future certificate will depend on a defined programme and its assessment requirements. No accredited qualification, placement, job or income is guaranteed. Opportunities, if available, will be subject to partner requirements and selection.' },
    ],
    bullets: ['Express interest in a developing driver programme', 'Help shape practical learning needs', 'Receive programme details if an intake becomes available'],
    faq: [
      { question: 'Is enrolment open for a confirmed course?', answer: 'This is an expression-of-interest stage, not confirmed enrolment. Dates, eligibility, delivery format, fees if any and assessment details will be communicated before participants choose to join.' },
      { question: 'Will I receive an accredited certificate or a guaranteed job?', answer: 'No such guarantee is offered. Accreditation is not claimed, and any future placement support would depend on available opportunities and selection requirements.' },
    ],
    cta: 'Express interest in the pilot programme', enquiry: 'Pilot programme',
  },
  {
    slug: 'careers', group: 'careers', label: 'Careers', eyebrow: 'Work with SHUN LINK',
    title: 'Bring your perspective to the road ahead.',
    intro: 'Interested in the work of building a logistics business? Share your background and the kind of contribution you would like to make at SHUN LINK.',
    status: 'General expressions of interest',
    sections: [
      { title: 'Different skills, a shared operating context', body: 'Transport coordination, commercial relationships, finance and technology all contribute to logistics execution. Tell us about your experience, the problems you enjoy solving and the contribution you want to make.' },
      { title: 'A conversation when there is a fit', body: 'This page collects general career interest; it is not a list of confirmed vacancies. The team may follow up when a relevant requirement is identified. Submitting an enquiry does not guarantee an interview or offer.' },
    ],
    bullets: ['Share your relevant experience and interests', 'Tell us your preferred function and location', 'Avoid sharing identity documents or financial details at enquiry'],
    faq: [{ question: 'Are the roles listed here current job openings?', answer: 'No specific vacancies are advertised on this page. It is a general expression-of-interest route; any confirmed role and its terms will be discussed separately.' }],
    cta: 'Introduce yourself', enquiry: 'Careers',
  },
  {
    slug: 'insights/freight-ready', group: 'insights', label: 'The freight-ready checklist', eyebrow: 'Scribe / A practical guide',
    relatedSlugs: ['products/full-truckload', 'products/part-truckload', 'programmes/customer'],
    title: 'Six things to settle before you ask for a truck.',
    intro: 'A precise freight request helps a transport team assess the job. Start with the information that affects vehicle suitability, placement and the handover at each end.',
    sections: [
      { title: '1–2 / Describe the load and the locations', body: 'Record the cargo, package count, weight and dimensions. Then identify the exact loading and unloading sites—not just city names. Mention access restrictions and any special handling conditions.' },
      { title: '3–4 / Agree timing and site contacts', body: 'Specify when the goods will be ready, the vehicle reporting window and the required delivery date. Name a reachable contact at each site and clarify who can confirm loading or unloading arrangements.' },
      { title: '5–6 / Clarify documents and commercial terms', body: 'Confirm the shipment documents required for the particular goods and movement with your operating team. Discuss freight inclusions, loading costs, waiting conditions and required delivery evidence before accepting an offer.' },
    ],
    bullets: ['Share unusual dimensions and handling needs early', 'Distinguish vehicle reporting time from goods-ready time', 'Keep an agreed written record of the confirmed scope'],
    faq: [{ question: 'Is this a complete compliance checklist?', answer: 'No. It is a preparation guide. Document and regulatory requirements depend on the goods and movement and should be confirmed with the appropriate operational or professional adviser.' }],
    cta: 'Discuss your next movement', enquiry: 'Full truckload',
  },
  {
    slug: 'insights/pilot-first', group: 'insights', label: 'Why we are thinking pilot-first', eyebrow: 'Scribe / People and operations',
    title: 'The person behind the wheel is part of the operating system.',
    intro: 'A shipment plan becomes real through people: the driver arriving at the gate, the loading team preparing the goods and the recipient completing the handover. Our programme thinking begins there.',
    sections: [
      { title: 'Make expectations understandable', body: 'A driver should not have to infer which contact to call, which record to collect or what to do when the site is not ready. Clear instructions and useful handover information are practical places to start.' },
      { title: 'Build learning around real tasks', body: 'Onboarding can connect documentation, communication and safe working practices to situations participants recognise. Practical, recognisable tasks are a guiding principle as we develop the proposed pilot programme.' },
      { title: 'Be honest about the next step', body: 'The programme is in development. Listening to drivers and potential partners can help define the curriculum, assessments and possible support. Accreditation, certification outcomes and employment are not guaranteed.' },
    ],
    bullets: ['Clearer handovers before more complicated tools', 'Practical learning needs informed by participants', 'Transparent programme status and expectations'],
    faq: [{ question: 'How can I contribute to the programme design?', answer: 'Express your interest and describe the learning or onboarding challenges you encounter. The team can consider this input as the programme is developed.' }],
    cta: 'Join the programme conversation', enquiry: 'Pilot programme',
  },
  {
    slug: 'privacy', group: 'legal', label: 'Privacy', eyebrow: 'Your information',
    title: 'Share what we need to respond. Keep sensitive details out of enquiries.',
    intro: 'This notice describes enquiry information and website analytics on the SHUN LINK public website. Employee systems and other services may have additional requirements relevant to their use.',
    sections: [
      { title: 'Information in your enquiry', body: 'The website enquiry form records the name, company, contact details, service selection and message you choose to submit. Use business-relevant information and avoid passwords, identity documents, bank details or other people’s personal information.' },
      { title: 'Why we use it', body: 'Enquiry information is used to understand your request, route it to the relevant SHUN LINK team and respond through the contact details you provide. A service enquiry is not a confirmed booking, employment application outcome or programme enrolment.' },
      { title: 'Website Analytics', body: 'The public website uses Google Analytics to understand page visits and saved enquiry counts by service category, and to improve the website. Google Analytics can use cookies and collect browser, device and usage information. Our page-view setup excludes URL query strings and fragments. Our enquiry event sends only a fixed form identifier and service category; it does not send your name, contact details, shipment details, message or enquiry reference. Customer enquiries are counted separately from careers, partner and other enquiries. The tag is not included in employee dashboards, webmail or private shipment-tracking pages. Google signals and advertising personalisation are disabled in this website configuration.' },
      { title: 'Questions and corrections', body: 'To ask about your enquiry information or request a correction, contact founder@shunlink.in and identify the relevant request. Do not send passwords or sensitive documents when making a privacy enquiry.' },
    ],
    bullets: ['Provide only information relevant to your request', 'Keep credentials and sensitive documents out of the form', 'Contact us if your enquiry details need correction'],
    faq: [{ question: 'Should I upload KYC or bank documents with my first enquiry?', answer: 'No. Start with contact and requirement details. If further documentation is needed, the team will explain the appropriate process separately.' }],
    cta: 'Ask a privacy question', enquiry: 'General enquiry',
  },
  {
    slug: 'terms', group: 'legal', label: 'Terms of Use', eyebrow: 'Website terms',
    title: 'Terms that govern use of the SHUN LINK public website.',
    intro: 'These terms describe how you may use the public SHUN LINK website and enquiry channels. Operational, commercial and programme terms are agreed separately when you work with us.',
    sections: [
      { title: 'Website use', body: 'You may browse the public website for information about SHUN LINK services and submit enquiries using the forms provided. Do not misuse the site, attempt unauthorised access, or submit unlawful or harmful content.' },
      { title: 'No automatic commitment', body: 'Information on the website is illustrative. Submitting an enquiry, registration form or programme interest does not create a transport booking, employment contract, credit facility or guaranteed service level.' },
      { title: 'Intellectual property', body: 'Branding, content and materials on this website belong to SHUN LINK or its licensors. You may not copy or reuse them for commercial purposes without written permission.' },
      { title: 'Changes', body: 'We may update these terms or website content as our services evolve. Continued use of the website after changes are published constitutes acceptance of the updated terms.' },
    ],
    bullets: ['Enquiries are not confirmed bookings', 'Commercial terms are agreed separately', 'Contact us if you have questions about these terms'],
    faq: [{ question: 'Where can I read about enquiry data?', answer: 'See the privacy notice for how enquiry and analytics information is handled on the public website.' }],
    cta: 'Ask a question', enquiry: 'General enquiry',
  },
];

