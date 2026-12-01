import { MarketingLink as Link } from "../marketing/link";

import type { Metadata } from "next";
import { Arrow, Brand, Eyebrow } from "../marketing/chrome";
import { employeeLinks } from "../marketing/employee-links";

export const metadata: Metadata = { title: "Team portal | SHUN LINK", description:"Employee access to SHUN LINK operations, TMS and webmail.", robots:{index:false,follow:false} };

export default function TeamPage() {
  return <div className="sl-site sl-team-page"><div className="sl-container"><Brand /><main id="main-content"><Eyebrow>SHUN LINK / TEAM ACCESS</Eyebrow><h1>Your work.<br />All connected.</h1><p>Choose your workspace. Operations and TMS require your existing employee access credentials. Webmail uses your individual email address and mailbox password.</p><div className="sl-team-grid">{[{label:"Operations",description:"Broker placement, enquiries, vehicles and commercial follow-through.",url:employeeLinks.operations,number:"01"},{label:"Transport TMS",description:"Client indents, sourcing, trips, documents, billing and operational MIS.",url:employeeLinks.tms,number:"02"},{label:"Employee webmail",description:"Your individual SHUN LINK mailbox, messages and contacts.",url:employeeLinks.mail,number:"03"}].map(item=><Link className="sl-team-card" href={item.url} key={item.label}><span>{item.number}</span><h2>{item.label}</h2><p>{item.description}</p><Arrow diagonal /></Link>)}</div><Link className="sl-text-link" href="https://shunlink.in">Back to the public website <Arrow /></Link></main></div></div>;
}
