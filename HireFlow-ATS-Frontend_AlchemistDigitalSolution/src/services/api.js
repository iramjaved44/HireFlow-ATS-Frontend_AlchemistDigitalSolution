import {
  SEED_TENANTS,
  SEED_USERS,
  SEED_JOBS,
  SEED_APPLICATIONS,
  SEED_AVAILABILITY,
  STAGES
} from './mockData';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:8000/api';

const USE_MOCK =
  (import.meta.env.VITE_USE_MOCK ?? import.meta.env.NEXT_PUBLIC_USE_MOCK ?? 'true') !== 'false';

const STORAGE_KEYS = {
  TENANTS: 'hireflow_tenants_v1',
  USERS: 'hireflow_users_v1',
  JOBS: 'hireflow_jobs_v1',
  APPLICATIONS: 'hireflow_applications_v1',
  AVAILABILITY: 'hireflow_availability_v1',
  AUTH: 'hireflow_auth_v1'
};

function ensureSeeded() {
  if (!localStorage.getItem(STORAGE_KEYS.TENANTS)) {
    localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(SEED_TENANTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.JOBS)) {
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(SEED_JOBS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(SEED_APPLICATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.AVAILABILITY)) {
    localStorage.setItem(STORAGE_KEYS.AVAILABILITY, JSON.stringify(SEED_AVAILABILITY));
  }
}

function readStore(key, fallback) {
  ensureSeeded();
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function delay(ms = 280) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getAuthHeaders() {
  try {
    const auth = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUTH) || 'null');
    if (auth?.token) {
      return { Authorization: `Bearer ${auth.token}` };
    }
  } catch {
    // ignore malformed storage
  }
  return {};
}

async function httpRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) message = errBody.message;
    } catch {
      // keep default status message
    }
    throw new Error(message);
  }

  return response.json();
}

export const apiConfig = {
  baseUrl: API_BASE_URL,
  useMock: USE_MOCK
};

export function resetMockDatabase() {
  localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(SEED_TENANTS));
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
  localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(SEED_JOBS));
  localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(SEED_APPLICATIONS));
  localStorage.setItem(STORAGE_KEYS.AVAILABILITY, JSON.stringify(SEED_AVAILABILITY));
}

