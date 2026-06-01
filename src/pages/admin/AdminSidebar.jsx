/* eslint-disable no-unused-vars */
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Settings,
  LogOut,
  ShieldCheck,
  ChevronRight,
  CreditCard,
  Crown,
} from "lucide-react";

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      path: "/admin/dashboard",
      description: "Overview and analytics",
    },
    {
      title: "Users",
      icon: Users,
      path: "/admin/users",
      description: "Manage users",
    },
    {
      title: "Recruiters",
      icon: Building2,
      path: "/admin/recruiters",
      description: "Manage recruiters",
    },
    {
      title: "Jobs",
      icon: Briefcase,
      path: "/admin/jobs",
      description: "Manage jobs",
    },
    {
      title: "Subscriptions",
      icon: Crown,
      path: "/admin/subscriptions",
      description: "Manage recruiter plans",
    },
    {
      title: "Settings",
      icon: Settings,
      path: "/admin/settings",
      description: "Admin preferences",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/");
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <>
      <aside className="fixed left-0 top-0 z-50 hidden h-screen w-64 overflow-hidden border-r border-white/10 bg-slate-950/95 text-white backdrop-blur-xl md:flex md:flex-col">
        {/* Background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.12),transparent_28%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-size-[32px_32px]" />

        <div className="relative z-10 flex h-full flex-col">
          {/* Top Branding */}
          <div className="border-b border-white/10 p-6">
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-900/30">
                <ShieldCheck size={24} />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-wide">Admin Panel</h2>
                <p className="text-xs text-slate-400">
                  Recruitment Management
                </p>
              </div>
            </motion.div>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Main Menu
            </p>

            <nav className="space-y-2">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <motion.button
                    key={item.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.4 }}
                    onClick={() => navigate(item.path)}
                    className={`group relative flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                      active
                        ? "border-cyan-400/20 bg-linear-to-r from-cyan-500/20 to-blue-500/20 text-white shadow-[0_8px_25px_rgba(34,211,238,0.12)]"
                        : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${
                          active
                            ? "bg-linear-to-br from-cyan-500 to-blue-600 text-white"
                            : "bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-cyan-300"
                        }`}
                      >
                        <Icon size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="text-xs text-slate-500">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={18}
                      className={`transition-transform duration-300 ${
                        active
                          ? "text-cyan-300"
                          : "text-slate-500 group-hover:translate-x-1 group-hover:text-slate-300"
                      }`}
                    />
                  </motion.button>
                );
              })}
            </nav>
          </div>

          {/* Bottom User / Logout */}
          <div className="border-t border-white/10 p-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-red-500 to-rose-600 px-4 py-3 font-semibold text-white shadow-lg shadow-red-900/20 transition-all duration-300 hover:shadow-red-500/20"
            >
              <LogOut size={18} />
              Logout
            </motion.button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-slate-950/95 px-4 py-4 text-white backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-cyan-500 to-blue-600">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold">Admin Panel</h2>
            <p className="text-[11px] text-slate-400">Recruitment Portal</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-xl border border-red-500/20 bg-red-500/20 px-3 py-2 text-sm font-medium text-red-300"
        >
          Logout
        </button>
      </div>
    </>
  );
};

export default AdminSidebar;