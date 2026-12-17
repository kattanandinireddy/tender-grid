import { X } from "lucide-react";
import { Bid, formatCurrency } from "../types";

interface BidDrawerProps {
  bid: Bid | null;
  onClose: () => void;
}

export function BidDrawer({ bid, onClose }: BidDrawerProps) {
  if (!bid) return null;

  // Calculate percentage variance relative to the baseline estimate
  const diffAmount = bid.quoted_price - bid.baseline_estimate;
  const diffPercent = Math.round((diffAmount / bid.baseline_estimate) * 100);
  const diffLabel = diffPercent >= 0 ? `+${diffPercent}%` : `${diffPercent}%`;

  const explanation =
    bid.risk_flag === "Underpriced Risk"
      ? `Quoted price is ${Math.abs(diffPercent)}% below the baseline estimate (>25% threshold). Review for hidden exclusions or staffing gaps.`
      : bid.risk_flag === "Overpriced"
        ? `Quoted price is ${diffPercent}% above the baseline estimate (>25% threshold). Negotiate scope or verify premium add-ons.`
        : `Quoted price is within the normal ±25% band (${diffLabel} vs. baseline).`;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-5">
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {bid.tender_category}
            </span>
            <h2 className="mt-1 text-lg font-bold text-[#0B0D26]">{bid.vendor_name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail drawer"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          {/* Risk Explanation Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pricing Analysis
              </span>
              <span className="text-xs font-bold text-[#0B0D26]">
                {diffLabel} vs. Baseline
              </span>
            </div>
            <p className="mt-2 text-slate-700">{explanation}</p>
          </div>

          {/* Key Figures */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs text-slate-500">Quoted Price</p>
              <p className="mt-1 text-base font-bold text-[#0B0D26]">
                {formatCurrency(bid.quoted_price)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs text-slate-500">Baseline Estimate</p>
              <p className="mt-1 text-base font-bold text-slate-700">
                {formatCurrency(bid.baseline_estimate)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs text-slate-500">Technical Score</p>
              <p className="mt-1 text-base font-bold text-[#0B0D26]">
                {bid.tech_score} / 100
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs text-slate-500">Delivery Timeline</p>
              <p className="mt-1 text-base font-bold text-[#0B0D26]">
                {bid.delivery_days} days
              </p>
            </div>
          </div>

          {/* Compliance & Notes */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Compliance Status
            </p>
            <p className="mt-1 font-medium text-[#0B0D26]">
              {bid.is_compliant ? "Verified — All RFP documents submitted" : "Missing Docs — Follow-up required"}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Evaluator Notes
            </p>
            <p className="mt-1 rounded-lg border border-slate-200 bg-white p-3 text-slate-700">
              {bid.notes || "No evaluator notes recorded for this bid."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
