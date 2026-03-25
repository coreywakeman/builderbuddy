import { useNavigate } from "react-router-dom";
import { Camera, History, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

async function fetchStats(userId: string) {
  const { data, error } = await supabase
    .from("inspections")
    .select("compliant")
    .eq("user_id", userId);

  if (error) return { total: 0, passed: 0 };
  const total = data.length;
  const passed = data.filter((r: { compliant: boolean | null }) => r.compliant).length;
  return { total, passed };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const firstName = user?.email?.split("@")[0] ?? "mate";

  const { data: stats } = useQuery({
    queryKey: ["stats", user?.id],
    queryFn: () => fetchStats(user!.id),
    enabled: !!user,
  });

  return (
    <div className="px-5 pt-12 pb-24">
      <h1 className="text-2xl font-bold">
        G'day, <span className="text-primary-500">{firstName}</span>
      </h1>
      <p className="mt-1 text-gray-400">What are we checking today?</p>

      <button
        onClick={() => navigate("/inspect")}
        className="mt-8 flex w-full items-center gap-4 rounded-2xl bg-primary-500 p-5 text-left text-buddy-dark transition-transform active:scale-[0.98]"
      >
        <Camera size={32} />
        <div>
          <p className="text-lg font-bold">New Inspection</p>
          <p className="text-sm opacity-80">
            Take a photo and get instant compliance check
          </p>
        </div>
      </button>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/history")}
          className="flex flex-col items-center gap-2 rounded-2xl bg-buddy-mid p-5 text-gray-300 active:bg-buddy-light"
        >
          <History size={28} />
          <span className="text-sm font-medium">Past Inspections</span>
          {stats !== undefined && (
            <span className="text-xs text-gray-500">{stats.total} total</span>
          )}
        </button>

        <button
          onClick={() => navigate("/history")}
          className="flex flex-col items-center gap-2 rounded-2xl bg-buddy-mid p-5 text-gray-300 active:bg-buddy-light"
        >
          <TrendingUp size={28} />
          <span className="text-sm font-medium">Stats</span>
          {stats !== undefined && stats.total > 0 && (
            <span className="text-xs text-gray-500">
              {Math.round((stats.passed / stats.total) * 100)}% pass rate
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
