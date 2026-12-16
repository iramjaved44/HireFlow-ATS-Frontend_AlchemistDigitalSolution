export const SEED_TENANTS = {
  acmecorp: {
    id: 'tenant-1',
    slug: 'acmecorp',
    name: 'Acme Cloud Systems',
    tagline: 'Building resilient distributed infrastructure for modern engineering teams.',
    website: 'https://acmecloud.example.com',
    headquarters: 'San Francisco, CA',
    primaryColor: '#4f46e5',
    about:
      'At Acme Cloud Systems, we design high-throughput developer tooling and edge runtime infrastructure. Our remote-first team spans 14 countries and values deep technical ownership, clear written communication, and sustainable pace.'
  },
  nimbuscloud: {
    id: 'tenant-2',
    slug: 'nimbuscloud',
    name: 'Nimbus AI Labs',
    tagline: 'Applied machine learning workflows that stay out of your way.',
    website: 'https://nimbuslabs.example.com',
    headquarters: 'New York, NY',
    primaryColor: '#0f766e',
    about:
      'Nimbus AI Labs builds privacy-first enterprise search and document intelligence products. We hire curious builders who enjoy turning complex research into crisp user experiences.'
  }
};

export const SEED_USERS = [
  {
    id: 'user-1',
    tenantSlug: 'acmecorp',
    name: 'Hannah Brooks',
    email: 'admin@acmecorp.com',
    password: 'password123',
    role: 'Admin',
    title: 'VP of People & Talent'
  },
  {
    id: 'user-2',
    tenantSlug: 'acmecorp',
    name: 'Marcus Vance',
    email: 'recruiter@acmecorp.com',
    password: 'password123',
    role: 'Recruiter',
    title: 'Senior Technical Recruiter'
  },
  {
    id: 'user-3',
    tenantSlug: 'acmecorp',
    name: 'David Park',
    email: 'interviewer@acmecorp.com',
    password: 'password123',
    role: 'Interviewer',
    title: 'Staff Frontend Engineer'
  }
];

export const SEED_JOBS = [
  {
    id: 'job-101',
    tenantSlug: 'acmecorp',
    title: 'Senior Frontend Engineer (React & TypeScript)',
    department: 'Engineering',
    type: 'Remote',
    location: 'Global / Remote',
    salaryRange: '$155,000 – $185,000',
    status: 'Active',
    postedAt: '3 days ago',
    summary:
      'Lead architecture for our real-time observability console, design accessible component primitives, and partner closely with product design.',
    responsibilities: [
      'Architect performant React and TypeScript interfaces capable of rendering high-frequency telemetry streams.',
      'Own frontend testing standards, accessibility compliance (WCAG AA), and design system components.',
      'Mentor mid-level engineers and participate in technical architecture reviews.'
    ],
    requirements: [
      '5+ years of production experience with React, TypeScript, and modern CSS frameworks.',
      'Strong grasp of browser rendering performance, state management, and REST/GraphQL API design.',
      'Clear written communication and comfort working asynchronously across time zones.'
    ]
  },
  {
    id: 'job-102',
    tenantSlug: 'acmecorp',
    title: 'Distributed Systems Backend Engineer',
    department: 'Engineering',
    type: 'Hybrid',
    location: 'San Francisco, CA',
    salaryRange: '$170,000 – $205,000',
    status: 'Active',
    postedAt: '5 days ago',
    summary:
      'Design and scale multi-tenant ingestion pipelines in Go and PostgreSQL handling billions of daily events.',
    responsibilities: [
      'Build fault-tolerant storage and query routing services with strict p99 latency targets.',
      'Collaborate with SREs on automated failover, observability, and capacity planning.',
      'Write concise RFCs and guide cross-team API contracts.'
    ],
    requirements: [
      '4+ years building distributed backend systems in Go, Rust, or Java.',
      'Deep familiarity with relational database indexing, partitioning, and message queues.',
      'Experience debugging production incidents calmly and methodically.'
    ]
  },
  {
    id: 'job-103',
    tenantSlug: 'acmecorp',
    title: 'Product Designer, Developer Experience',
    department: 'Design',
    type: 'Remote',
    location: 'North America / Europe',
    salaryRange: '$135,000 – $160,000',
    status: 'Active',
    postedAt: '1 week ago',
    summary:
      'Shape end-to-end workflows for CLI tools, web dashboards, and onboarding flows used by thousands of developers.',
    responsibilities: [
      'Translate dense technical capabilities into intuitive, low-friction user interfaces.',
      'Run customer discovery sessions and rapid interactive prototypes in Figma.',
      'Contribute directly to our Tailwind-based UI token library.'
    ],
    requirements: [
      '3+ years designing B2B SaaS or developer-focused products.',
      'Portfolio demonstrating clean typography, strong information hierarchy, and systems thinking.',
      'Working familiarity with HTML/CSS and component constraints.'
    ]
  },
  {
    id: 'job-104',
    tenantSlug: 'acmecorp',
    title: 'Enterprise Account Executive',
    department: 'Sales',
    type: 'On-site',
    location: 'San Francisco, CA',
    salaryRange: '$120,000 Base + $120,000 OTE',
    status: 'Active',
    postedAt: '2 weeks ago',
    summary:
      'Partner with CTOs and VP Engineering leaders to bring Acme Cloud into Fortune 1000 organizations.',
    responsibilities: [
      'Manage full-cycle enterprise sales from technical discovery to security review and close.',
      'Work alongside Solutions Architects during proof-of-value deployments.',
      'Maintain accurate pipeline forecasting inside our CRM.'
    ],
    requirements: [
      '4+ years closing B2B technical or infrastructure software deals above $75k ACV.',
      'Consultative discovery approach and strong executive presence.',
      'Track record of consistent quota attainment.'
    ]
  },
  {
    id: 'job-201',
    tenantSlug: 'nimbuscloud',
    title: 'Full-Stack Product Engineer',
    department: 'Engineering',
    type: 'Hybrid',
    location: 'New York, NY',
    salaryRange: '$150,000 – $180,000',
    status: 'Active',
    postedAt: '2 days ago',
    summary:
      'Build fast search interfaces and evaluation pipelines for our enterprise knowledge assistant.',
    responsibilities: [
      'Deliver features end-to-end across React, Python FastAPI, and vector search indexes.',
      'Instrument product analytics to measure retrieval precision and user satisfaction.'
    ],
    requirements: [
      '3+ years building full-stack web applications.',
      'Experience with React, Python, and relational databases.'
    ]
  }
];

