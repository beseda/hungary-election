"use client";

import { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculate(target: Date): TimeLeft {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export default function Countdown({ electionDate }: { electionDate: string }) {
  const target = new Date(electionDate);
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTime(calculate(target));
    const id = setInterval(() => setTime(calculate(target)), 1000);
    return () => clearInterval(id);
  }, [electionDate]);

  const pad = (n: number) => String(n).padStart(2, "0");

  if (!time) return <p className="text-gray-500 text-sm">Loading countdown…</p>;

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-sm uppercase tracking-widest text-gray-400">Election countdown</p>
      <div className="flex gap-4 text-center">
        {[
          { label: "Days", value: time.days },
          { label: "Hours", value: time.hours },
          { label: "Min", value: time.minutes },
          { label: "Sec", value: time.seconds },
        ].map(({ label, value }) => (
          <div key={label} className="flex flex-col items-center">
            <span className="text-4xl md:text-5xl font-bold tabular-nums text-white">
              {pad(value)}
            </span>
            <span className="text-xs text-gray-400 mt-1">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
