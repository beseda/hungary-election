import type { PollData } from "@/app/api/poll/route";
import Countdown from "@/components/Countdown";
import PollChart from "@/components/PollChart";

async function getPollData(): Promise<PollData> {
  const res = await fetch(
    "https://gamma-api.polymarket.com/events?slug=next-prime-minister-of-hungary",
    { next: { revalidate: 30 } }
  );
  if (!res.ok) throw new Error("Failed to fetch Polymarket data");
  const events = await res.json();
  const event = Array.isArray(events) ? events[0] : events;
  const markets: { groupItemTitle: string; outcomePrices: string | null; volume: string }[] =
    event?.markets ?? [];
  const candidates = markets
    .map((m) => {
      const prices = JSON.parse(m.outcomePrices ?? "[]") as string[];
      return {
        name: m.groupItemTitle,
        probability: parseFloat(prices[0] ?? "0"),
        volume: parseFloat(m.volume ?? "0"),
      };
    })
    .filter((c) => c.probability > 0)
    .sort((a, b) => b.probability - a.probability);
  return {
    candidates,
    electionDate: event?.endDate ?? "2026-04-12T00:00:00Z",
    totalVolume: parseFloat(event?.volume ?? "0"),
    lastUpdated: new Date().toISOString(),
  };
}

export default async function Home() {
  const data = await getPollData();

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      {/* Hungarian flag stripe */}
      <div className="flex h-2">
        <div className="flex-1 bg-[#CE2939]" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-[#477050]" />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12 flex flex-col gap-12">
        {/* Header */}
        <div className="text-center flex flex-col gap-3">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Prediction market odds · Powered by Polymarket
          </p>
          <h1 className="text-3xl md:text-4xl font-bold">
            Next Prime Minister of Hungary
          </h1>
          <p className="text-gray-400 text-sm">
            Parliamentary election · April 2026
          </p>
        </div>

        {/* Countdown */}
        <div className="bg-gray-900 rounded-2xl p-8 flex justify-center">
          <Countdown electionDate={data.electionDate} />
        </div>

        {/* Poll */}
        <div className="bg-gray-900 rounded-2xl p-8 flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Who will win?</h2>
          <PollChart initial={data} />
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-gray-600 flex flex-col gap-1">
          <p>
            Data from{" "}
            <a
              href="https://polymarket.com/event/next-prime-minister-of-hungary"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gray-400"
            >
              Polymarket
            </a>{" "}
            · Prices reflect market probability, not official polls.
          </p>
          <p>Refreshes every 30 seconds.</p>
        </footer>
      </div>

      {/* Bottom flag stripe */}
      <div className="flex h-2">
        <div className="flex-1 bg-[#CE2939]" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-[#477050]" />
      </div>
    </main>
  );
}
