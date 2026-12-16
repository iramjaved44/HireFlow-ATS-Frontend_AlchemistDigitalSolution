import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Briefcase,
  Search,
  MapPin,
  DollarSign,
  Building2,
  X,
  UploadCloud,
  FileText,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];
const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5MB

export default function CareerPortalPage() {
  const { companySlug } = useParams();
  const { addToast } = useToast();

  const [tenant, setTenant] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');

  // Drawer & Multi-Step Application State
  const [selectedJob, setSelectedJob] = useState(null);
  const [drawerStep, setDrawerStep] = useState(1); // 1 = Job Details, 2 = Application Form, 3 = Confirmation
  const [submittedApplication, setSubmittedApplication] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    portfolioUrl: '',
    coverNote: '',
    resumeFile: null
  });
  const [formErrors, setFormErrors] = useState({});
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    api
      .getCareerPortal(companySlug)
      .then((data) => {
        if (!active) return;
        setTenant(data.tenant);
        setJobs(data.jobs);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || 'Could not load company career page.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [companySlug]);

  const departments = useMemo(() => {
    const unique = new Set(jobs.map((j) => j.department));
    return ['All', ...Array.from(unique)];
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = departmentFilter === 'All' || job.department === departmentFilter;
      const matchesType = jobTypeFilter === 'All' || job.type === jobTypeFilter;
      return matchesSearch && matchesDept && matchesType;
    });
  }, [jobs, searchQuery, departmentFilter, jobTypeFilter]);

  const openJobDrawer = (job, initialStep = 1) => {
    setSelectedJob(job);
    setDrawerStep(initialStep);
    setSubmittedApplication(null);
    setFormErrors({});
    setUploadProgress(0);
  };

  const closeJobDrawer = () => {
    setSelectedJob(null);
    setDrawerStep(1);
    setSubmittedApplication(null);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      portfolioUrl: '',
      coverNote: '',
      resumeFile: null
    });
    setFormErrors({});
    setUploadProgress(0);
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extValid = /\.(pdf|docx)$/i.test(file.name);
    const typeValid = ALLOWED_MIME_TYPES.includes(file.type) || extValid;

    if (!typeValid) {
      setFormErrors((prev) => ({
        ...prev,
        resumeFile: 'Only PDF or DOCX resume files are accepted.'
      }));
      return;
    }

    if (file.size > MAX_RESUME_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        resumeFile: 'File exceeds the 5 MB maximum upload size.'
      }));
      return;
    }

    setFormErrors((prev) => ({ ...prev, resumeFile: undefined }));
    setForm((prev) => ({ ...prev, resumeFile: file }));

    // Simulate realistic file upload progress bar
    setUploadProgress(15);
    setTimeout(() => setUploadProgress(55), 140);
    setTimeout(() => setUploadProgress(88), 280);
    setTimeout(() => setUploadProgress(100), 420);
  };

  const validateApplicationForm = () => {
    const errors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s().-]{7,20}$/.test(form.phone.trim())) {
      errors.phone = 'Please enter a valid phone number.';
    }
    if (form.portfolioUrl.trim()) {
      try {
        const parsed = new URL(form.portfolioUrl.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.portfolioUrl = 'URL must begin with http:// or https://';
        }
      } catch {
        errors.portfolioUrl = 'Please enter a valid URL (e.g. https://github.com/username).';
      }
    }
    if (!form.coverNote.trim() || form.coverNote.trim().length < 20) {
      errors.coverNote = 'Please include a short cover note (at least 20 characters).';
    }
    if (!form.resumeFile) {
      errors.resumeFile = 'Please upload your resume in PDF or DOCX format.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    if (!validateApplicationForm() || !selectedJob) return;

    setSubmitting(true);
    try {
      const created = await api.submitApplication(companySlug, selectedJob.id, {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        portfolioUrl: form.portfolioUrl,
        coverNote: form.coverNote,
        resumeFileName: form.resumeFile.name
      });
      setSubmittedApplication(created);
      setDrawerStep(3);
      addToast({
        type: 'success',
        title: 'Application submitted!',
        message: `Tracking ID ${created.id} has been generated.`
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Submission failed',
        message: err.message || 'Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const copyTrackingId = () => {
    if (!submittedApplication?.id) return;
    navigator.clipboard.writeText(submittedApplication.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 py-12 space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-slate-200 rounded-lg" />
          <div className="h-36 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <div className="h-6 w-64 bg-slate-200 rounded" />
            <div className="h-4 w-full max-w-xl bg-slate-100 rounded" />
          </div>
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Career Portal Unavailable</h1>
          <p className="text-sm text-slate-600">{loadError}</p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/careers/acmecorp"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Visit Acme Cloud Careers
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
              {tenant.name.charAt(0)}
            </div>
            <div>
              <span className="font-bold text-slate-900">{tenant.name}</span>
              <span className="hidden sm:inline text-xs text-slate-400 ml-2">Careers</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <Link
              to="/track/APP-1001"
              className="font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              Track Application
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-2.5 py-1.5"
            >
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" />
              <span>Powered by HireFlow</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Company Hero Banner */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Building2 className="h-3.5 w-3.5" />
            <span>{tenant.headquarters}</span>
            <span>•</span>
            <span>{jobs.length} Open Roles</span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Join {tenant.name}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            {tenant.tagline}
          </p>
          <p className="mt-2 text-sm text-slate-500 max-w-3xl leading-relaxed">{tenant.about}</p>
        </div>
      </section>

      {/* Filters & Open Roles List */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role title, keyword, or location..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-indigo-500 focus:outline-none"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              aria-label="Filter by job type"
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Workplace Types</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>

        {/* Job Cards */}
        {filteredJobs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-base font-semibold text-slate-900">No matching open roles found</p>
            <p className="text-sm text-slate-500 mt-1">
              Try clearing your search term or resetting the department/workplace filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDepartmentFilter('All');
                setJobTypeFilter('All');
              }}
              className="mt-4 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredJobs.map((job) => {
              const typeBadge = {
                Remote: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                Hybrid: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                'On-site': 'bg-amber-50 text-amber-700 border-amber-200'
              }[job.type] || 'bg-slate-100 text-slate-700 border-slate-200';

              return (
                <div
                  key={job.id}
                  className="bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl p-5 sm:p-6 transition-all shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-indigo-600">{job.department}</span>
                      <span className="text-slate-300">•</span>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${typeBadge}`}
                      >
                        {job.type}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800">
                        <DollarSign className="h-3 w-3 text-slate-500" />
                        {job.salaryRange}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                    <p className="text-sm text-slate-600 line-clamp-2 max-w-2xl">{job.summary}</p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span>Posted {job.postedAt}</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openJobDrawer(job, 1)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <span>Role Details</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openJobDrawer(job, 2)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Slide-Over Job Details & Multi-Step Application Drawer */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                  <span>{tenant.name}</span>
                  <span>•</span>
                  <span>Step {drawerStep} of 3</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">{selectedJob.title}</h2>
              </div>
              <button
                type="button"
                onClick={closeJobDrawer}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step Indicator */}
            <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => drawerStep !== 3 && setDrawerStep(1)}
                className={drawerStep === 1 ? 'text-indigo-700 font-bold' : 'text-slate-500'}
              >
                1. Role Overview
              </button>
              <span className="text-slate-300">→</span>
              <button
                type="button"
                onClick={() => drawerStep !== 3 && setDrawerStep(2)}
                className={drawerStep === 2 ? 'text-indigo-700 font-bold' : 'text-slate-500'}
              >
                2. Candidate Application
              </button>
              <span className="text-slate-300">→</span>
              <span className={drawerStep === 3 ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                3. Tracking Confirmation
              </span>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {drawerStep === 1 && (
                <div className="space-y-6">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                      {selectedJob.department}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                      {selectedJob.type}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                      {selectedJob.salaryRange}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                      {selectedJob.location}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      About the Role
                    </h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      {selectedJob.summary}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      What You Will Do
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-sm text-slate-700 list-disc pl-5">
                      {selectedJob.responsibilities.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      What We Look For
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-sm text-slate-700 list-disc pl-5">
                      {selectedJob.requirements.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {drawerStep === 2 && (
                <form id="candidate-apply-form" onSubmit={handleApplicationSubmit} className="space-y-4" noValidate>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                        placeholder="Jordan Rivera"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {formErrors.fullName && (
                        <p className="mt-1 text-xs text-rose-600">{formErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="jordan@example.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-rose-600">{formErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="+1 (415) 555-0194"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-xs text-rose-600">{formErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">
                        Portfolio / GitHub URL
                      </label>
                      <input
                        type="url"
                        value={form.portfolioUrl}
                        onChange={(e) => setForm((p) => ({ ...p, portfolioUrl: e.target.value }))}
                        placeholder="https://github.com/jordanrivera"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {formErrors.portfolioUrl && (
                        <p className="mt-1 text-xs text-rose-600">{formErrors.portfolioUrl}</p>
                      )}
                    </div>
                  </div>

                  {/* Resume Upload with Type/Size Validation & Progress Bar */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Resume / CV (PDF or DOCX, max 5 MB) <span className="text-rose-500">*</span>
                    </label>
                    <label className="mt-1.5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/60 p-5 cursor-pointer transition-colors">
                      <UploadCloud className="h-7 w-7 text-indigo-600" />
                      <span className="mt-2 text-sm font-semibold text-slate-800">
                        {form.resumeFile ? form.resumeFile.name : 'Click to upload your resume'}
                      </span>
                      <span className="mt-0.5 text-xs text-slate-500">
                        {form.resumeFile
                          ? `${(form.resumeFile.size / 1024).toFixed(0)} KB • Ready`
                          : 'Accepted formats: .pdf, .docx up to 5 MB'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleResumeChange}
                        className="hidden"
                      />
                    </label>

                    {uploadProgress > 0 && (
                      <div className="mt-2.5 space-y-1">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <FileText className="h-3.5 w-3.5 text-indigo-600" />
                            {uploadProgress < 100 ? 'Uploading file...' : 'Upload verified'}
                          </span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 transition-all duration-200"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {formErrors.resumeFile && (
                      <p className="mt-1 text-xs text-rose-600">{formErrors.resumeFile}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Cover Note <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={form.coverNote}
                      onChange={(e) => setForm((p) => ({ ...p, coverNote: e.target.value }))}
                      placeholder="Briefly share why this role is a strong fit for your background..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    {formErrors.coverNote && (
                      <p className="mt-1 text-xs text-rose-600">{formErrors.coverNote}</p>
                    )}
                  </div>
                </form>
              )}

              {drawerStep === 3 && submittedApplication && (
                <div className="py-6 text-center space-y-5">
                  <div className="h-14 w-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Application Received, {submittedApplication.fullName}!
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                      Your application for <strong>{submittedApplication.jobTitle}</strong> at{' '}
                      {tenant.name} is now in the hiring queue.
                    </p>
                  </div>

                  <div className="max-w-sm mx-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Your Candidate Tracking ID
                    </p>
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <code className="text-lg font-bold text-indigo-700 bg-white px-3 py-1 rounded-lg border border-slate-200">
                        {submittedApplication.id}
                      </code>
                      <button
                        type="button"
                        onClick={copyTrackingId}
                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                        title="Copy tracking ID"
                      >
                        {copiedId ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <Link
                      to={`/track/${submittedApplication.id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <span>Open Live Status Tracker</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={closeJobDrawer}
                      className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Back to Open Roles
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            {drawerStep < 3 && (
              <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                {drawerStep === 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={closeJobDrawer}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerStep(2)}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <span>Continue to Application</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setDrawerStep(1)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Back to Role Details
                    </button>
                    <button
                      type="submit"
                      form="candidate-apply-form"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
