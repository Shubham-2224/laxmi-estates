import { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { Lock, Home } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (login(password)) {
      navigate("/admin");
    } else {
      setError("Incorrect password. Please try again.");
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
            <Lock className="w-7 h-7 text-navy" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">Admin Panel</h1>
          <p className="text-white/50 text-sm mt-2">Manage properties & customize your website</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-sm p-8 shadow-2xl space-y-5"
        >
          {error && (
            <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-sm">{error}</p>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter admin password"
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold"
              required
              autoFocus
            />
          </div>

          <button type="submit" className="btn-navy w-full">
            Sign In
          </button>

          <p className="text-center text-xs text-gray-400">
            Default password: <span className="font-mono text-navy">laxmiestate</span>
          </p>
        </form>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-white/50 hover:text-gold text-sm mt-6 transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Website
        </Link>
      </div>
    </div>
  );
}
