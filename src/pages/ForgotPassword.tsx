import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(email);
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-2xl font-bold">Reset Password</h1>

        {sent ? (
          <div>
            <p className="text-gray-400">
              Check your email for a reset link.
            </p>
            <Link to="/login" className="mt-4 block text-primary-500">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl bg-buddy-mid px-4 py-3 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-primary-500 py-3 font-semibold text-buddy-dark disabled:opacity-50"
            >
              {loading ? "..." : "Send Reset Link"}
            </button>
            <Link to="/login" className="block text-center text-sm text-gray-500">
              Back to login
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
