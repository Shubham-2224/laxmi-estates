import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { registerUser } from "../api/client";
import { useUserAuth } from "../context/UserAuthContext";

export default function UserRegister() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginSuccess, isLoggedIn } = useUserAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn) navigate("/", { replace: true });
  }, [isLoggedIn, navigate]);

  if (isLoggedIn) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await registerUser(form);
      loginSuccess(data);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4 py-12">
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gold rounded-sm flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-7 h-7 text-navy" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">Create Account</h1>
          <p className="text-white/50 text-sm mt-2">Register to explore premium properties</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-sm p-8 shadow-2xl space-y-4">
          {error && (
            <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-sm">{error}</p>
          )}

          {["name", "email", "phone", "password"].map((field) => (
            <div key={field}>
              <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                {field === "name" ? "Full Name" : field === "phone" ? "Phone" : field.charAt(0).toUpperCase() + field.slice(1)}
              </label>
              <input
                type={field === "email" ? "email" : field === "password" ? "password" : field === "phone" ? "tel" : "text"}
                required={field !== "phone"}
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold"
                placeholder={
                  field === "name" ? "Your name" : field === "email" ? "your@email.com" : field === "phone" ? "+91 XXXXX XXXXX" : "Create password"
                }
              />
            </div>
          ))}

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
            {loading ? "Creating account..." : "Register"}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="text-gold font-medium hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
