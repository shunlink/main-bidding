"use client";

import { ArrowRight, CheckCircle2, Loader2, Mail, Smartphone } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { postJson } from "@/components/auth/api-client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Channel = "EMAIL" | "MOBILE";
type ChannelState = "idle" | "sent" | "verified";

const CHANNELS: {
  channel: Channel;
  purpose: "EMAIL_VERIFY" | "MOBILE_VERIFY";
  title: string;
  body: string;
  icon: typeof Mail;
  optional?: boolean;
}[] = [
  {
    channel: "EMAIL",
    purpose: "EMAIL_VERIFY",
    title: "Work email",
    body: "We'll email you a 6-digit code. Required to continue.",
    icon: Mail,
  },
  {
    channel: "MOBILE",
    purpose: "MOBILE_VERIFY",
    title: "Mobile number",
    body: "Optional for now — SMS verification will be enabled when our provider is live.",
    icon: Smartphone,
    optional: true,
  },
];

type VerifyContactPanelProps = {
  initialEmailVerified?: boolean;
  initialPhoneVerified?: boolean;
};

function initialState(
  channel: Channel,
  verified: boolean | undefined,
): ChannelState {
  return verified ? "verified" : "idle";
}

export function VerifyContactPanel({
  initialEmailVerified = false,
  initialPhoneVerified = false,
}: VerifyContactPanelProps) {
  const router = useRouter();
  const [states, setStates] = useState<Record<Channel, ChannelState>>({
    EMAIL: initialState("EMAIL", initialEmailVerified),
    MOBILE: initialState("MOBILE", initialPhoneVerified),
  });
  const [errors, setErrors] = useState<Partial<Record<Channel, string>>>({});
  const [busy, setBusy] = useState<Channel | null>(null);

  const setChannel = (channel: Channel, state: ChannelState) =>
    setStates((current) => ({ ...current, [channel]: state }));

  async function sendCode(channel: Channel) {
    setBusy(channel);
    setErrors((current) => ({ ...current, [channel]: undefined }));
    const result = await postJson<{ alreadyVerified?: boolean }>("/api/verify/contact/initiate", { channel });
    setBusy(null);
    if (!result.ok) {
      setErrors((current) => ({ ...current, [channel]: result.message }));
      return;
    }
    setChannel(channel, result.data.alreadyVerified ? "verified" : "sent");
  }

  async function confirm(event: React.FormEvent<HTMLFormElement>, channel: Channel, purpose: "EMAIL_VERIFY" | "MOBILE_VERIFY") {
    event.preventDefault();
    setBusy(channel);
    setErrors((current) => ({ ...current, [channel]: undefined }));
    const form = new FormData(event.currentTarget);
    const result = await postJson("/api/verify/contact/confirm", { otp: form.get("otp"), purpose });
    setBusy(null);
    if (!result.ok) {
      setErrors((current) => ({ ...current, [channel]: result.message }));
      return;
    }
    setChannel(channel, "verified");
  }

  const emailVerified = states.EMAIL === "verified";
  const canContinue = emailVerified;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {CHANNELS.map(({ channel, purpose, title, body, icon: Icon, optional }) => {
          const state = states[channel];
          return (
            <motion.div
              key={channel}
              layout
              className={cn(
                "relative overflow-hidden rounded-2xl border bg-card p-6 transition-colors",
                state === "verified" ? "border-success/40" : "border-border",
                optional && "opacity-95",
              )}
            >
              <div className="flex items-start justify-between">
                <span className={cn("grid size-11 place-items-center rounded-xl", state === "verified" ? "bg-success/15 text-success" : "bg-brand/10 text-brand")}>
                  {state === "verified" ? <CheckCircle2 className="size-5" /> : <Icon className="size-5" />}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {optional ? "Optional" : state === "verified" ? "Verified" : state === "sent" ? "Code sent" : "Required"}
                </span>
              </div>
              <p className="mt-4 font-semibold">{title}</p>
              <p className="text-sm text-muted-foreground">{body}</p>

              <AnimatePresence mode="wait" initial={false}>
                {state === "verified" ? (
                  <motion.p key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm font-medium text-success">
                    {optional ? "Mobile verified." : "Email verified."}
                  </motion.p>
                ) : state === "sent" ? (
                  <motion.form
                    key="otp"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 space-y-3"
                    onSubmit={(event) => void confirm(event, channel, purpose)}
                  >
                    <input
                      name="otp"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      aria-label={`${title} code`}
                      placeholder="••••••"
                      className="h-14 w-full rounded-xl border border-input bg-background text-center font-mono text-2xl tracking-[0.6em] focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                    />
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1" disabled={busy === channel}>
                        {busy === channel ? <Loader2 className="animate-spin" /> : null} Verify
                      </Button>
                      <Button type="button" variant="ghost" disabled={busy === channel} onClick={() => void sendCode(channel)}>
                        Resend
                      </Button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div key="send" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={busy === channel}
                      onClick={() => void sendCode(channel)}
                    >
                      {busy === channel ? <Loader2 className="animate-spin" /> : null} Send code
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
              {errors[channel] ? (
                <p className="mt-3 text-sm text-destructive" role="alert">{errors[channel]}</p>
              ) : null}
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {canContinue ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-success/30 bg-success/10 p-5"
          >
            <p className="text-sm font-medium text-success">Email verified. You can continue to company onboarding.</p>
            <Button variant="brand" onClick={() => router.push("/dashboard")}>
              Continue <ArrowRight />
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
