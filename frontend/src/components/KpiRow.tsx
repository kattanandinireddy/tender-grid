import { AlertTriangle, CheckCircle2, DollarSign, FileSpreadsheet } from "lucide-react";
import { Summary, formatCurrency } from "../types";

interface KpiRowProps {
  summary: Summary | null;
}

export function KpiRow({ summary }: KpiRowProps) {
  const cards = [
    {
      label: "Total Bids",
      value: summary ? summary.total_bids.toLocaleString() : "—",
      subtext: "Across 4 tender categories",
      icon: FileSpreadsheet,
      accent: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Average Quote",
      value: summary ? formatCurrency(summary.average_quote) : "—",
      subtext: "Mean vendor submission",
      icon: DollarSign,
      accent: "text-sky-600 bg-sky-50",
    },
    {
      label: "Flagged Outliers",
      value: summary ? summary.outlier_count.toLocaleString() : "—",
      subtext: ">25% away from baseline",
      icon: AlertTriangle,
      accent: "text-amber-600 bg-amber-50",
    },
    {
      label: "Compliance Rate",
      value: summary ? `${summary.compliance_rate}%` : "—",
      subtext: "Verified RFP documentation",
      icon: CheckCircle2,
      accent: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{card.label}</span>
              <span className={`rounded-lg p-2 ${card.accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#0B0D26]">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{card.subtext}</p>
          </div>
        );
      })}
    </section>
  );
}
