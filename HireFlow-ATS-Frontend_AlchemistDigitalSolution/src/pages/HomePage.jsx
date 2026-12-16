import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ArrowRight,
  Kanban,
  CalendarCheck2,
  Building2,
  Search,
  CheckCircle2,
  Sparkles,
  Users,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated, user, tenant } = useAuth();
  const navigate = useNavigate();
  const [trackingInput, setTrackingInput] = useState('APP-1001');

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;
    navigate(`/track/${encodeURIComponent(trackingInput.trim())}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900">HireFlow</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Multi-Tenant ATS
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <Link to="/careers/acmecorp" className="hover:text-indigo-600 transition-colors">
              Acme Career Portal
            </Link>
            <Link to="/careers/nimbuscloud" className="hover:text-indigo-600 transition-colors">
              Nimbus Career Portal
            </Link>
            <Link to="/track/APP-1001" className="hover:text-indigo-600 transition-colors">
              Track Application
            </Link>
            <Link to="/schedule/tok-sarah-982" className="hover:text-indigo-600 transition-colors">
              Self-Schedule Demo
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/workspace/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <span>Open {tenant?.name?.split(' ')[0] || 'Workspace'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-indigo-600 px-3 py-2"
                >
                  Recruiter Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <span>Start Workspace</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Built for modern hiring teams & transparent candidate journeys</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                Replace hiring spreadsheets with calm, structured pipelines.
              </h1>

              <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
                HireFlow brings branded multi-tenant career portals, drag-and-drop candidate
                evaluation boards, and timezone-aware self-service interview booking into one
                clean workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-sm"
                >
                  <span>Launch Recruiter Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/careers/acmecorp"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
                >
                  <Building2 className="h-4 w-4 text-slate-500" />
                  <span>Explore Acme Career Portal</span>
                </Link>
              </div>

              {/* Quick Candidate Application Tracker Bar */}
              <div className="pt-4 max-w-md">
                <form
                  onSubmit={handleTrackSubmit}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                >
                  <label
                    htmlFor="quick-track-id"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2"
                  >
                    Already applied? Check live status
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="quick-track-id"
                        type="text"
                        value={trackingInput}
                        onChange={(e) => setTrackingInput(e.target.value)}
                        placeholder="e.g. APP-1001"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                    >
                      Track
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right Interactive Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      Interactive Sandbox Routes
                    </p>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">
                      Jump directly into any role or flow
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Ready
                  </span>
                </div>

                <div className="space-y-3">
                  <Link
                    to="/careers/acmecorp"
                    className="group flex items-start justify-between rounded-xl border border-slate-200 p-3.5 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                        1. Public Company Career Page
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        /careers/acmecorp — Filter roles, validate forms & upload PDF/DOCX
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 mt-1" />
                  </Link>

                  <Link
                    to="/track/APP-1001"
                    className="group flex items-start justify-between rounded-xl border border-slate-200 p-3.5 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                        2. Candidate Status Tracker
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        /track/APP-1001 — Real-time stage progression for Sarah Jenkins
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 mt-1" />
                  </Link>

                  <Link
                    to="/schedule/tok-sarah-982"
                    className="group flex items-start justify-between rounded-xl border border-slate-200 p-3.5 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                        3. Self-Service Interview Booking
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        /schedule/tok-sarah-982 — Local timezone conversion & instant confirmation
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 mt-1" />
                  </Link>

                  <Link
                    to="/login"
                    className="group flex items-start justify-between rounded-xl border border-slate-200 p-3.5 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                        4. Recruiter Kanban & Analytics
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        /login — 1-click Admin, Recruiter, or Interviewer sign-in
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 mt-1" />
                  </Link>
                </div>

                {isAuthenticated && (
                  <div className="rounded-xl bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-800 flex items-center justify-between">
                    <span>
                      Signed in as <strong>{user?.name}</strong> ({user?.role})
                    </span>
                    <Link to="/workspace/pipeline" className="font-semibold underline">
                      Go to Board
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Everything your hiring team needs from job post to signed offer
            </h2>
            <p className="mt-2 text-slate-600">
              Designed with clean REST API contracts so your frontend and backend teams stay in sync.
            </p>
          </div>

          <div className="mt-10 grid md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/40">
              <div className="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Branded Career Portals</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Each company tenant gets a dedicated career page with instant keyword search,
                department and workplace filters, resume upload validation, and self-service tracking IDs.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/40">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Kanban className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Optimistic Drag-and-Drop Board</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Move candidates across Applied, Screening, Technical Interview, Offer, and Rejected
                with instant UI feedback, automatic error rollback, and 1–5 star structured scorecards.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/40">
              <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <CalendarCheck2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Zero-Back-and-Forth Scheduling</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Interviewers publish weekly availability windows while shortlisted candidates pick
                times rendered automatically in their own local timezone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>HireFlow Multi-Tenant ATS & Interview Scheduling Platform</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/careers/acmecorp" className="hover:text-slate-800">
              Careers Demo
            </Link>
            <Link to="/track/APP-1001" className="hover:text-slate-800">
              Track Status
            </Link>
            <Link to="/login" className="hover:text-slate-800">
              Workspace Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
