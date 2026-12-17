import { useCallback, useEffect, useState } from "react";
import { Database, Plus } from "lucide-react";
import { AddBidModal } from "./components/AddBidModal";
import { BidChart } from "./components/BidChart";
import { BidDrawer } from "./components/BidDrawer";
import { BidTable } from "./components/BidTable";
import { KpiRow } from "./components/KpiRow";
import { Bid, NewBidInput, Summary } from "./types";

const API_BASE = "http://localhost:8000";

function CacheBadge({ source }: { source?: Summary["cache_source"] }) {
  if (!source) return null;

  const labels: Record<Summary["cache_source"], string> = {
    redis: "Cache: Redis",
    memory: "Cache: Memory",
    database: "Fresh DB",
  };

  const styles: Record<Summary["cache_source"], string> = {
    redis: "bg-emerald-50 text-emerald-700 border-emerald-200",
    memory: "bg-sky-50 text-sky-700 border-sky-200",
    database: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${styles[source]}`}
    >
      <Database className="h-3 w-3" />
      {labels[source]}
    </span>
  );
}

export default function App() {
  const [bids, setBids] = useState<Bid[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [riskFlag, setRiskFlag] = useState("All");
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [error, setError] = useState("");

  const fetchBids = useCallback(async () => {
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (riskFlag !== "All") params.set("risk_flag", riskFlag);
    if (search.trim()) params.set("search", search.trim());

    const res = await fetch(`${API_BASE}/api/bids?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to load bids");
    const data: Bid[] = await res.json();
    setBids(data);
  }, [category, riskFlag, search]);

  const fetchSummary = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/summary`);
    if (!res.ok) throw new Error("Failed to load summary");
    const data: Summary = await res.json();
    setSummary(data);
  }, []);

  useEffect(() => {
    setError("");
    fetchBids().catch(() =>
      setError("Could not reach the TenderGrid API at http://localhost:8000")
    );
  }, [fetchBids]);

  useEffect(() => {
    fetchSummary().catch(() => {});
  }, [fetchSummary]);

  async function handleCreateBid(newBid: NewBidInput) {
    const res = await fetch(`${API_BASE}/api/bids`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBid),
    });
    if (!res.ok) {
      throw new Error("Failed to submit bid. Please check your inputs.");
    }
    await Promise.all([fetchBids(), fetchSummary()]);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0B0D26]">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#0B0D26]">
              TenderGrid
            </h1>
            <p className="text-xs text-slate-500">
              Procurement &amp; Tender Analytics Grid
            </p>
          </div>

          <div className="flex items-center gap-3">
            <CacheBadge source={summary?.cache_source} />
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B0D26] px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add Bid
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <KpiRow summary={summary} />
        <BidChart bids={bids} />
        <BidTable
          bids={bids}
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          riskFlag={riskFlag}
          onRiskFlagChange={setRiskFlag}
          onSelectBid={setSelectedBid}
        />
      </main>

      <BidDrawer bid={selectedBid} onClose={() => setSelectedBid(null)} />
      <AddBidModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateBid}
      />
    </div>
  );
}
