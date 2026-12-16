import { Link } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import {
  Sparkles,
  Award,
  BookOpen,
  Layers,
  Atom,
  Stethoscope,
  GraduationCap,
  Users,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";

const ACHIEVERS = [
  {
    id: "arman",
    name: "Md. Arman",
    exam: "NEET",
    year: "2025",
    score: "542 Marks",
    image: "/images/achievers/arman.jpeg",
  },
  {
    id: "moazzama",
    name: "Moazzama Shamim",
    exam: "Class 10th Board",
    year: "2025",
    score: "94.2%",
    image: "/images/achievers/moazzama.jpeg",
  },
  {
    id: "priyanka",
    name: "Priyanka Maurya",
    exam: "JEE Main",
    year: "2025",
    score: "82%",
    image: "/images/achievers/priyanka.jpeg",
  },
  {
    id: "saba",
    name: "Saba Mariyam",
    exam: "Class 10th Board",
    year: "2025",
    score: "94%",
    image: "/images/achievers/saba.jpeg",
  },
  {
    id: "samra",
    name: "Samra Firdous",
    exam: "NEET",
    year: "2025",
    score: "589 Marks",
    image: "/images/achievers/samra.jpeg",
  },
  {
    id: "shikhar",
    name: "Shikhar Kumar Patwa",
    exam: "JEE Main",
    year: "2023",
    score: "93%",
    image: "/images/achievers/shikhar.jpeg",
  },
  {
    id: "yasir",
    name: "Md. Yasir",
    exam: "JEE Main",
    year: "2025",
    score: "81%",
    image: "/images/achievers/yasir.jpeg",
  },
];

const COURSES = [
  {
    id: "foundation",
    filterKey: "Foundation",
    tag: "Class 9th – 10th",
    pillar: "Concept Base",
    title: "Foundation",
    description: "Strong conceptual base in Science & Mathematics for school exams and early competitive readiness.",
    icon: Layers,
  },
  {
    id: "boards",
    filterKey: "10th & 12th",
    tag: "Class 10th & 12th",
    pillar: "Board Mastery",
    title: "10th & 12th Boards",
    description: "Structured syllabus coverage, NCERT mastery, and regular test practice for board excellence.",
    icon: GraduationCap,
  },
  {
    id: "jee",
    filterKey: "JEE",
    tag: "Engineering",
    pillar: "Problem Solving",
    title: "JEE",
    description: "Focused Physics, Chemistry & Mathematics preparation with analytical problem-solving and mock tests.",
    icon: Atom,
  },
  {
    id: "neet",
    filterKey: "NEET",
    tag: "Medical",
    pillar: "NCERT Precision",
    title: "NEET",
    description: "NCERT-driven Biology, Physics & Chemistry batches built on daily consistency and test accuracy.",
    icon: Stethoscope,
  },
];

const FACULTY = [
  {
    id: "muzahir-athar",
    name: "Muzahir Athar",
    experience: "9 Years Experience",
    credential: "GATE Qualified",
    qualifications: "B.Tech (KIET) · B.Ed",
    bio: "Committed to clear fundamentals, disciplined study habits, and daily consistency across every classroom session.",
    imageCandidates: [
      "/images/faculty/athar.jpeg",
      "/images/faculty/athar.jpg",
      "/images/faculty/athar.png",
      "/images/faculty/athar.webp",
      "/images/athar.jpeg",
      "/images/athar.jpg",
    ],
  },
];

const STREAM_FILTERS = ["All", "Foundation", "10th & 12th", "JEE", "NEET"];

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function AchieverCard({ student }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="w-60 sm:w-64 shrink-0 rounded-2xl bg-[#09101E]/95 border border-sky-400/20 p-3.5 shadow-[0_10px_26px_rgba(0,0,0,0.4)] hover:border-sky-400/45 transition-all duration-300 group flex flex-col">
      {/* 1. Dedicated Square Photo Frame — 100% uncovered, no gradient overlay */}
      <div className="w-full aspect-square rounded-xl bg-[#0D1629] border border-sky-400/15 overflow-hidden">
        {!imgError ? (
          <img
            src={student.image}
            alt={student.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#0E192E] to-[#070C17] text-sky-200">
            <span className="text-3xl font-extrabold tracking-wider">
              {getInitials(student.name)}
            </span>
            <span className="mt-1.5 text-[11px] text-slate-400">
              {student.image}
            </span>
          </div>
        )}
      </div>

      {/* 2. Completely Separate Details Section Below the Square Photo */}
      <div className="pt-3.5 px-1 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              {student.exam}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              {student.year}
            </span>
          </div>

          <h3 className="mt-1 text-base sm:text-lg font-bold text-white leading-snug truncate">
            {student.name}
          </h3>
        </div>

        <div className="pt-2.5 border-t border-sky-400/12 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Score
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-sky-400/12 border border-sky-400/25 text-xs sm:text-sm font-extrabold text-white">
            {student.score}
          </span>
        </div>
      </div>
    </article>
  );
}

function CourseCard({ course }) {
  const Icon = course.icon;

  return (
    <article className="group relative rounded-xl bg-[#09101E]/95 border border-sky-400/20 p-4 sm:p-5 shadow-[0_8px_22px_rgba(0,0,0,0.35)] hover:border-sky-400/50 hover:shadow-[0_12px_30px_rgba(56,189,248,0.12)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Subtle Top Accent Line */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/50 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
            {course.tag}
          </span>
          <div className="w-8 h-8 rounded-lg bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-300 shrink-0 group-hover:bg-sky-400/15 transition-colors">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <h3 className="mt-3 text-lg font-bold text-white leading-snug">
          {course.title}
        </h3>

        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
          {course.description}
        </p>
      </div>

      <div className="mt-4 pt-2.5 border-t border-sky-400/10 flex items-center justify-between text-[11px]">
        <span className="text-slate-400 font-medium">Focus</span>
        <span className="text-sky-200 font-semibold">{course.pillar}</span>
      </div>
    </article>
  );
}

function FacultyCard({ member }) {
  const candidates = member.imageCandidates || (member.image ? [member.image] : []);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const exhausted = candidateIndex >= candidates.length;

  const handleImgError = () => {
    setCandidateIndex((prev) => prev + 1);
  };

  return (
    <article className="w-64 sm:w-72 rounded-2xl bg-[#09101E]/95 border border-sky-400/20 p-5 shadow-[0_10px_28px_rgba(0,0,0,0.4)] hover:border-sky-400/45 transition-all duration-300 flex flex-col items-center text-center">
      {/* Circular Photo Frame inside Vertical Card */}
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#0D1629] border-2 border-sky-400/35 overflow-hidden shrink-0 shadow-[0_0_24px_rgba(56,189,248,0.14)]">
        {!exhausted ? (
          <img
            src={candidates[candidateIndex]}
            alt={member.name}
            onError={handleImgError}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#0E192E] to-[#070C17] text-sky-200 px-2">
            <span className="text-2xl font-extrabold">
              {getInitials(member.name)}
            </span>
            <span className="mt-1 text-[10px] text-slate-400 break-all">
              /images/faculty/athar.jpeg
            </span>
          </div>
        )}
      </div>

      {/* Vertical Card Details */}
      <div className="mt-4 w-full">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-sky-400/12 border border-sky-400/25 text-sky-300 text-[11px] font-bold">
            {member.experience}
          </span>
          {member.credential && (
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white text-[11px] font-bold">
              {member.credential}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-lg sm:text-xl font-bold text-white leading-snug">
          {member.name}
        </h3>

        <p className="mt-1 text-xs font-semibold text-sky-200">
          {member.qualifications}
        </p>

        <p className="mt-2.5 pt-2.5 border-t border-sky-400/10 text-xs text-slate-300 leading-relaxed">
          {member.bio}
        </p>
      </div>
    </article>
  );
}

function WhatsAppIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

export default function Home() {
  const scrollingAchievers = [...ACHIEVERS, ...ACHIEVERS];
  const [activeStream, setActiveStream] = useState("All");

  const visibleCourses =
    activeStream === "All"
      ? COURSES
      : COURSES.filter((course) => course.filterKey === activeStream);

  return (
    <div className="min-h-screen flex flex-col text-white">
      {/* 1. Balanced Top Navbar */}
      <header className="w-full bg-[#070C17]/85 backdrop-blur-xl border-b border-sky-400/15 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto min-h-[68px] py-2 px-4 sm:px-7 flex flex-wrap md:flex-nowrap items-center justify-between gap-y-2 gap-x-5">
          <Link to="/" className="shrink-0 sm:scale-105 origin-left">
            <BrandLogo variant="navbar" />
          </Link>

          {/* 5 Nav Links — balanced size & equal spacing, all 5 visible on phone too */}
          <nav
            aria-label="Primary Navigation"
            className="order-3 md:order-2 w-full md:w-auto flex items-center justify-between md:justify-center gap-2 sm:gap-5 md:gap-7 text-xs sm:text-[13.5px] font-semibold text-slate-200 pt-1.5 md:pt-0 border-t md:border-t-0 border-sky-400/10"
          >
            <a href="#home" className="hover:text-sky-300 transition whitespace-nowrap">
              Home
            </a>
            <a href="#achievers" className="hover:text-sky-300 transition whitespace-nowrap">
              Achievers
            </a>
            <a href="#courses" className="hover:text-sky-300 transition whitespace-nowrap">
              Batches
            </a>
            <a href="#faculty" className="hover:text-sky-300 transition whitespace-nowrap">
              Faculty
            </a>
            <a href="#contact" className="hover:text-sky-300 transition whitespace-nowrap">
              Contact
            </a>
          </nav>

          {/* Right Buttons */}
          <div className="order-2 md:order-3 flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <Link
              to="/login"
              className="bg-[#070C17] hover:bg-white hover:text-slate-950 text-white border border-sky-400/25 text-xs sm:text-[13px] font-bold min-w-[84px] sm:min-w-[100px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl transition text-center"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-white hover:bg-sky-100 text-slate-950 text-xs sm:text-[13px] font-bold min-w-[96px] sm:min-w-[112px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl transition shadow-[0_0_15px_rgba(255,255,255,0.12)] text-center"
            >
              Enroll Now
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main
        id="home"
        className="w-full flex flex-col items-center justify-start px-4 sm:px-6 pt-7 sm:pt-9 pb-14"
      >
        <div className="max-w-4xl w-full text-center flex flex-col items-center animate-fade-slide">
          {/* Signature Geometric Emblem */}
          <div className="mb-4 transition-transform duration-500 hover:scale-105 drop-shadow-[0_0_30px_rgba(56,189,248,0.18)]">
            <BrandLogo variant="icon" className="w-24 h-24 sm:w-28 sm:h-28" />
          </div>

          {/* Stream Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0B1221]/90 border border-sky-400/25 text-sky-300 text-xs font-bold mb-5 shadow-[0_0_25px_rgba(56,189,248,0.12)]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Class 9th – 12th · JEE · NEET · Foundation</span>
          </div>

          {/* Coaching Name — Pure White */}
          <h1 className="es-heading text-center text-white">
            <span className="block text-4xl sm:text-5xl lg:text-[68px] leading-none text-white sm:whitespace-nowrap">
              E.S. Foundation
            </span>
            <span className="block mt-2.5 text-xl sm:text-3xl lg:text-4xl uppercase tracking-[0.26em] text-white leading-none">
              CLASSES
            </span>
          </h1>

          {/* Quote */}
          <p className="mt-6 text-base sm:text-[19px] text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium text-center">
            Built on{" "}
            <span className="text-sky-300 font-semibold">consistency</span>, clear concepts, and disciplined mentorship — empowering Boards, JEE &amp; NEET aspirants with{" "}
            <span className="text-sky-300 font-semibold">Live Digital Classrooms</span>.
          </p>
        </div>
      </main>

      {/* 3. Step 2: Our Achievers — Square Photo Frame + Separate Details Below */}
      <section
        id="achievers"
        className="w-full py-12 sm:py-14 border-t border-sky-400/10 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-7 mb-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0B1221]/90 border border-sky-400/25 text-sky-300 text-xs font-bold mb-3">
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span>Proven Results Through Consistency</span>
          </div>

          <h2 className="es-heading text-3xl sm:text-4xl text-white">
            Our Achievers
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Students who turned daily discipline and clear fundamentals into strong board percentages, JEE scores, and NEET marks.
          </p>
        </div>

        {/* Continuous Right-to-Left Track (Pause on Hover) */}
        <div className="relative w-full overflow-hidden py-1.5">
          <div className="flex w-max gap-5 px-4 sm:px-7 hover:[animation-play-state:paused] animate-[esMarquee_38s_linear_infinite]">
            {scrollingAchievers.map((student, idx) => (
              <AchieverCard key={`${student.id}-${idx}`} student={student} />
            ))}
          </div>
        </div>

        <style>{`
          @keyframes esMarquee {
            0% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(-50%);
            }
          }
        `}</style>
      </section>

      {/* 4. Step 3: Courses / Batches — Compact Clean Cards with Stream Filter */}
      <section
        id="courses"
        className="w-full py-12 sm:py-14 border-t border-sky-400/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0B1221]/90 border border-sky-400/25 text-sky-300 text-xs font-bold mb-3">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Academic Streams</span>
              </div>

              <h2 className="es-heading text-3xl sm:text-4xl text-white">
                Courses &amp; Batches
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Focused programs across Foundation, 10th &amp; 12th Boards, JEE, and NEET.
              </p>
            </div>

            {/* Interactive Stream Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {STREAM_FILTERS.map((stream) => {
                const isActive = activeStream === stream;
                return (
                  <button
                    key={stream}
                    type="button"
                    onClick={() => setActiveStream(stream)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-white text-slate-950 shadow-[0_0_14px_rgba(255,255,255,0.14)]"
                        : "bg-[#09101E] text-slate-300 border border-sky-400/20 hover:border-sky-400/45 hover:text-white"
                    }`}
                  >
                    {stream}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              visibleCourses.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
            } gap-4`}
          >
            {visibleCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Every batch runs on daily{" "}
            <span className="text-sky-300 font-semibold">consistency</span>, mentor guidance, and{" "}
            <span className="text-sky-300 font-semibold">Live Digital Classrooms</span>.
          </p>
        </div>
      </section>

      {/* 5. Step 4: Faculty — Vertical Card with Circular Photo */}
      <section
        id="faculty"
        className="w-full py-12 sm:py-14 border-t border-sky-400/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-7">
          <div className="mb-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0B1221]/90 border border-sky-400/25 text-sky-300 text-xs font-bold mb-3">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Mentorship &amp; Guidance</span>
            </div>

            <h2 className="es-heading text-3xl sm:text-4xl text-white">
              Our Faculty
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
              Experienced educators guiding students through clear fundamentals and steady daily progress.
            </p>
          </div>

          <div className="flex flex-wrap gap-5">
            {FACULTY.map((member) => (
              <FacultyCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Step 5: About E.S. Foundation Footer — Multi-Column Layout with Location & WhatsApp Logos */}
      <footer
        id="contact"
        className="w-full mt-auto pt-12 pb-8 border-t border-sky-400/15 bg-[#060A13]/95"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-9 border-b border-sky-400/10">
            {/* Left Column: About E.S. Foundation (occupies generous balanced space) */}
            <div className="lg:col-span-5">
              <BrandLogo variant="navbar" />

              <h2 className="mt-4 text-lg font-bold text-white tracking-tight">
                About E.S. Foundation
              </h2>

              <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                E.S. Foundation Classes is an academic institute dedicated to building strong conceptual foundations, board readiness, and competitive exam confidence across Class 9th–12th, JEE, and NEET. Guided by daily{" "}
                <span className="text-sky-300 font-semibold">consistency</span>, structured practice, and attentive mentorship, we help students grow steadily step by step.
              </p>
            </div>

            {/* Middle Column: Address (Location Logo) & WhatsApp Contact (WhatsApp Logo) */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Address &amp; Connect
              </h3>

              <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
                <div className="w-8 h-8 rounded-lg bg-sky-400/10 border border-sky-400/25 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Address
                  </span>
                  <span className="block mt-0.5 font-medium text-white leading-snug">
                    Kasara Morh, Near Life Care Hospital, Kopaganj, Mau
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
                <div className="w-8 h-8 rounded-lg bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <WhatsAppIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    WhatsApp &amp; Phone
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-white">
                    <a
                      href="https://wa.me/917394907443"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-emerald-300 transition"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-emerald-400" />
                      <span>7394907443</span>
                    </a>
                    <span className="text-slate-600">·</span>
                    <a
                      href="https://wa.me/917800797878"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-emerald-300 transition"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-emerald-400" />
                      <span>7800797878</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Quick Sections */}
            <div className="lg:col-span-3 grid grid-cols-2 gap-6 text-xs sm:text-sm">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-3">
                  Institute
                </h3>
                <ul className="space-y-2 text-slate-300">
                  <li>
                    <a href="#home" className="hover:text-white transition">
                      Home
                    </a>
                  </li>
                  <li>
                    <a href="#achievers" className="hover:text-white transition">
                      Achievers
                    </a>
                  </li>
                  <li>
                    <a href="#faculty" className="hover:text-white transition">
                      Faculty
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-3">
                  Programs
                </h3>
                <ul className="space-y-2 text-slate-300">
                  <li>
                    <a href="#courses" className="hover:text-white transition">
                      Foundation
                    </a>
                  </li>
                  <li>
                    <a href="#courses" className="hover:text-white transition">
                      10th &amp; 12th Boards
                    </a>
                  </li>
                  <li>
                    <a href="#courses" className="hover:text-white transition">
                      JEE &amp; NEET
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} E.S. Foundation Classes. Built on{" "}
              <span className="text-sky-300 font-semibold">consistency</span>.
            </p>
            <p className="text-slate-500">
              Kopaganj, Mau · Live Digital Classrooms
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}