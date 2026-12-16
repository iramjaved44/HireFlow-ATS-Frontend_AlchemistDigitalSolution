import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Kanban,
  CalendarClock,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Briefcase,
  Building2,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiConfig } from '../services/api';

export default function WorkspaceLayout() {
  const { user, tenant, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      to: '/workspace/dashboard',
      label: 'Analytics Overview',
      icon: LayoutDashboard,
      roles: ['Admin', 'Recruiter', 'Interviewer']
    },
    {
      to: '/workspace/pipeline',
      label: 'Hiring Pipeline',
      icon: Kanban,
      roles: ['Admin', 'Recruiter', 'Interviewer']
    },
    {
      to: '/workspace/availability',
      label: 'Interview Availability',
      icon: CalendarClock,
      roles: ['Admin', 'Recruiter', 'Interviewer']
    }
  ].filter((item) => item.roles.includes(user?.role));

  const roleBadgeStyle = {
    Admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Recruiter: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Interviewer: 'bg-amber-50 text-amber-700 border-amber-200'
  }[user?.role || 'Recruiter'];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <Briefcase className="h-4 w-4" />
          </div>
          <span>HireFlow</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex items-center justify-between h-16 px-5 border-b border-slate-100">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Briefcase className="h-4 w-4" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900">HireFlow</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tenant Pill */}
          <div className="px-4 py-4 border-b border-slate-100">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                <span>Active Workspace</span>
              </div>
              <p className="mt-1 font-semibold text-sm text-slate-900 truncate">
                {tenant?.name || 'Acme Cloud Systems'}
              </p>
              <Link
                to={`/careers/${tenant?.slug || 'acmecorp'}`}
                target="_blank"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <span>View Public Career Page</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* API Mode Indicator & User Footer */}
          <div className="p-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-500">
              <span>API Adapter</span>
              <span className="font-semibold text-slate-700">
                {apiConfig.useMock ? 'Mock Seed Mode' : 'Live REST'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${roleBadgeStyle}`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {user?.role}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