export const STAGES = ['Applied', 'Screening', 'Technical Interview', 'Offer', 'Rejected'];

export const SEED_APPLICATIONS = [
  {
    id: 'APP-1001',
    tenantSlug: 'acmecorp',
    jobId: 'job-101',
    jobTitle: 'Senior Frontend Engineer (React & TypeScript)',
    fullName: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    phone: '+1 (415) 890-3321',
    portfolioUrl: 'https://github.com/sarahjenkins-dev',
    coverNote:
      'I have spent the last 6 years building real-time analytics dashboards in React and TypeScript. Excited about Acme Cloud’s focus on low-latency developer UX.',
    resumeFileName: 'Sarah_Jenkins_Resume_2026.pdf',
    stage: 'Technical Interview',
    appliedAt: '2026-12-10T14:20:00Z',
    updatedAt: '2026-12-15T10:15:00Z',
    bookingToken: 'tok-sarah-982',
    scheduledInterview: null,
    notes: [
      {
        id: 'note-1',
        author: 'Marcus Vance',
        role: 'Recruiter',
        text: 'Strong screening call. Built a custom virtualized table handling 100k rows at her current company.',
        createdAt: '2026-12-12T16:00:00Z'
      }
    ],
    scorecards: [
      {
        id: 'sc-1',
        reviewer: 'Marcus Vance',
        role: 'Recruiter',
        technical: 5,
        communication: 5,
        problemSolving: 4,
        recommendation: 'Strong Yes',
        comment: 'Clear communicator, deep React internals knowledge, great culture add.',
        createdAt: '2026-12-12T16:05:00Z'
      }
    ],
    timeline: [
      { status: 'Applied', date: 'Dec 10, 2026', detail: 'Application submitted via Acme Career Portal' },
      { status: 'Screening', date: 'Dec 12, 2026', detail: 'Completed 30-min recruiter screen with Marcus Vance' },
      { status: 'Technical Interview', date: 'Dec 15, 2026', detail: 'Invited to self-schedule technical architecture interview' }
    ]
  },
  {
    id: 'APP-1002',
    tenantSlug: 'acmecorp',
    jobId: 'job-101',
    jobTitle: 'Senior Frontend Engineer (React & TypeScript)',
    fullName: 'Daniel Okafor',
    email: 'daniel.okafor@example.com',
    phone: '+1 (646) 412-9910',
    portfolioUrl: 'https://danielokafor.io',
    coverNote:
      'Passionate about accessible design systems and frontend observability. Previously led UI platform work at a Series B fintech.',
    resumeFileName: 'Daniel_Okafor_CV.pdf',
    stage: 'Screening',
    appliedAt: '2026-12-12T09:10:00Z',
    updatedAt: '2026-12-14T11:30:00Z',
    bookingToken: 'tok-daniel-441',
    scheduledInterview: null,
    notes: [
      {
        id: 'note-2',
        author: 'Hannah Brooks',
        role: 'Admin',
        text: 'Portfolio component library looks very clean. Moving to initial screening.',
        createdAt: '2026-12-14T11:30:00Z'
      }
    ],
    scorecards: [],
    timeline: [
      { status: 'Applied', date: 'Dec 12, 2026', detail: 'Application submitted via Acme Career Portal' },
      { status: 'Screening', date: 'Dec 14, 2026', detail: 'Moved to Screening by Hannah Brooks' }
    ]
  },
  {
    id: 'APP-1003',
    tenantSlug: 'acmecorp',
    jobId: 'job-102',
    jobTitle: 'Distributed Systems Backend Engineer',
    fullName: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+1 (206) 734-1182',
    portfolioUrl: 'https://github.com/priyanair-sys',
    coverNote:
      'Experienced Go and PostgreSQL engineer who enjoys optimizing query planners and high-volume Kafka pipelines.',
    resumeFileName: 'Priya_Nair_Resume.pdf',
    stage: 'Offer',
    appliedAt: '2026-12-03T18:00:00Z',
    updatedAt: '2026-12-15T17:00:00Z',
    bookingToken: 'tok-priya-775',
    scheduledInterview: {
      date: '2026-12-16',
      time: '10:00 AM - 10:45 AM',
      timezone: 'America/Los_Angeles',
      interviewer: 'David Park',
      meetingLink: 'https://meet.hireflow.app/acme-priya-final'
    },
    notes: [
      {
        id: 'note-3',
        author: 'David Park',
        role: 'Interviewer',
        text: 'Aced the distributed rate-limiter system design exercise. Strong consensus to extend an offer.',
        createdAt: '2026-12-14T19:15:00Z'
      }
    ],
    scorecards: [
      {
        id: 'sc-2',
        reviewer: 'David Park',
        role: 'Interviewer',
        technical: 5,
        communication: 5,
        problemSolving: 5,
        recommendation: 'Strong Yes',
        comment: 'Top 5% systems design clarity. Identified edge cases around clock drift immediately.',
        createdAt: '2026-12-14T19:20:00Z'
      }
    ],
    timeline: [
      { status: 'Applied', date: 'Dec 03, 2026', detail: 'Application submitted via Acme Career Portal' },
      { status: 'Screening', date: 'Dec 05, 2026', detail: 'Recruiter screen completed' },
      { status: 'Technical Interview', date: 'Dec 11, 2026', detail: 'Completed systems design & coding loop' },
      { status: 'Offer', date: 'Dec 15, 2026', detail: 'Offer package approved and sent' }
    ]
  },
  {
    id: 'APP-1004',
    tenantSlug: 'acmecorp',
    jobId: 'job-101',
    jobTitle: 'Senior Frontend Engineer (React & TypeScript)',
    fullName: 'Liam Chen',
    email: 'liam.chen@example.com',
    phone: '+1 (512) 602-8843',
    portfolioUrl: 'https://github.com/lchen-ui',
    coverNote:
      'Frontend engineer specializing in WebGL data visualizations and React state machines.',
    resumeFileName: 'Liam_Chen_2026.docx',
    stage: 'Applied',
    appliedAt: '2026-12-15T08:45:00Z',
    updatedAt: '2026-12-15T08:45:00Z',
    bookingToken: 'tok-liam-309',
    scheduledInterview: null,
    notes: [],
    scorecards: [],
    timeline: [
      { status: 'Applied', date: 'Dec 15, 2026', detail: 'Application submitted via Acme Career Portal' }
    ]
  },
  {
    id: 'APP-1005',
    tenantSlug: 'acmecorp',
    jobId: 'job-103',
    jobTitle: 'Product Designer, Developer Experience',
    fullName: 'Elena Rostova',
    email: 'elena.rostova@example.com',
    phone: '+49 170 5541920',
    portfolioUrl: 'https://elenarostova.design',
    coverNote:
      'Product designer focused on simplifying complex cloud observability and deployment pipelines.',
    resumeFileName: 'Elena_Rostova_Portfolio_CV.pdf',
    stage: 'Technical Interview',
    appliedAt: '2026-12-09T12:00:00Z',
    updatedAt: '2026-12-15T14:10:00Z',
    bookingToken: 'tok-elena-612',
    scheduledInterview: {
      date: '2026-12-16',
      time: '02:00 PM - 02:45 PM',
      timezone: 'Europe/Berlin',
      interviewer: 'Hannah Brooks',
      meetingLink: 'https://meet.hireflow.app/acme-elena-portfolio'
    },
    notes: [
      {
        id: 'note-4',
        author: 'Marcus Vance',
        role: 'Recruiter',
        text: 'Great case study on reducing CLI onboarding time by 40%.',
        createdAt: '2026-12-11T15:00:00Z'
      }
    ],
    scorecards: [
      {
        id: 'sc-3',
        reviewer: 'Marcus Vance',
        role: 'Recruiter',
        technical: 4,
        communication: 5,
        problemSolving: 5,
        recommendation: 'Yes',
        comment: 'Very structured product thinking and crisp visual craft.',
        createdAt: '2026-12-11T15:10:00Z'
      }
    ],
    timeline: [
      { status: 'Applied', date: 'Dec 09, 2026', detail: 'Application submitted' },
      { status: 'Screening', date: 'Dec 11, 2026', detail: 'Initial recruiter call passed' },
      { status: 'Technical Interview', date: 'Dec 15, 2026', detail: 'Portfolio deep-dive booked for Dec 16' }
    ]
  },
  {
    id: 'APP-1006',
    tenantSlug: 'acmecorp',
    jobId: 'job-104',
    jobTitle: 'Enterprise Account Executive',
    fullName: 'Jason Miller',
    email: 'jason.miller@example.com',
    phone: '+1 (312) 990-1244',
    portfolioUrl: 'https://linkedin.com/in/jasonmiller-sales',
    coverNote: '8 years in B2B SaaS sales looking to transition into developer infrastructure.',
    resumeFileName: 'Jason_Miller_Resume.pdf',
    stage: 'Rejected',
    appliedAt: '2026-12-08T10:00:00Z',
    updatedAt: '2026-12-12T09:00:00Z',
    bookingToken: 'tok-jason-118',
    scheduledInterview: null,
    notes: [
      {
        id: 'note-5',
        author: 'Marcus Vance',
        role: 'Recruiter',
        text: 'Lacks direct technical/developer tool closing experience required for this territory.',
        createdAt: '2026-12-12T09:00:00Z'
      }
    ],
    scorecards: [],
    timeline: [
      { status: 'Applied', date: 'Dec 08, 2026', detail: 'Application submitted' },
      { status: 'Rejected', date: 'Dec 12, 2026', detail: 'Closed — looking for deeper technical infrastructure sales background' }
    ]
  }
];

