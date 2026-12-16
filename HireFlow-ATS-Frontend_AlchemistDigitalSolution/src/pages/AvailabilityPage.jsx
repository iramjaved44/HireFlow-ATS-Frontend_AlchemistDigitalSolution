import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Plus,
  Lock,
  Unlock,
  ExternalLink,
  Copy,
  Check,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function AvailabilityPage() {
  const { tenant, user } = useAuth();
  const { addToast } = useToast();

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [copiedDemoLink, setCopiedDemoLink] = useState(false);

  const [newSlot, setNewSlot] = useState({
    dayOfWeek: 'Thursday',
    dateLabel: '2026-12-17',
    startTimeUTC: '19:00',
    endTimeUTC: '19:45'
  });

  const loadSlots = async () => {
    setLoading(true);
    try {
      const data = await api.getAvailability(tenant?.slug || 'acmecorp');
      setSlots(data);
    } catch (err) {
      addToast({ type: 'error', title: 'Error loading availability', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlots();
  }, [tenant?.slug]);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (newSlot.startTimeUTC >= newSlot.endTimeUTC) {
      addToast({
        type: 'error',
        title: 'Invalid time range',
        message: 'End time must be after start time.'
      });
      return;
    }

    setAdding(true);
    try {
      const created = await api.addAvailabilitySlot(tenant?.slug || 'acmecorp', {
        ...newSlot,
        interviewerName: user?.name || 'David Park',
        interviewerRole: user?.title || user?.role || 'Interviewer'
      });
      setSlots((prev) => [...prev, created]);
      addToast({
        type: 'success',
        title: 'Interview slot published',
        message: `${created.dayOfWeek} (${created.startTimeUTC}–${created.endTimeUTC} UTC) is now bookable.`
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Could not add slot', message: err.message });
    } finally {
      setAdding(false);
    }
  };

  const handleToggleBlock = async (slotId) => {
    try {
      const updated = await api.toggleAvailabilitySlot(slotId);
      setSlots((prev) => prev.map((s) => (s.id === slotId ? updated : s)));
      addToast({
        type: 'info',
        title: updated.blocked ? 'Slot blocked' : 'Slot unblocked',
        message: `${updated.dayOfWeek} ${updated.startTimeUTC} UTC updated.`
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Action failed', message: err.message });
    }
  };

  const copyCandidateBookingUrl = () => {
    const url = `${window.location.origin}/schedule/tok-sarah-982`;
    navigator.clipboard.writeText(url);
    setCopiedDemoLink(true);
    setTimeout(() => setCopiedDemoLink(false), 2000);
    addToast({
      type: 'success',
      title: 'Candidate booking link copied',
      message: 'Share this link with shortlisted candidates to self-schedule.'
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Interviewer Availability Manager
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Configure weekly interview windows in UTC. Candidates automatically see slots in their
            local timezone.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={copyCandidateBookingUrl}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copiedDemoLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>Copy Candidate Link</span>
          </button>
          <Link
            to="/schedule/tok-sarah-982"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
          >
            <span>Preview Booking Page</span>
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Add Weekly Interview Window Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-indigo-600" />
          <span>Add Weekly Interview Window</span>
        </h2>

        <form
          onSubmit={handleAddSlot}
          className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Day of Week</label>
            <select
              value={newSlot.dayOfWeek}
              onChange={(e) => setNewSlot((p) => ({ ...p, dayOfWeek: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
            <input
              type="date"
              value={newSlot.dateLabel}
              onChange={(e) => setNewSlot((p) => ({ ...p, dateLabel: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Start Time (UTC)
            </label>
            <input
              type="time"
              value={newSlot.startTimeUTC}
              onChange={(e) => setNewSlot((p) => ({ ...p, startTimeUTC: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              End Time (UTC)
            </label>
            <input
              type="time"
              value={newSlot.endTimeUTC}
              onChange={(e) => setNewSlot((p) => ({ ...p, endTimeUTC: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{adding ? 'Adding...' : 'Add Slot'}</span>
          </button>
        </form>
      </div>

      {/* Slots List */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white border border-slate-200 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {slots.map((slot) => (
            <div
              key={slot.id}
              className={`rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4 ${
                slot.blocked
                  ? 'bg-slate-100/80 border-slate-200 opacity-75'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    {slot.dayOfWeek} • {slot.dateLabel}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      slot.blocked
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {slot.blocked ? 'Blocked' : 'Available'}
                  </span>
                </div>

                <p className="mt-2 text-lg font-bold text-slate-900">
                  {slot.startTimeUTC} – {slot.endTimeUTC} UTC
                </p>

                <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {slot.interviewerName} ({slot.interviewerRole})
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggleBlock(slot.id)}
                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  slot.blocked
                    ? 'border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50'
                    : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                }`}
              >
                {slot.blocked ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" />
                    <span>Unblock Time Slot</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>Block Time Slot</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
