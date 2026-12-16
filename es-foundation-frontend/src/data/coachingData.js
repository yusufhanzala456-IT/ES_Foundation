const makeAvatarSvg = (label, bgStart, bgEnd) => {
  const safeText = String(label).slice(0, 2).toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgStart}" />
          <stop offset="100%" stop-color="${bgEnd}" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" rx="48" fill="url(#g)" />
      <circle cx="200" cy="155" r="68" fill="rgba(255,255,255,0.16)" />
      <path d="M90 340 C90 265, 310 265, 310 340 Z" fill="rgba(255,255,255,0.16)" />
      <text x="200" y="172" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="48" font-weight="800">${safeText}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const COACHING_INFO = {
  brandName: "E.S. Foundation",
  tagline: "Strong Concepts. Sharp Ranks. Real Results.",
  subHeadline:
    "Focused classroom & live online coaching for JEE, NEET, and Foundation students with personal mentorship, regular testing, and dedicated faculty.",
  aboutText:
    "E.S. Foundation Classes builds rock-solid fundamentals from early foundation years up to JEE and NEET. Every batch focuses on concept clarity, daily practice, doubt clearing, and consistent test analysis.",
  targetHighlights: [
    "Concept-first teaching from basics to exam level",
    "Regular DPPs, chapter tests, and full mock analysis",
    "Small-batch personal mentorship & parent updates",
  ],
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "admissions@esfoundation.in",
  address: "Main Road, near Central Chowk, Hyderabad (Update Address)",
  timings: "Mon – Sat: 8:00 AM – 8:00 PM",
};

// Breaking news / announcements strip (edit anytime for new results or admissions)
export const BREAKING_TICKER_ITEMS = [
  "NEW RESULTS: E.S. Foundation students shine in NEET & JEE — Admissions Open for 2027 Batches",
  "TARGET ACHIEVEMENT: Structured DPP + Weekly Test Series + Live Doubt Solving",
  "FOUNDATION TO TARGET: Class 9th, 10th, 11th, 12th & Droppers Batches Available",
  "SCHOLARSHIP & COUNSELLING: Call +91 98765 43210 for Batch Demo & Admission Guidance",
];

// Right-to-left scrolling achievers (update names, scores/ranks, photos & years on result day)
export const TOPPERS_LIST = [
  {
    id: "top-1",
    name: "Aarav Sharma",
    exam: "NEET UG",
    achievement: "665 / 720 · AIR 1,420",
    batch: "NEET Target Batch",
    year: "2026",
    photo: makeAvatarSvg("AS", "#0284c7", "#1e1b4b"),
  },
  {
    id: "top-2",
    name: "Zoya Siddiqui",
    exam: "JEE Main",
    achievement: "99.18 Percentile",
    batch: "JEE Target Batch",
    year: "2026",
    photo: makeAvatarSvg("ZS", "#0d9488", "#0f172a"),
  },
  {
    id: "top-3",
    name: "Rohan Verma",
    exam: "NEET UG",
    achievement: "648 / 720",
    batch: "2-Year Classroom",
    year: "2026",
    photo: makeAvatarSvg("RV", "#2563eb", "#172554"),
  },
  {
    id: "top-4",
    name: "Ananya Nair",
    exam: "JEE Main",
    achievement: "98.64 Percentile",
    batch: "JEE Target Batch",
    year: "2026",
    photo: makeAvatarSvg("AN", "#7c3aed", "#1e1b4b"),
  },
  {
    id: "top-5",
    name: "Farhan Khan",
    exam: "NEET UG",
    achievement: "632 / 720",
    batch: "NEET Achiever Batch",
    year: "2026",
    photo: makeAvatarSvg("FK", "#059669", "#064e3b"),
  },
];

// Teachers showcase (update photos, names, subjects, experience & phone/contact)
export const TEACHERS_LIST = [
  {
    id: "fac-1",
    name: "Prof. Rajesh Kumar",
    subject: "Physics",
    qualification: "M.Sc. Physics · 9+ Yrs Exp.",
    phone: "+91 98765 11101",
    bio: "Specializes in Mechanics, Electrodynamics, and numerical problem-solving for JEE & NEET.",
    photo: makeAvatarSvg("RK", "#0369a1", "#0f172a"),
  },
  {
    id: "fac-2",
    name: "Dr. Meera Deshmukh",
    subject: "Chemistry",
    qualification: "Ph.D. Chemistry · 8+ Yrs Exp.",
    phone: "+91 98765 11102",
    bio: "Makes Physical, Organic, and Inorganic reaction mechanisms simple and exam-ready.",
    photo: makeAvatarSvg("MD", "#0f766e", "#0f172a"),
  },
  {
    id: "fac-3",
    name: "Prof. Imran Ali",
    subject: "Mathematics",
    qualification: "M.Sc. Maths · 7+ Yrs Exp.",
    phone: "+91 98765 11103",
    bio: "Focuses on speed, accuracy, Calculus, and Coordinate Geometry for JEE aspirants.",
    photo: makeAvatarSvg("IA", "#4338ca", "#0f172a"),
  },
  {
    id: "fac-4",
    name: "Dr. Kavita Joshi",
    subject: "Biology",
    qualification: "M.Sc. Botany · 8+ Yrs Exp.",
    phone: "+91 98765 11104",
    bio: "NCERT line-by-line mastery, diagrams, and high-yield revision for NEET Biology.",
    photo: makeAvatarSvg("KJ", "#047857", "#0f172a"),
  },
];

// Fallback courses if backend isn't started yet
export const FALLBACK_COURSES = [
  {
    id: "fb-jee",
    title: "JEE Target & Rank Booster",
    examCategory: "JEE",
    classLevel: "TWELFTH",
    description: "Complete Physics, Chemistry & Maths coverage with weekly tests and doubt support.",
    price: 19999,
  },
  {
    id: "fb-neet",
    title: "NEET Selection Batch",
    examCategory: "NEET",
    classLevel: "TWELFTH",
    description: "NCERT-focused Biology, Physics & Chemistry preparation with regular practice tests.",
    price: 18999,
  },
  {
    id: "fb-found",
    title: "Foundation Batch (9th & 10th)",
    examCategory: "FOUNDATION",
    classLevel: "TENTH",
    description: "Build early command over Science & Maths for board excellence and competitive exams.",
    price: 11999,
  },
];