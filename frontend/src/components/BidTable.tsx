import { useMemo, useState } from "react";
import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Bid, CATEGORIES, RISK_FLAGS, RiskFlag, formatCurrency } from "../types";

interface BidTableProps {
  bids: Bid[];
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  riskFlag: string;
  onRiskFlagChange: (val: string) => void;
  onSelectBid: (bid: Bid) => void;
}

function RiskBadge({ flag }: { flag: RiskFlag }) {
  const styles: Record<RiskFlag, string> = {
    Normal: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Underpriced Risk": "bg-amber-50 text-amber-700 border-amber-200",
    Overpriced: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[flag]}`}>
      {flag}
    </span>
  );
}

export function BidTable({
  bids,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  riskFlag,
  onRiskFlagChange,
  onSelectBid,
}: BidTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo<ColumnDef<Bid>[]>(
    () => [
      {
        accessorKey: "vendor_name",
        header: "Vendor Name",
        cell: (info) => (
          <span className="font-medium text-[#0B0D26]">{info.getValue<string>()}</span>
        ),
      },
      {
        accessorKey: "tender_category",
        header: "Category",
        cell: (info) => <span className="text-slate-600">{info.getValue<string>()}</span>,
      },
      {
        accessorKey: "quoted_price",
        header: "Quoted Price",
        cell: (info) => (
          <span className="font-semibold text-[#0B0D26]">
            {formatCurrency(info.getValue<number>())}
          </span>
        ),
      },
      {
        accessorKey: "baseline_estimate",
        header: "Baseline Estimate",
        cell: (info) => (
          <span className="text-slate-500">
            {formatCurrency(info.getValue<number>())}
          </span>
        ),
      },
      {
        accessorKey: "tech_score",
        header: "Tech Score",
        cell: (info) => {
          const score = info.getValue<number>();
          return (
            <span className="font-medium text-slate-700">{score} / 100</span>
          );
        },
      },
      {
        accessorKey: "delivery_days",
        header: "Delivery (Days)",
        cell: (info) => <span className="text-slate-600">{info.getValue<number>()}d</span>,
      },
      {
        accessorKey: "is_compliant",
        header: "Compliance",
        cell: (info) =>
          info.getValue<boolean>() ? (
            <span className="inline-flex items-center rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">
              Verified
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              Missing Docs
            </span>
          ),
      },
      {
        accessorKey: "risk_flag",
        header: "Risk Flag",
        cell: (info) => <RiskBadge flag={info.getValue<RiskFlag>()} />,
      },
    ],
    []
  );

  const table = useReactTable({
    data: bids,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 15 },
    },
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Filter Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search vendor name..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-[#0B0D26] placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Category dropdown */}
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0B0D26] focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Clickable Risk Flag Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {RISK_FLAGS.map((flag) => {
            const active = riskFlag === flag;
            return (
              <button
                key={flag}
                type="button"
                onClick={() => onRiskFlagChange(flag)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-[#0B0D26] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {flag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-slate-200 bg-slate-50/70">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className="cursor-pointer select-none whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-[#0B0D26]"
                  >
                    <span className="inline-flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400">
                  No vendor bids found. Try clearing your filters.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onSelectBid(row.original)}
                  className="cursor-pointer transition hover:bg-slate-50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="whitespace-nowrap px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {Math.max(1, table.getPageCount())} ({bids.length} total)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
