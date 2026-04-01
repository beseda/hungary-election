import { NextResponse } from "next/server";

export interface Candidate {
  name: string;
  probability: number;
  volume: number;
}

export interface PollData {
  candidates: Candidate[];
  electionDate: string;
  totalVolume: number;
  lastUpdated: string;
}

export async function GET() {
  const res = await fetch(
    "https://gamma-api.polymarket.com/events?slug=next-prime-minister-of-hungary",
    { next: { revalidate: 30 } }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "Failed to fetch Polymarket data" }, { status: 502 });
  }

  const events = await res.json();
  const event = Array.isArray(events) ? events[0] : events;

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const markets: { groupItemTitle: string; outcomePrices: string | null; volume: string }[] =
    event.markets ?? [];

  const candidates: Candidate[] = markets
    .map((m) => {
      const prices = JSON.parse(m.outcomePrices ?? "[]") as string[];
      const prob = parseFloat(prices[0] ?? "0");
      return {
        name: m.groupItemTitle,
        probability: prob,
        volume: parseFloat(m.volume ?? "0"),
      };
    })
    .filter((c) => c.probability > 0)
    .sort((a, b) => b.probability - a.probability);

  const data: PollData = {
    candidates,
    electionDate: event.endDate ?? "2026-04-12T00:00:00Z",
    totalVolume: parseFloat(event.volume ?? "0"),
    lastUpdated: new Date().toISOString(),
  };

  return NextResponse.json(data);
}
