"use client";

import { useEffect, useState } from "react";

export function formatTrackingTimestamp(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value ?? "";
  return `${get("day")} ${get("month")}, ${get("hour")}:${get("minute")}`;
}

export function getTrackingWindow(now = new Date()) {
  const loaded = new Date(now);
  const expected = new Date(now);
  expected.setDate(expected.getDate() + 7);
  return {
    start: formatTrackingTimestamp(loaded),
    expected: formatTrackingTimestamp(expected),
  };
}

type TrackingCardTimesProps = {
  startLabel: "Loaded" | "Picked Up";
  className: string;
};

export function TrackingCardTimes({ startLabel, className }: TrackingCardTimesProps) {
  const [times, setTimes] = useState(getTrackingWindow);

  useEffect(() => {
    const refresh = () => setTimes(getTrackingWindow());
    refresh();
    const interval = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className={className}>
      <div>
        <strong>{startLabel}</strong>
        {times.start}
      </div>
      <div>
        <strong>Expected</strong>
        {times.expected}
      </div>
    </div>
  );
}