export const api = {
  // ---------------- AUTHENTICATION ----------------
  async login({ email, password }) {
    if (!USE_MOCK) {
      return httpRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    }

    await delay(320);
    const users = readStore(STORAGE_KEYS.USERS, SEED_USERS);
    const tenants = readStore(STORAGE_KEYS.TENANTS, SEED_TENANTS);
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );

    if (!matched) {
      throw new Error('Invalid email or password. Try one of the one-click demo accounts below.');
    }

    const tenant = tenants[matched.tenantSlug] || Object.values(tenants)[0];
    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
      JSON.stringify({ sub: matched.id, role: matched.role, tenant: tenant.slug })
    )}.mock_sig`;

    const { password: _omitted, ...safeUser } = matched;
    return { token, user: safeUser, tenant };
  },

  async signup({ companyName, companySlug, fullName, email, password }) {
    if (!USE_MOCK) {
      return httpRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ companyName, companySlug, fullName, email, password })
      });
    }

    await delay(400);
    const tenants = readStore(STORAGE_KEYS.TENANTS, SEED_TENANTS);
    const users = readStore(STORAGE_KEYS.USERS, SEED_USERS);
    const normalizedSlug = companySlug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (!normalizedSlug) {
      throw new Error('Please provide a valid company URL slug.');
    }
    if (tenants[normalizedSlug]) {
      throw new Error('That company workspace slug is already taken.');
    }
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }

    const newTenant = {
      id: `tenant-${Date.now()}`,
      slug: normalizedSlug,
      name: companyName.trim(),
      tagline: `Join the growing team at ${companyName.trim()}.`,
      website: `https://${normalizedSlug}.example.com`,
      headquarters: 'Remote / Global',
      primaryColor: '#4f46e5',
      about: `${companyName.trim()} uses HireFlow to run transparent, candidate-friendly hiring processes.`
    };

    const newUser = {
      id: `user-${Date.now()}`,
      tenantSlug: normalizedSlug,
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'Admin',
      title: 'Workspace Founder & Admin'
    };

    tenants[normalizedSlug] = newTenant;
    users.push(newUser);
    writeStore(STORAGE_KEYS.TENANTS, tenants);
    writeStore(STORAGE_KEYS.USERS, users);

    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
      JSON.stringify({ sub: newUser.id, role: newUser.role, tenant: normalizedSlug })
    )}.mock_sig`;

    const { password: _omitted, ...safeUser } = newUser;
    return { token, user: safeUser, tenant: newTenant };
  },

  // ---------------- PUBLIC CAREER PORTAL ----------------
  async getCareerPortal(companySlug) {
    if (!USE_MOCK) {
      return httpRequest(`/careers/${companySlug}`);
    }

    await delay(260);
    const tenants = readStore(STORAGE_KEYS.TENANTS, SEED_TENANTS);
    const jobs = readStore(STORAGE_KEYS.JOBS, SEED_JOBS);
    const tenant = tenants[companySlug];

    if (!tenant) {
      throw new Error(`Company workspace "${companySlug}" was not found.`);
    }

    const companyJobs = jobs.filter((j) => j.tenantSlug === companySlug && j.status === 'Active');
    return { tenant, jobs: companyJobs };
  },

  async submitApplication(companySlug, jobId, payload) {
    if (!USE_MOCK) {
      return httpRequest(`/careers/${companySlug}/jobs/${jobId}/apply`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }

    await delay(450);
    const jobs = readStore(STORAGE_KEYS.JOBS, SEED_JOBS);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const job = jobs.find((j) => j.id === jobId);

    if (!job) {
      throw new Error('The selected job opening is no longer accepting applications.');
    }

    const randomNum = Math.floor(1007 + Math.random() * 8990);
    const newApp = {
      id: `APP-${randomNum}`,
      tenantSlug: companySlug,
      jobId: job.id,
      jobTitle: job.title,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      portfolioUrl: payload.portfolioUrl?.trim() || '',
      coverNote: payload.coverNote?.trim() || '',
      resumeFileName: payload.resumeFileName || 'Candidate_Resume.pdf',
      stage: 'Applied',
      appliedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      bookingToken: `tok-${randomNum}-${Math.random().toString(36).slice(2, 6)}`,
      scheduledInterview: null,
      notes: [],
      scorecards: [],
      timeline: [
        {
          status: 'Applied',
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric'
          }),
          detail: `Application submitted for ${job.title}`
        }
      ]
    };

    applications.unshift(newApp);
    writeStore(STORAGE_KEYS.APPLICATIONS, applications);
    return newApp;
  },

  // ---------------- PUBLIC APPLICATION TRACKER ----------------
  async trackApplication(applicationId) {
    if (!USE_MOCK) {
      return httpRequest(`/applications/track/${encodeURIComponent(applicationId)}`);
    }

    await delay(260);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const tenants = readStore(STORAGE_KEYS.TENANTS, SEED_TENANTS);
    const cleaned = applicationId.trim().toUpperCase();
    const app = applications.find((a) => a.id.toUpperCase() === cleaned);

    if (!app) {
      throw new Error(`No application found with tracking ID "${applicationId}".`);
    }

    const tenant = tenants[app.tenantSlug] || { name: 'HireFlow Partner Company', slug: app.tenantSlug };
    return {
      id: app.id,
      fullName: app.fullName,
      jobTitle: app.jobTitle,
      stage: app.stage,
      appliedAt: app.appliedAt,
      updatedAt: app.updatedAt,
      scheduledInterview: app.scheduledInterview,
      timeline: app.timeline,
      company: {
        name: tenant.name,
        slug: tenant.slug
      }
    };
  },

  // ---------------- RECRUITER WORKSPACE: JOBS & PIPELINE ----------------
  async getWorkspaceJobs(tenantSlug) {
    if (!USE_MOCK) {
      return httpRequest('/jobs');
    }

    await delay(200);
    const jobs = readStore(STORAGE_KEYS.JOBS, SEED_JOBS);
    return jobs.filter((j) => j.tenantSlug === tenantSlug);
  },

  async createJob(tenantSlug, jobData) {
    if (!USE_MOCK) {
      return httpRequest('/jobs', {
        method: 'POST',
        body: JSON.stringify(jobData)
      });
    }

    await delay(300);
    const jobs = readStore(STORAGE_KEYS.JOBS, SEED_JOBS);
    const newJob = {
      id: `job-${Date.now()}`,
      tenantSlug,
      title: jobData.title.trim(),
      department: jobData.department,
      type: jobData.type,
      location: jobData.location.trim() || 'Remote',
      salaryRange: jobData.salaryRange.trim() || '$120,000 – $150,000',
      status: 'Active',
      postedAt: 'Just now',
      summary: jobData.summary.trim(),
      responsibilities: [
        'Collaborate cross-functionally to ship high-impact customer features.',
        'Maintain strong engineering and operational quality.'
      ],
      requirements: [
        'Relevant hands-on domain experience and clear communication skills.'
      ]
    };

    jobs.unshift(newJob);
    writeStore(STORAGE_KEYS.JOBS, jobs);
    return newJob;
  },

  async getApplications(tenantSlug, jobId = 'ALL') {
    if (!USE_MOCK) {
      const query = jobId && jobId !== 'ALL' ? `?jobId=${encodeURIComponent(jobId)}` : '';
      return httpRequest(`/applications${query}`);
    }

    await delay(240);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    return applications.filter(
      (a) => a.tenantSlug === tenantSlug && (jobId === 'ALL' || a.jobId === jobId)
    );
  },

  async updateApplicationStage(applicationId, nextStage, { simulateError = false, actorName = 'Recruiter' } = {}) {
    if (!USE_MOCK) {
      return httpRequest(`/applications/${encodeURIComponent(applicationId)}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ stage: nextStage })
      });
    }

    await delay(380);
    if (simulateError) {
      throw new Error('Simulated 500 Server Error: Failed to persist stage transition.');
    }

    if (!STAGES.includes(nextStage)) {
      throw new Error(`Invalid stage: ${nextStage}`);
    }

    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const idx = applications.findIndex((a) => a.id === applicationId);
    if (idx === -1) {
      throw new Error('Candidate application record not found.');
    }

    const updated = {
      ...applications[idx],
      stage: nextStage,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...applications[idx].timeline,
        {
          status: nextStage,
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric'
          }),
          detail: `Stage updated to ${nextStage} by ${actorName}`
        }
      ]
    };

    applications[idx] = updated;
    writeStore(STORAGE_KEYS.APPLICATIONS, applications);
    return updated;
  },

  async addCandidateNote(applicationId, { author, role, text }) {
    if (!USE_MOCK) {
      return httpRequest(`/applications/${encodeURIComponent(applicationId)}/notes`, {
        method: 'POST',
        body: JSON.stringify({ text })
      });
    }

    await delay(240);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const idx = applications.findIndex((a) => a.id === applicationId);
    if (idx === -1) throw new Error('Candidate not found.');

    const note = {
      id: `note-${Date.now()}`,
      author,
      role,
      text: text.trim(),
      createdAt: new Date().toISOString()
    };

    applications[idx].notes = [note, ...(applications[idx].notes || [])];
    writeStore(STORAGE_KEYS.APPLICATIONS, applications);
    return applications[idx];
  },

  async addCandidateScorecard(applicationId, scorecard) {
    if (!USE_MOCK) {
      return httpRequest(`/applications/${encodeURIComponent(applicationId)}/scorecards`, {
        method: 'POST',
        body: JSON.stringify(scorecard)
      });
    }

    await delay(260);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const idx = applications.findIndex((a) => a.id === applicationId);
    if (idx === -1) throw new Error('Candidate not found.');

    const entry = {
      id: `sc-${Date.now()}`,
      reviewer: scorecard.reviewer,
      role: scorecard.role,
      technical: Number(scorecard.technical),
      communication: Number(scorecard.communication),
      problemSolving: Number(scorecard.problemSolving),
      recommendation: scorecard.recommendation,
      comment: scorecard.comment.trim(),
      createdAt: new Date().toISOString()
    };

    applications[idx].scorecards = [entry, ...(applications[idx].scorecards || [])];
    writeStore(STORAGE_KEYS.APPLICATIONS, applications);
    return applications[idx];
  },

  // ---------------- INTERVIEW AVAILABILITY & SELF-SERVICE BOOKING ----------------
  async getAvailability(tenantSlug) {
    if (!USE_MOCK) {
      return httpRequest('/availability');
    }

    await delay(220);
    const slots = readStore(STORAGE_KEYS.AVAILABILITY, SEED_AVAILABILITY);
    return slots.filter((s) => s.tenantSlug === tenantSlug);
  },

  async addAvailabilitySlot(tenantSlug, slotInput) {
    if (!USE_MOCK) {
      return httpRequest('/availability', {
        method: 'POST',
        body: JSON.stringify(slotInput)
      });
    }

    await delay(240);
    const slots = readStore(STORAGE_KEYS.AVAILABILITY, SEED_AVAILABILITY);
    const created = {
      id: `slot-${Date.now()}`,
      tenantSlug,
      interviewerName: slotInput.interviewerName,
      interviewerRole: slotInput.interviewerRole || 'Interviewer',
      dayOfWeek: slotInput.dayOfWeek,
      dateLabel: slotInput.dateLabel,
      startTimeUTC: slotInput.startTimeUTC,
      endTimeUTC: slotInput.endTimeUTC,
      blocked: false
    };
    slots.push(created);
    writeStore(STORAGE_KEYS.AVAILABILITY, slots);
    return created;
  },

  async toggleAvailabilitySlot(slotId) {
    if (!USE_MOCK) {
      return httpRequest(`/availability/${encodeURIComponent(slotId)}/toggle`, {
        method: 'PATCH'
      });
    }

    await delay(200);
    const slots = readStore(STORAGE_KEYS.AVAILABILITY, SEED_AVAILABILITY);
    const idx = slots.findIndex((s) => s.id === slotId);
    if (idx === -1) throw new Error('Slot not found.');
    slots[idx].blocked = !slots[idx].blocked;
    writeStore(STORAGE_KEYS.AVAILABILITY, slots);
    return slots[idx];
  },

  async getBookingDetails(bookingToken) {
    if (!USE_MOCK) {
      return httpRequest(`/schedule/${encodeURIComponent(bookingToken)}`);
    }

    await delay(260);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const tenants = readStore(STORAGE_KEYS.TENANTS, SEED_TENANTS);
    const slots = readStore(STORAGE_KEYS.AVAILABILITY, SEED_AVAILABILITY);

    const candidate = applications.find((a) => a.bookingToken === bookingToken);
    if (!candidate) {
      throw new Error('This interview booking link is invalid or has expired.');
    }

    const company = tenants[candidate.tenantSlug] || { name: 'HireFlow Partner', slug: candidate.tenantSlug };
    const openSlots = slots.filter(
      (s) => s.tenantSlug === candidate.tenantSlug && !s.blocked
    );

    return {
      candidate: {
        id: candidate.id,
        fullName: candidate.fullName,
        email: candidate.email,
        jobTitle: candidate.jobTitle,
        stage: candidate.stage,
        scheduledInterview: candidate.scheduledInterview
      },
      company,
      openSlots
    };
  },

  async confirmBooking(bookingToken, { slotId, formattedLocalTime, timezone }) {
    if (!USE_MOCK) {
      return httpRequest(`/schedule/${encodeURIComponent(bookingToken)}/book`, {
        method: 'POST',
        body: JSON.stringify({ slotId, formattedLocalTime, timezone })
      });
    }

    await delay(350);
    const applications = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    const slots = readStore(STORAGE_KEYS.AVAILABILITY, SEED_AVAILABILITY);

    const appIdx = applications.findIndex((a) => a.bookingToken === bookingToken);
    if (appIdx === -1) throw new Error('Candidate booking record not found.');

    const slot = slots.find((s) => s.id === slotId);
    if (!slot || slot.blocked) {
      throw new Error('Selected slot is no longer available. Please choose another time.');
    }

    const confirmation = {
      slotId: slot.id,
      date: slot.dateLabel,
      dayOfWeek: slot.dayOfWeek,
      time: formattedLocalTime,
      timezone,
      interviewer: slot.interviewerName,
      interviewerRole: slot.interviewerRole,
      meetingLink: `https://meet.hireflow.app/${applications[appIdx].tenantSlug}-${applications[appIdx].id.toLowerCase()}`
    };

    applications[appIdx].scheduledInterview = confirmation;
    applications[appIdx].timeline.push({
      status: 'Interview Scheduled',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }),
      detail: `Confirmed ${slot.dayOfWeek} (${formattedLocalTime} ${timezone}) with ${slot.interviewerName}`
    });

    writeStore(STORAGE_KEYS.APPLICATIONS, applications);
    return confirmation;
  },

  // ---------------- ANALYTICS DASHBOARD ----------------
  async getAnalyticsOverview(tenantSlug) {
    if (!USE_MOCK) {
      return httpRequest('/analytics/overview');
    }

    await delay(260);
    const jobs = readStore(STORAGE_KEYS.JOBS, SEED_JOBS).filter((j) => j.tenantSlug === tenantSlug);
    const apps = readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS).filter(
      (a) => a.tenantSlug === tenantSlug
    );

    const activeJobsCount = jobs.filter((j) => j.status === 'Active').length;
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const newThisWeek = apps.filter((a) => new Date(a.appliedAt).getTime() >= oneWeekAgo).length;

    const funnel = [
      { stage: 'Applied', count: apps.length },
      {
        stage: 'Screening',
        count: apps.filter((a) =>
          ['Screening', 'Technical Interview', 'Offer'].includes(a.stage)
        ).length
      },
      {
        stage: 'Technical Interview',
        count: apps.filter((a) => ['Technical Interview', 'Offer'].includes(a.stage)).length
      },
      {
        stage: 'Offer',
        count: apps.filter((a) => a.stage === 'Offer').length
      }
    ];

    const upcomingInterviews = apps
      .filter((a) => a.scheduledInterview)
      .map((a) => ({
        applicationId: a.id,
        candidateName: a.fullName,
        jobTitle: a.jobTitle,
        ...a.scheduledInterview
      }));

    return {
      totalActiveJobs: activeJobsCount,
      newApplicantsThisWeek: newThisWeek,
      avgTimeToHireDays: 14,
      funnel,
      upcomingInterviews
    };
  }
};
