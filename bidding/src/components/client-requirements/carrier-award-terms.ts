export const CARRIER_AWARD_TERMS = [
  {
    title: "Carrier assignment",
    body:
      "By accepting, you agree to partner with the carrier option selected at the quoted all-in rate for this load.",
  },
  {
    title: "Indent creation",
    body:
      "Accepting will instruct our operations team to create a transport indent in our TMS and begin placement with the assigned carrier.",
  },
  {
    title: "Cancellation & penalty",
    body:
      "If you cancel after accepting, fail to provide the load, or materially change lane requirements without broker approval, a contractual penalty may be charged to your account as per your shipper agreement.",
  },
  {
    title: "Rates & taxes",
    body:
      "The displayed rate is the broker-quoted all-in client rate. Statutory taxes and accessorials follow your commercial terms unless explicitly included.",
  },
] as const;

export const CARRIER_PENALTY_CHECKBOX_LABEL =
  "I have read and accept these terms. I understand that cancelling after award may incur a penalty.";
