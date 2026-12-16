import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  Search,
  CheckCircle2,
  Clock,
  Calendar,
  Building2,
  AlertCircle,
  XCircle,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';

const ACTIVE_STAGE_FLOW = ['Applied', 'Screening', 'Technical Interview', 'Offer'];

export default function TrackApplicationPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [lookupInput, setLookupInput] = useState(applicationId || 'APP-1001');
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!applicationId) return;
    setLookupInput(applicationId);
    let active = true;
    setLoading(true);
    setError('');

    api
      .trackApplication(applicationId)
      .then((data) => {
        if (active) setRecord(data);
      })
      .catch((err) => {
        if (active) {
          setRecord(null);
          setError(err.message || 'Application not found.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applicationId]);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    navigate(`/track/${encodeURIComponent(lookupInput.trim())}`);
  };

  const currentStageIndex = record ? ACTIVE_STAGE_FLOW.indexOf(record.stage) : -1;
  const isRejected = record?.stage === 'Rejected';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-900">HireFlow Candidate Tracker</span>
          </Link>
          <Link
            to="/careers/acmecorp"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Browse Open Jobs
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {/* Search Box */}
        <form
          onSubmit={handleLookup}
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter Application ID (e.g. APP-1001, APP-1002, APP-1003)"
              className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            Check Status
          </button>
        </form>

        {loading && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4 animate-pulse">
            <div className="h-6 w-56 bg-slate-200 rounded" />
            <div className="h-4 w-80 bg-slate-100 rounded" />
            <div className="h-24 bg-slate-100 rounded-xl" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-3">
            <AlertCircle className="h-9 w-9 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Tracking Record Not Found</h2>
            <p className="text-sm text-slate-600">{error}</p>
            <p className="text-xs text-slate-500">
              Sample IDs you can test right now: <strong>APP-1001</strong>,{' '}
              <strong>APP-1002</strong>, <strong>APP-1003</strong>
            </p>
          </div>
        )}

        {!loading && record && (
          <div className="space-y-6">
            {/* Status Header Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{record.company.name}</span>
                    <span>•</span>
                    <span>ID: {record.id}</span>
                  </div>
                  <h1 className="mt-1.5 text-2xl font-bold text-slate-900">{record.jobTitle}</h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Applicant: <span className="font-semibold text-slate-800">{record.fullName}</span>
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold border ${
                    isRejected
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  {isRejected ? (
                    <XCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Current Stage: {record.stage}
                </span>
              </div>

              {/* Stage Stepper */}
              {!isRejected ? (
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ACTIVE_STAGE_FLOW.map((stage, idx) => {
                    const completed = idx <= currentStageIndex;
                    const isCurrent = idx === currentStageIndex;
                    return (
                      <div
                        key={stage}
                        className={`rounded-xl border p-3.5 transition-all ${
                          isCurrent
                            ? 'border-indigo-600 bg-indigo-50/60'
                            : completed
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-slate-200 bg-slate-50/60 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span
                            className={
                              isCurrent
                                ? 'text-indigo-700'
                                : completed
                                ? 'text-emerald-700'
                                : 'text-slate-500'
                            }
                          >
                            Step {idx + 1}
                          </span>
                          {completed && (
                            <CheckCircle2
                              className={`h-4 w-4 ${
                                isCurrent ? 'text-indigo-600' : 'text-emerald-600'
                              }`}
                            />
                          )}
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-slate-900">{stage}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600">
                  Thank you for taking the time to apply and interview with {record.company.name}.
                  This application is now closed.
                </div>
              )}

              {/* Scheduled Interview Banner if present */}
              {record.scheduledInterview && (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Confirmed Interview with {record.scheduledInterview.interviewer}
                      </p>
                      <p className="text-xs text-slate-700 mt-0.5">
                        {record.scheduledInterview.date} • {record.scheduledInterview.time} (
                        {record.scheduledInterview.timezone})
                      </p>
                    </div>
                  </div>
                  <a
                    href={record.scheduledInterview.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <span>Join Meeting Room</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Activity History */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Application History</h2>
              <div className="mt-4 space-y-4">
                {record.timeline.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3.5">
                    <div className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-600 shrink-0" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{item.status}</p>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {item.date}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
