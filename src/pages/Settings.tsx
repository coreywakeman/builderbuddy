import { useAuth } from "@/hooks/useAuth";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="px-5 pt-8 pb-24">
      <h1 className="mb-6 text-xl font-bold">Settings</h1>

      <div className="space-y-3">
        <div className="rounded-xl bg-buddy-mid p-4">
          <p className="text-sm text-gray-400">Email</p>
          <p className="font-medium">{user?.email}</p>
        </div>

        <button
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/20 py-3 font-medium text-red-400"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
