import type { Candidate } from "@/app/api/poll/route";

const COLORS: Record<string, string> = {
  "Péter Magyar": "#477050",
  "Viktor Orbán": "#CE2939",
};

function barColor(name: string) {
  return COLORS[name] ?? "#6b7280";
}

export default function PollBar({ candidate, rank }: { candidate: Candidate; rank: number }) {
  const pct = (candidate.probability * 100).toFixed(1);
  const vol = candidate.volume >= 1_000_000
    ? `$${(candidate.volume / 1_000_000).toFixed(1)}M`
    : `$${Math.round(candidate.volume).toLocaleString()}`;

  return (
    <div className="flex items-center gap-4">
      <span className="w-5 text-right text-sm text-gray-500">{rank}.</span>
      <div className="flex-1">
        <div className="flex justify-between mb-1">
          <span className="text-sm font-medium text-white">{candidate.name}</span>
          <span className="text-sm font-bold text-white">{pct}%</span>
        </div>
        <div className="h-5 w-full bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${pct}%`,
              backgroundColor: barColor(candidate.name),
            }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-0.5">Volume: {vol}</p>
      </div>
    </div>
  );
}
