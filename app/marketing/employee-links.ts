// Keep every published employee link usable and behind the existing password
// gate. Dedicated team/tms hosts can replace these once DNS and TLS are verified.
export const employeeLinks = {
  team: "https://ops.shunlink.in/team",
  operations: "https://ops.shunlink.in/ops",
  tms: "https://ops.shunlink.in/tms",
  mail: "https://mail.shunlink.in",
} as const;
