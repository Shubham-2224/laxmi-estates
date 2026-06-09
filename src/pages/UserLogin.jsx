import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogIn, Home } from "lucide-react";
import { loginUser } from "../api/client";
import { useUserAuth } from "../context/UserAuthContext";

export default function UserLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginSuccess, isLoggedIn } = useUserAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  useEffect(() => {
    if (isLoggedIn) navigate(from, { replace: true });
  }, [isLoggedIn, navigate, from]);

  if (isLoggedIn) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await loginUser(form);
      loginSuccess(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gold rounded-sm flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-7 h-7 text-navy" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">Welcome Back</h1>
          <p className="text-white/50 text-sm mt-2">Login to access Laxmi Estate properties</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-sm p-8 shadow-2xl space-y-5">
          {error && (
            <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-sm">{error}</p>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold"
              placeholder="Enter password"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-navy w-full disabled:opacity-50">
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-gold font-medium hover:underline">
              Register
            </Link>
          </p>
        </form>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-white/50 hover:text-gold text-sm mt-6 transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
