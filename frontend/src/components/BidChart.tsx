import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { Bid, formatCurrency } from "../types";

interface BidChartProps {
  bids: Bid[];
}

export function BidChart({ bids }: BidChartProps) {
  // Split bids by risk flag so each group gets its own color in the scatter plot
  const normalBids = bids.filter((b) => b.risk_flag === "Normal");
  const underpricedBids = bids.filter((b) => b.risk_flag === "Underpriced Risk");
  const overpricedBids = bids.filter((b) => b.risk_flag === "Overpriced");

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0B0D26]">
            Quoted Price vs. Technical Score
          </h2>
          <p className="text-xs text-slate-500">
            Showing {bids.length} filtered bids — spot high-scoring value vs. pricing outliers
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Normal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Underpriced Risk
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Overpriced
          </span>
        </div>
      </div>

      {bids.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No bids match the current filters.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                type="number"
                dataKey="quoted_price"
                name="Quoted Price"
                tickFormatter={(val) => `$${Math.round(val / 1000)}k`}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <YAxis
                type="number"
                dataKey="tech_score"
                name="Tech Score"
                domain={[45, 100]}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <ZAxis range={[60, 60]} />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const bid = payload[0].payload as Bid;
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
                      <p className="font-semibold text-[#0B0D26]">{bid.vendor_name}</p>
                      <p className="text-slate-500">{bid.tender_category}</p>
                      <div className="mt-1.5 space-y-0.5 text-slate-700">
                        <p>Quote: {formatCurrency(bid.quoted_price)}</p>
                        <p>Baseline: {formatCurrency(bid.baseline_estimate)}</p>
                        <p>Tech Score: {bid.tech_score} / 100</p>
                      </div>
                    </div>
                  );
                }}
              />
              <Scatter name="Normal" data={normalBids} fill="#10b981" fillOpacity={0.8} />
              <Scatter name="Underpriced Risk" data={underpricedBids} fill="#f59e0b" fillOpacity={0.85} />
              <Scatter name="Overpriced" data={overpricedBids} fill="#f43f5e" fillOpacity={0.85} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
