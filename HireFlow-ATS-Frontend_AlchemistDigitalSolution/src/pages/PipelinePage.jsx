import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  GripVertical,
  Star,
  MessageSquare,
  FileText,
  ExternalLink,
  X,
  AlertTriangle,
  Calendar,
  Send,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { STAGES } from '../services/mockData';

const STAGE_STYLES = {
  Applied: 'border-t-slate-400',
  Screening: 'border-t-sky-500',
  'Technical Interview': 'border-t-indigo-600',
  Offer: 'border-t-emerald-500',
  Rejected: 'border-t-rose-500'
};

function StarRatingInput({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-0.5 focus:outline-none"
            aria-label={`${label} ${star} stars`}
          >
            <Star
              className={`h-5 w-5 transition-colors ${
                star <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PipelinePage() {
  const { tenant, user } = useAuth();
  const { addToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('ALL');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Drag & Drop State
  const [draggedAppId, setDraggedAppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [simulateError, setSimulateError] = useState(false);

  // Slide-over Candidate Evaluation Drawer
  const [activeCandidate, setActiveCandidate] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  const [scoreForm, setScoreForm] = useState({
    technical: 4,
    communication: 4,
    problemSolving: 4,
    recommendation: 'Yes',
    comment: ''
  });
  const [submittingScore, setSubmittingScore] = useState(false);

  // Create Job Modal (Admin / Recruiter only)
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [newJobForm, setNewJobForm] = useState({
    title: '',
    department: 'Engineering',
    type: 'Remote',
    location: 'Remote / Global',
    salaryRange: '$140,000 – $170,000',
    summary: ''
  });
  const [creatingJob, setCreatingJob] = useState(false);

  const canManageJobsAndStages = ['Admin', 'Recruiter'].includes(user?.role);

  const fetchPipelineData = async (jobFilter = selectedJobId) => {
    setLoading(true);
    try {
      const [jobList, appList] = await Promise.all([
        api.getWorkspaceJobs(tenant?.slug || 'acmecorp'),
        api.getApplications(tenant?.slug || 'acmecorp', jobFilter)
      ]);
      setJobs(jobList);
      setApplications(appList);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Unable to load pipeline',
        message: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipelineData(selectedJobId);
  }, [tenant?.slug, selectedJobId]);

  const handleDragStart = (e, appId) => {
    setDraggedAppId(appId);
    e.dataTransfer.setData('text/plain', appId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, stage) => {
    e.preventDefault();
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('text/plain') || draggedAppId;
    setDraggedAppId(null);
    setDragOverStage(null);

    if (!appId) return;
    const currentApp = applications.find((a) => a.id === appId);
    if (!currentApp || currentApp.stage === targetStage) return;

    // Save snapshot for clean rollback if PATCH fails
    const previousApplications = [...applications];

    // Optimistic UI update
    setApplications((prev) =>
      prev.map((item) => (item.id === appId ? { ...item, stage: targetStage } : item))
    );
    if (activeCandidate?.id === appId) {
      setActiveCandidate((prev) => (prev ? { ...prev, stage: targetStage } : null));
    }

    try {
      const updated = await api.updateApplicationStage(appId, targetStage, {
        simulateError,
        actorName: user?.name || 'Recruiter'
      });
      setApplications((prev) => prev.map((item) => (item.id === appId ? updated : item)));
      if (activeCandidate?.id === appId) {
        setActiveCandidate(updated);
      }
      addToast({
        type: 'success',
        title: `Moved to ${targetStage}`,
        message: `${currentApp.fullName} updated via PATCH /api/applications/${appId}/stage`
      });
    } catch (err) {
      // Rollback cleanly
      setApplications(previousApplications);
      if (activeCandidate?.id === appId) {
        setActiveCandidate(currentApp);
      }
      addToast({
        type: 'error',
        title: 'Stage update failed — Rolled back',
        message: err.message
      });
    }
  };

  const handleStageSelectChange = async (appId, targetStage) => {
    const fakeEvent = {
      preventDefault: () => {},
      dataTransfer: { getData: () => appId }
    };
    await handleDrop(fakeEvent, targetStage);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim() || !activeCandidate) return;

    setSubmittingNote(true);
    try {
      const updated = await api.addCandidateNote(activeCandidate.id, {
        author: user?.name || 'Team Member',
        role: user?.role || 'Recruiter',
        text: noteInput
      });
      setActiveCandidate(updated);
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setNoteInput('');
      addToast({ type: 'success', title: 'Internal note added' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add note', message: err.message });
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleAddScorecard = async (e) => {
    e.preventDefault();
    if (!activeCandidate) return;
    if (!scoreForm.comment.trim()) {
      addToast({
        type: 'error',
        title: 'Evaluation summary required',
        message: 'Please include brief written feedback with your star ratings.'
      });
      return;
    }

    setSubmittingScore(true);
    try {
      const updated = await api.addCandidateScorecard(activeCandidate.id, {
        reviewer: user?.name || 'Interviewer',
        role: user?.role || 'Interviewer',
        ...scoreForm
      });
      setActiveCandidate(updated);
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setScoreForm((prev) => ({ ...prev, comment: '' }));
      addToast({ type: 'success', title: 'Interview scorecard saved' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to save scorecard', message: err.message });
    } finally {
      setSubmittingScore(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newJobForm.title.trim() || !newJobForm.summary.trim()) {
      addToast({
        type: 'error',
        title: 'Missing job details',
        message: 'Please enter a job title and role summary.'
      });
      return;
    }

    setCreatingJob(true);
    try {
      const created = await api.createJob(tenant?.slug || 'acmecorp', newJobForm);
      setJobs((prev) => [created, ...prev]);
      setShowNewJobModal(false);
      setNewJobForm({
        title: '',
        department: 'Engineering',
        type: 'Remote',
        location: 'Remote / Global',
        salaryRange: '$140,000 – $170,000',
        summary: ''
      });
      addToast({
        type: 'success',
        title: 'Job published',
        message: `${created.title} is now live on your public career portal.`
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Could not create job', message: err.message });
    } finally {
      setCreatingJob(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Candidate Hiring Pipeline
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Drag candidate cards across stages or click any card to review resumes and scorecards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Job Filter Dropdown */}
          <select
            aria-label="Filter pipeline by job"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Open Jobs ({jobs.length})</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>

          {/* Optimistic Rollback Demo Toggle */}
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError(e.target.checked)}
              className="rounded text-rose-600 focus:ring-rose-500"
            />
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span>Simulate PATCH Error</span>
          </label>

          {canManageJobsAndStages && (
            <button
              type="button"
              onClick={() => setShowNewJobModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Post New Job</span>
            </button>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 animate-pulse">
          {STAGES.map((s) => (
            <div key={s} className="h-96 bg-white border border-slate-200 rounded-2xl p-4" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
          {STAGES.map((stage) => {
            const stageCards = applications.filter((a) => a.stage === stage);
            const isOver = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => handleDragOver(e, stage)}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => handleDrop(e, stage)}
                className={`rounded-2xl border border-slate-200 border-t-4 ${
                  STAGE_STYLES[stage]
                } bg-slate-100/70 p-3 min-h-[460px] transition-colors ${
                  isOver ? 'bg-indigo-50/70 border-indigo-300' : ''
                }`}
              >
                <div className="flex items-center justify-between px-1 pb-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {stage}
                  </h2>
                  <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700">
                    {stageCards.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageCards.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300/80 py-10 px-3 text-center text-xs text-slate-400">
                      Drop candidate card here
                    </div>
                  ) : (
                    stageCards.map((candidate) => {
                      const avgRating =
                        candidate.scorecards?.length > 0
                          ? (
                              candidate.scorecards.reduce(
                                (acc, s) =>
                                  acc + (s.technical + s.communication + s.problemSolving) / 3,
                                0
                              ) / candidate.scorecards.length
                            ).toFixed(1)
                          : null;

                      return (
                        <div
                          key={candidate.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, candidate.id)}
                          onClick={() => setActiveCandidate(candidate)}
                          className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                                {candidate.fullName}
                              </p>
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                {candidate.jobTitle}
                              </p>
                            </div>
                            <GripVertical className="h-4 w-4 text-slate-300 group-hover:text-slate-500 shrink-0" />
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                              {candidate.id}
                            </span>

                            <div className="flex items-center gap-2">
                              {avgRating && (
                                <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                  {avgRating}
                                </span>
                              )}
                              {candidate.notes?.length > 0 && (
                                <span className="inline-flex items-center gap-0.5">
                                  <MessageSquare className="h-3 w-3" />
                                  {candidate.notes.length}
                                </span>
                              )}
                            </div>
                          </div>

                          {candidate.scheduledInterview && (
                            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                              <Calendar className="h-3 w-3" />
                              <span className="truncate">
                                {candidate.scheduledInterview.date} •{' '}
                                {candidate.scheduledInterview.time}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Over Candidate Profile & Evaluation Drawer */}
      {activeCandidate && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {activeCandidate.id}
                  </span>
                  <span className="text-xs text-slate-500">{activeCandidate.jobTitle}</span>
                </div>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {activeCandidate.fullName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeCandidate.email} • {activeCandidate.phone}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Move candidate stage"
                  value={activeCandidate.stage}
                  onChange={(e) => handleStageSelectChange(activeCandidate.id, e.target.value)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      Stage: {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setActiveCandidate(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Resume & Links Bar */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {activeCandidate.resumeFileName}
                    </p>
                    <p className="text-xs text-slate-500">Verified candidate resume attachment</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {activeCandidate.portfolioUrl && (
                    <a
                      href={activeCandidate.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <span>Portfolio</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <Link
                    to={`/schedule/${activeCandidate.bookingToken}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Booking Link</span>
                  </Link>
                </div>
              </div>

              {/* Cover Note */}
              {activeCandidate.coverNote && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Candidate Cover Note
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700 bg-white border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                    {activeCandidate.coverNote}
                  </p>
                </div>
              )}

              {/* Structured Interview Scorecard Form */}
              <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Structured Interview Scorecard
                  </h3>
                  <span className="text-xs text-slate-500">1–5 Star Rubric</span>
                </div>

                <form onSubmit={handleAddScorecard} className="space-y-3.5">
                  <StarRatingInput
                    label="Technical Skills"
                    value={scoreForm.technical}
                    onChange={(val) => setScoreForm((p) => ({ ...p, technical: val }))}
                  />
                  <StarRatingInput
                    label="Communication"
                    value={scoreForm.communication}
                    onChange={(val) => setScoreForm((p) => ({ ...p, communication: val }))}
                  />
                  <StarRatingInput
                    label="Problem Solving"
                    value={scoreForm.problemSolving}
                    onChange={(val) => setScoreForm((p) => ({ ...p, problemSolving: val }))}
                  />

                  <div className="pt-1">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Overall Hiring Recommendation
                    </label>
                    <select
                      value={scoreForm.recommendation}
                      onChange={(e) =>
                        setScoreForm((p) => ({ ...p, recommendation: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="Strong Yes">Strong Yes — Advance Immediately</option>
                      <option value="Yes">Yes — Meets Bar</option>
                      <option value="Mixed">Mixed — Needs Calibration</option>
                      <option value="No">No — Do Not Advance</option>
                    </select>
                  </div>

                  <div>
                    <textarea
                      rows={2}
                      value={scoreForm.comment}
                      onChange={(e) => setScoreForm((p) => ({ ...p, comment: e.target.value }))}
                      placeholder="Summarize key technical signals, strengths, or concerns..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingScore}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {submittingScore ? 'Saving Scorecard...' : 'Submit Scorecard'}
                  </button>
                </form>

                {/* Saved Scorecards */}
                {activeCandidate.scorecards?.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    {activeCandidate.scorecards.map((sc) => (
                      <div key={sc.id} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">
                            {sc.reviewer} ({sc.role})
                          </span>
                          <span className="font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                            {sc.recommendation}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3 text-slate-600">
                          <span>Technical: {sc.technical}/5</span>
                          <span>Communication: {sc.communication}/5</span>
                          <span>Problem Solving: {sc.problemSolving}/5</span>
                        </div>
                        <p className="text-slate-700">{sc.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Internal Team Notes */}
              <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Internal Team Notes</h3>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add a private note for the hiring team..."
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingNote}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Post</span>
                  </button>
                </form>

                <div className="space-y-2.5">
                  {(!activeCandidate.notes || activeCandidate.notes.length === 0) && (
                    <p className="text-xs text-slate-400">No internal notes posted yet.</p>
                  )}
                  {activeCandidate.notes?.map((note) => (
                    <div key={note.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">
                          {note.author} • {note.role}
                        </span>
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1 text-slate-700">{note.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity Timeline */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Activity Timeline
                </h3>
                <div className="space-y-3 border-l-2 border-slate-200 ml-2 pl-4">
                  {activeCandidate.timeline.map((ev, idx) => (
                    <div key={idx} className="text-xs">
                      <p className="font-semibold text-slate-800">
                        {ev.status} <span className="font-normal text-slate-400">• {ev.date}</span>
                      </p>
                      <p className="text-slate-600 mt-0.5">{ev.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post New Job Modal */}
      {showNewJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Publish New Job Opening</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewJobModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Job Title</label>
                <input
                  type="text"
                  required
                  value={newJobForm.title}
                  onChange={(e) => setNewJobForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Staff Site Reliability Engineer"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Department</label>
                  <select
                    value={newJobForm.department}
                    onChange={(e) => setNewJobForm((p) => ({ ...p, department: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Product">Product</option>
                    <option value="Sales">Sales</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Workplace Type</label>
                  <select
                    value={newJobForm.type}
                    onChange={(e) => setNewJobForm((p) => ({ ...p, type: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Location</label>
                  <input
                    type="text"
                    value={newJobForm.location}
                    onChange={(e) => setNewJobForm((p) => ({ ...p, location: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Salary Range</label>
                  <input
                    type="text"
                    value={newJobForm.salaryRange}
                    onChange={(e) => setNewJobForm((p) => ({ ...p, salaryRange: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Role Summary</label>
                <textarea
                  rows={3}
                  required
                  value={newJobForm.summary}
                  onChange={(e) => setNewJobForm((p) => ({ ...p, summary: e.target.value }))}
                  placeholder="Describe the mission and impact of this role..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewJobModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingJob}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {creatingJob ? 'Publishing...' : 'Publish Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
