export interface InspectionRequest {
  image: File;
  description: string;
  category: InspectionCategory;
}

export type InspectionCategory =
  | "mechanical"
  | "plumbing"
  | "electrical"
  | "structural"
  | "fire"
  | "waterproofing"
  | "other";

export interface ComplianceResult {
  id: string;
  compliant: boolean;
  confidence: "high" | "medium" | "low";
  summary: string;
  details: string;
  relevantStandards: Standard[];
  defects: Defect[];
  recommendations: string[];
  imageUrl: string;
  category: InspectionCategory;
  createdAt: string;
  userId: string;
}

export interface Standard {
  code: string;
  title: string;
  clause: string;
}

export interface Defect {
  issue: string;
  severity: "critical" | "major" | "minor";
  requirement: string;
}

export const CATEGORY_LABELS: Record<InspectionCategory, string> = {
  mechanical: "Mechanical / HVAC",
  plumbing: "Plumbing & Drainage",
  electrical: "Electrical",
  structural: "Structural",
  fire: "Fire Safety",
  waterproofing: "Waterproofing",
  other: "Other",
};
