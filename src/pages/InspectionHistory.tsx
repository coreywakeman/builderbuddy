import { useQuery } from "@tanstack/react-query";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { CATEGORY_LABELS, type InspectionCategory } from "@/types/inspection";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface InspectionRow {
  id: string;
  compliant: boolean | null;
  summary: string | null;
  category: string;
  created_at: string;
}

async function fetchInspections(userId: string): Promise<InspectionRow[]> {
  const { data, error } = await supabase
    .from("inspections")
    .select("id, compliant, summary, category, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export default function InspectionHistory() {
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ["inspections", user?.id],
    queryFn: () => fetchInspections(user!.id),
    enabled: !!user,
  });

  return (
    <div className="px-5 pt-8 pb-24">
      <h1 className="mb-6 text-xl font-bold">Inspection History</h1>

      {isLoading && (
        <div className="flex justify-center pt-20 text-gray-500">
          <Loader2 size={28} className="animate-spin" />
        </div>
      )}

      {error && (
        <p className="mt-20 text-center text-sm text-red-400">
          {(error as Error).message}
        </p>
      )}

      {!isLoading && !error && data?.length === 0 && (
        <div className="mt-20 text-center text-gray-500">
          <p className="text-lg">No inspections yet</p>
          <p className="text-sm">Your compliance checks will appear here</p>
        </div>
      )}

      {!isLoading && data && data.length > 0 && (
        <div className="space-y-3">
          {data.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-xl bg-buddy-mid p-4"
            >
              {item.compliant ? (
                <CheckCircle size={20} className="mt-0.5 shrink-0 text-green-400" />
              ) : (
                <XCircle size={20} className="mt-0.5 shrink-0 text-red-400" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {item.summary ?? "No summary"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {CATEGORY_LABELS[item.category as InspectionCategory] ??
                    item.category}{" "}
                  &middot;{" "}
                  {new Date(item.created_at).toLocaleDateString("en-AU", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
