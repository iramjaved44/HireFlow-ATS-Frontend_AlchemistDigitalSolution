import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Clock,
  Globe,
  CheckCircle2,
  UserCheck,
  Video,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

function formatSlotInTimezone(dateStr, startTimeUTC, endTimeUTC, timezone) {
  try {
    const startIso = `${dateStr}T${startTimeUTC}:00Z`;
    const endIso = `${dateStr}T${endTimeUTC}:00Z`;
    const startDate = new Date(startIso);
    const endDate = new Date(endIso);

    const timeFormatter = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timezone
    });

    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: timezone
    });

    return {
      localDate: dateFormatter.format(startDate),
      localRange: `${timeFormatter.format(startDate)} – ${timeFormatter.format(endDate)}`
    };
  } catch {
    return {
      localDate: dateStr,
      localRange: `${startTimeUTC} – ${endTimeUTC} UTC`
    };
  }
}

const COMMON_TIMEZONES = [
  Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York',
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Karachi',
  'Asia/Singapore'
].filter((v, idx, arr) => arr.indexOf(v) === idx);

export default function ScheduleBookingPage() {
  const { bookingToken } = useParams();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingContext, setBookingContext] = useState(null);
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York'
  );
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmedDetails, setConfirmedDetails] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .getBookingDetails(bookingToken)
      .then((data) => {
        if (!active) return;
        setBookingContext(data);
        if (data.candidate?.scheduledInterview) {
          setConfirmedDetails(data.candidate.scheduledInterview);
        } else if (data.openSlots?.length > 0) {
          setSelectedSlotId(data.openSlots[0].id);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Invalid booking link.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookingToken]);

  const handleConfirmSlot = async () => {
    if (!selectedSlotId || !bookingContext) return;
    const chosenSlot = bookingContext.openSlots.find((s) => s.id === selectedSlotId);
    if (!chosenSlot) return;

    const { localRange } = formatSlotInTimezone(
      chosenSlot.dateLabel,
      chosenSlot.startTimeUTC,
      chosenSlot.endTimeUTC,
      timezone
    );

    setConfirming(true);
    try {
      const confirmation = await api.confirmBooking(bookingToken, {
        slotId: chosenSlot.id,
        formattedLocalTime: localRange,
        timezone
      });
      setConfirmedDetails(confirmation);
      addToast({
        type: 'success',
        title: 'Interview confirmed!',
        message: `Booked for ${confirmation.date} at ${confirmation.time}`
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Booking failed',
        message: err.message
      });
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-4 animate-pulse">
          <div className="h-6 w-48 bg-slate-200 rounded" />
          <div className="h-4 w-72 bg-slate-100 rounded" />
          <div className="grid grid-cols-2 gap-3 pt-4">
            <div className="h-20 bg-slate-100 rounded-xl" />
            <div className="h-20 bg-slate-100 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Booking Link Unavailable</h1>
          <p className="text-sm text-slate-600">{error}</p>
          <Link
            to="/"
            className="inline-block mt-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const { candidate, company, openSlots } = bookingContext;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-900">{company.name} Scheduling</span>
          </Link>
          <Link
            to={`/track/${candidate.id}`}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Application {candidate.id}
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Self-Service Interview Scheduler
            </span>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {confirmedDetails
                ? 'Your Interview is Confirmed'
                : `Schedule your ${candidate.stage}`}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Candidate: <strong>{candidate.fullName}</strong> • Role:{' '}
              <strong>{candidate.jobTitle}</strong>
            </p>
          </div>

          {confirmedDetails ? (
            <div className="p-6 sm:p-8 space-y-6">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 flex items-start gap-4">
                <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    {confirmedDetails.dayOfWeek || 'Scheduled'}, {confirmedDetails.date}
                  </h2>
                  <p className="text-sm font-medium text-slate-800">
                    {confirmedDetails.time} ({confirmedDetails.timezone})
                  </p>
                  <p className="text-sm text-slate-600">
                    Interviewer: <strong>{confirmedDetails.interviewer}</strong>
                    {confirmedDetails.interviewerRole
                      ? ` (${confirmedDetails.interviewerRole})`
                      : ''}
                  </p>
                  <div className="pt-2">
                    <a
                      href={confirmedDetails.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      <Video className="h-4 w-4" />
                      <span>{confirmedDetails.meetingLink}</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                  to={`/track/${candidate.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <span>View Updated Application Timeline</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmedDetails(null)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 underline"
                >
                  Reschedule to another slot
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-8 space-y-6">
              {/* Local Timezone Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Globe className="h-4 w-4 text-indigo-600" />
                  <span>Displaying times in your local timezone</span>
                </div>
                <select
                  aria-label="Select timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>

              {/* Open Interview Slots */}
              {openSlots.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl">
                  <p className="font-semibold text-slate-900">No open interviewer slots right now</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Please check back shortly or contact your recruiter.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {openSlots.map((slot) => {
                    const { localDate, localRange } = formatSlotInTimezone(
                      slot.dateLabel,
                      slot.startTimeUTC,
                      slot.endTimeUTC,
                      timezone
                    );
                    const selected = selectedSlotId === slot.id;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`text-left rounded-2xl border p-4 transition-all ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/15'
                            : 'border-slate-200 hover:border-indigo-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-indigo-600">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {localDate}
                          </span>
                          <span>45 min</span>
                        </div>
                        <p className="mt-1.5 text-base font-bold text-slate-900 flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-slate-400" />
                          <span>{localRange}</span>
                        </p>
                        <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
                          <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            {slot.interviewerName} • {slot.interviewerRole}
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  disabled={!selectedSlotId || confirming}
                  onClick={handleConfirmSlot}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
                >
                  <span>{confirming ? 'Confirming Slot...' : 'Confirm Interview Slot'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
