import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES, NewBidInput, TenderCategory } from "../types";

interface AddBidModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bid: NewBidInput) => Promise<void>;
}

export function AddBidModal({ isOpen, onClose, onSubmit }: AddBidModalProps) {
  const [vendorName, setVendorName] = useState("");
  const [category, setCategory] = useState<TenderCategory>("Cloud Infrastructure");
  const [baselineEstimate, setBaselineEstimate] = useState("150000");
  const [quotedPrice, setQuotedPrice] = useState("145000");
  const [techScore, setTechScore] = useState("85");
  const [deliveryDays, setDeliveryDays] = useState("45");
  const [isCompliant, setIsCompliant] = useState(true);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        vendor_name: vendorName,
        tender_category: category,
        baseline_estimate: Number(baselineEstimate),
        quoted_price: Number(quotedPrice),
        tech_score: Number(techScore),
        delivery_days: Number(deliveryDays),
        is_compliant: isCompliant,
        notes,
      });
      setVendorName("");
      setNotes("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save bid");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-[#0B0D26]">Add New Vendor Bid</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 text-sm">
          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block font-medium text-slate-700">Vendor Name</label>
              <input
                type="text"
                required
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="e.g., Horizon Cloud Systems"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block font-medium text-slate-700">Tender Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TenderCategory)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Baseline Estimate ($)</label>
              <input
                type="number"
                required
                min={1}
                value={baselineEstimate}
                onChange={(e) => setBaselineEstimate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Quoted Price ($)</label>
              <input
                type="number"
                required
                min={1}
                value={quotedPrice}
                onChange={(e) => setQuotedPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Tech Score (50–98)</label>
              <input
                type="number"
                required
                min={50}
                max={98}
                value={techScore}
                onChange={(e) => setTechScore(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Delivery (Days)</label>
              <input
                type="number"
                required
                min={1}
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-slate-700">
            <input
              type="checkbox"
              checked={isCompliant}
              onChange={(e) => setIsCompliant(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            All RFP compliance documents verified
          </label>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Evaluator Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional pricing or technical notes..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-lg bg-[#0B0D26] px-4 py-2 font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Submit Bid"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
