import type { ReactNode } from "react";
import type { InspectionCategory } from "@/types/inspection";
import { CATEGORY_LABELS } from "@/types/inspection";
import {
  Wrench,
  Droplets,
  Zap,
  Building2,
  Flame,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";

const CATEGORY_ICONS: Record<InspectionCategory, ReactNode> = {
  mechanical: <Wrench size={20} />,
  plumbing: <Droplets size={20} />,
  electrical: <Zap size={20} />,
  structural: <Building2 size={20} />,
  fire: <Flame size={20} />,
  waterproofing: <ShieldCheck size={20} />,
  other: <HelpCircle size={20} />,
};

interface CategoryPickerProps {
  selected: InspectionCategory | null;
  onSelect: (category: InspectionCategory) => void;
}

export function CategoryPicker({ selected, onSelect }: CategoryPickerProps) {
  const categories = Object.keys(CATEGORY_LABELS) as InspectionCategory[];

  return (
    <div className="grid grid-cols-2 gap-2">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
            selected === cat
              ? "bg-primary-500 text-buddy-dark"
              : "bg-buddy-mid text-gray-300 active:bg-buddy-light"
          }`}
        >
          {CATEGORY_ICONS[cat]}
          {CATEGORY_LABELS[cat]}
        </button>
      ))}
    </div>
  );
}