export const SEED_AVAILABILITY = [
  {
    id: 'slot-1',
    tenantSlug: 'acmecorp',
    interviewerName: 'David Park',
    interviewerRole: 'Staff Frontend Engineer',
    dayOfWeek: 'Thursday',
    dateLabel: '2026-12-17',
    startTimeUTC: '16:00',
    endTimeUTC: '16:45',
    blocked: false
  },
  {
    id: 'slot-2',
    tenantSlug: 'acmecorp',
    interviewerName: 'David Park',
    interviewerRole: 'Staff Frontend Engineer',
    dayOfWeek: 'Thursday',
    dateLabel: '2026-12-17',
    startTimeUTC: '18:00',
    endTimeUTC: '18:45',
    blocked: false
  },
  {
    id: 'slot-3',
    tenantSlug: 'acmecorp',
    interviewerName: 'David Park',
    interviewerRole: 'Staff Frontend Engineer',
    dayOfWeek: 'Friday',
    dateLabel: '2026-12-18',
    startTimeUTC: '15:00',
    endTimeUTC: '15:45',
    blocked: false
  },
  {
    id: 'slot-4',
    tenantSlug: 'acmecorp',
    interviewerName: 'Hannah Brooks',
    interviewerRole: 'VP of People & Talent',
    dayOfWeek: 'Friday',
    dateLabel: '2026-12-18',
    startTimeUTC: '17:30',
    endTimeUTC: '18:15',
    blocked: true
  },
  {
    id: 'slot-5',
    tenantSlug: 'acmecorp',
    interviewerName: 'Marcus Vance',
    interviewerRole: 'Senior Technical Recruiter',
    dayOfWeek: 'Monday',
    dateLabel: '2026-12-21',
    startTimeUTC: '14:30',
    endTimeUTC: '15:15',
    blocked: false
  }
];
