import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Clock,
  CalendarCheck2,
  ArrowUpRight,
  Video,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, resetMockDatabase } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function DashboardPage() {
  const { tenant, user } = useAuth();
  const { addToast } = useToast();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalyticsOverview(tenant?.slug || 'acmecorp');
      setMetrics(data);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to load analytics',
        message: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [tenant?.slug]);

  const handleResetDemoData = () => {
    resetMockDatabase();
    loadAnalytics();
    addToast({
      type: 'info',
      title: 'Demo seed data restored',
      message: 'All sample candidates, stages, and interview slots have been reset.'
    });
  };

  if (loading || !metrics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 bg-white border border-slate-200 rounded-2xl" />
          <div className="lg:col-span-5 h-72 bg-white border border-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  const maxFunnel = Math.max(...metrics.funnel.map((f) => f.count), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Hiring Analytics Overview
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Welcome back, {user?.name}. Here is live pipeline activity across {tenant?.name}.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Seed Data</span>
          </button>
          <Link
            to="/workspace/pipeline"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
          >
            <span>Open Kanban Board</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Active Jobs
            </span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{metrics.totalActiveJobs}</p>
          <p className="mt-1 text-xs text-slate-500">Published on public career portal</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              New Applicants (7d)
            </span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{metrics.newApplicantsThisWeek}</p>
          <p className="mt-1 text-xs text-emerald-600 font-medium">+18% vs previous week</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Avg. Time-to-Hire
            </span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{metrics.avgTimeToHireDays} days</p>
          <p className="mt-1 text-xs text-slate-500">Target benchmark: 18 days</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Scheduled Interviews
            </span>
            <div className="h-8 w-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {metrics.upcomingInterviews.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Confirmed via self-service booking</p>
        </div>
      </div>

      {/* Funnel Chart + Upcoming Interviews */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Stage-by-Stage Conversion Funnel */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Stage-by-Stage Conversion Funnel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Cumulative candidate progression across active requisitions
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {metrics.funnel.map((step, index) => {
              const pct = Math.round((step.count / maxFunnel) * 100);
              const prevCount = index > 0 ? metrics.funnel[index - 1].count : step.count;
              const stepConversion =
                index === 0 ? '100% entry' : `${Math.round((step.count / Math.max(prevCount, 1)) * 100)}% from prev`;

              const barColors = [
                'bg-indigo-600',
                'bg-sky-500',
                'bg-amber-500',
                'bg-emerald-600'
              ];

              return (
                <div key={step.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">{step.stage}</span>
                      <span className="text-xs text-slate-400">({stepConversion})</span>
                    </div>
                    <span className="font-bold text-slate-900">{step.count} candidates</span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        barColors[index % barColors.length]
                      }`}
                      style={{ width: `${Math.max(pct, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Interviews Today */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Upcoming Interviews Today</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Confirmed calendar sessions for your team
              </p>
            </div>
            <Link
              to="/workspace/availability"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage Slots
            </Link>
          </div>

          <div className="mt-5 flex-1 space-y-3">
            {metrics.upcomingInterviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No interviews booked for today yet.
              </div>
            ) : (
              metrics.upcomingInterviews.map((item) => (
                <div
                  key={item.applicationId}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.candidateName}</p>
                      <p className="text-xs text-slate-600">{item.jobTitle}</p>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.time}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                    <span>Interviewer: {item.interviewer}</span>
                    <a
                      href={item.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>Join Call</span>
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
