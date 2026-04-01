"use client";

import { useEffect, useState, useCallback } from "react";
import type { PollData } from "@/app/api/poll/route";
import PollBar from "./PollBar";

const REFRESH_MS = 30_000;

export default function PollChart({ initial }: { initial: PollData }) {
  const [data, setData] = useState<PollData>(initial);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/poll");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(id);
  }, [refresh]);

  const vol =
    data.totalVolume >= 1_000_000
      ? `$${(data.totalVolume / 1_000_000).toFixed(1)}M`
      : `$${Math.round(data.totalVolume).toLocaleString()}`;

  const updated = new Date(data.lastUpdated).toLocaleTimeString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center text-xs text-gray-500">
        <span>Total market volume: <span className="text-gray-300">{vol}</span></span>
        <span className={loading ? "animate-pulse" : ""}>
          Updated {updated}
        </span>
      </div>

      <div className="flex flex-col gap-5">
        {data.candidates.map((c, i) => (
          <PollBar key={c.name} candidate={c} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}
