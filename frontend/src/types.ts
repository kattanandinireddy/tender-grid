export type TenderCategory =
  | "Cloud Infrastructure"
  | "Campus Networking"
  | "Software Licensing"
  | "Security Audit";

export type RiskFlag = "Normal" | "Underpriced Risk" | "Overpriced";

export interface Bid {
  id: number;
  vendor_name: string;
  tender_category: TenderCategory;
  baseline_estimate: number;
  quoted_price: number;
  tech_score: number;
  delivery_days: number;
  is_compliant: boolean;
  risk_flag: RiskFlag;
  notes: string;
}

export interface CategoryAverage {
  category: string;
  average_quote: number;
  count: number;
}

export interface Summary {
  total_bids: number;
  average_quote: number;
  outlier_count: number;
  compliance_rate: number;
  category_averages: CategoryAverage[];
  cache_source: "redis" | "memory" | "database";
}

export interface NewBidInput {
  vendor_name: string;
  tender_category: TenderCategory;
  baseline_estimate: number;
  quoted_price: number;
  tech_score: number;
  delivery_days: number;
  is_compliant: boolean;
  notes: string;
}

export const CATEGORIES: TenderCategory[] = [
  "Cloud Infrastructure",
  "Campus Networking",
  "Software Licensing",
  "Security Audit",
];

export const RISK_FLAGS: Array<"All" | RiskFlag> = [
  "All",
  "Normal",
  "Underpriced Risk",
  "Overpriced",
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
