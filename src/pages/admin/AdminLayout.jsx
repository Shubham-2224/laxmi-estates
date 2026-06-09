import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { LayoutDashboard, Building2, LogOut, ExternalLink, Home, Globe, Briefcase, Inbox, CreditCard } from "lucide-react";
import { getInquiries } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/properties", label: "Properties", icon: Building2 },
  { to: "/admin/messages", label: "Messages", icon: Inbox, badge: true },
  { to: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { to: "/admin/services", label: "Services", icon: Briefcase },
  { to: "/admin/website", label: "Customize Website", icon: Globe },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getInquiries()
      .then((data) => setUnreadCount(data.filter((i) => !i.read).length))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-navy text-white flex flex-col lg:fixed lg:h-full z-40">
        <div className="p-6 border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gold rounded-sm flex items-center justify-center">
              <Home className="w-5 h-5 text-navy" />
            </div>
            <div>
              <p className="font-display font-semibold text-sm">Laxmi Estate</p>
              <p className="text-[10px] text-gold tracking-widest uppercase">Admin Panel</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-gold text-navy"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
              {badge && unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Website
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-white/70 hover:bg-red-500/20 hover:text-red-300 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64">
        <main className="p-4 sm:p-8 min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
