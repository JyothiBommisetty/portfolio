import React, { useState } from 'react';
import { PORTFOLIO_DATA, Project } from '../../data/portfolioData';
import { useWindowManager } from '../../context/WindowManagerContext';
import {
  FileText,
  Mail,
  GraduationCap,
  ArrowUpRight,
  ShieldCheck,
  Terminal,
  Cpu,
  Info,
  School,
  Sparkles,
  Rocket,
  ChevronRight,
} from 'lucide-react';

export const PortfolioApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'about' | 'projects' | 'contact'>('home');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { openApp } = useWindowManager();

  const scrollToSection = (tab: 'home' | 'about' | 'projects' | 'contact') => {
    setActiveTab(tab);
    if (tab === 'home') {
      const container = document.getElementById('portfolio-scroll-container');
      container?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(`section-${tab}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#fffbfd] text-gray-800 overflow-hidden text-sm">
      {/* ================= SUB-NAVIGATION BAR ================= */}
      {/* Matches exact reference screenshot: Serif title on left, tabs + solid berry Resume pill on right */}
      <header className="h-14 border-b border-pink-100/90 bg-white/90 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="font-serif-heading text-xl sm:text-2xl font-bold tracking-tight text-gray-900">
            Jyothi's Workstation
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 sm:gap-4 text-xs font-medium">
          {(['home', 'about', 'projects', 'contact'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => scrollToSection(tab)}
              className={`px-2.5 py-1 rounded-md capitalize transition-colors cursor-pointer
                ${activeTab === tab
                  ? 'text-gray-900 font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
                }
              `}
            >
              {tab}
            </button>
          ))}

          {/* Deep Berry Resume Pill Button matching reference */}
          <button
            onClick={() => openApp('resume')}
            className="ml-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#be123c] hover:bg-[#9f1239] text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3 h-3" />
            Resume
          </button>
        </div>
      </header>

      {/* Scrolling Page Content */}
      <div id="portfolio-scroll-container" className="flex-1 overflow-y-auto p-6 md:p-10 space-y-20 max-w-5xl mx-auto w-full">
        {/* ================= HERO SECTION (MATCHING REFERENCE IMAGE 1) ================= */}
        <section id="section-home" className="scroll-mt-6 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Headline, Role Badges, Timeline List, Action Buttons */}
            <div className="lg:col-span-7 space-y-5">
              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif-heading font-medium tracking-tight text-gray-900 leading-none">
                Hi, I'm <span className="italic font-serif-heading font-normal text-[#be123c]">Jyothi</span>
              </h1>

              {/* Role Pill Badges (Deep Berry solid pills with white text) */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="px-3.5 py-1 rounded-full bg-[#be123c] text-white font-medium text-xs tracking-tight shadow-xs">
                  {PORTFOLIO_DATA.personal.badgeRole1}
                </span>
                <span className="px-3.5 py-1 rounded-full bg-[#be123c] text-white font-medium text-xs tracking-tight shadow-xs">
                  {PORTFOLIO_DATA.personal.badgeRole2}
                </span>
              </div>

              {/* Compact Timeline List matching reference image layout */}
              <div className="space-y-3 pt-2 text-xs text-gray-700">
                {/* 1. College / B.Tech */}
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center flex-shrink-0">
                    <GraduationCap className="w-3 h-3 text-[#be123c]" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900 mr-1.5 font-mono text-[11px]">'28</span>
                    <span className="font-medium text-gray-800">B.Tech CSE @ Siddhartha Academy of Higher Education</span>
                    <span className="text-gray-500 ml-1.5 text-[11px]">(CGPA 8.54)</span>
                  </div>
                </div>

                {/* 2. Intermediate */}
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center flex-shrink-0">
                    <School className="w-3 h-3 text-[#be123c]" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900 mr-1.5 font-mono text-[11px]">'24</span>
                    <span className="font-medium text-gray-800">Intermediate (MPC) @ Sri Bhavishya, Vijayawada</span>
                    <span className="text-gray-500 ml-1.5 text-[11px]">(94%)</span>
                  </div>
                </div>

                {/* 3. Linux Kernel Contributor */}
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center flex-shrink-0">
                    <Cpu className="w-3 h-3 text-[#be123c]" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900 mr-1.5 font-mono text-[11px]">'24</span>
                    <span className="font-medium text-gray-800">Linux Kernel Contributor @ LKML (lore.kernel.org)</span>
                  </div>
                </div>

                {/* 4. Nova Co-founder */}
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                    <Rocket className="w-3 h-3 text-purple-700" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900 mr-1.5 font-mono text-[11px]">'24</span>
                    <span className="font-medium text-gray-800">Co-founder & Systems Architect @ Nova</span>
                  </div>
                </div>

                {/* 5. SPARC Foundation */}
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3 h-3 text-amber-700" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900 mr-1.5 font-mono text-[11px]">'24</span>
                    <span className="font-medium text-gray-800">Campus Innovator @ SPARC Foundation</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Solid Berry View Resume + Bordered See My Work */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                <button
                  onClick={() => openApp('resume')}
                  className="px-6 py-2.5 rounded-full bg-[#be123c] hover:bg-[#9f1239] text-white font-semibold text-xs tracking-tight shadow-md shadow-rose-200 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  View resume
                </button>

                <button
                  onClick={() => scrollToSection('projects')}
                  className="px-6 py-2.5 rounded-full bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-semibold text-xs tracking-tight shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  See my work
                  <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                </button>

                <button
                  onClick={() => openApp('terminal')}
                  className="px-4 py-2.5 rounded-full bg-gray-900 hover:bg-black text-pink-200 font-mono text-xs shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Open Terminal"
                >
                  <Terminal className="w-3.5 h-3.5 text-pink-400" />
                  Terminal
                </button>
              </div>
            </div>

            {/* Right Column: 3-Image Photo Collage matching Reference Image 1 */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              {/* Left Tall Photo (Jyothi in college ID lanyard) */}
              <div className="h-64 sm:h-72 lg:h-80 rounded-2xl overflow-hidden shadow-sm border border-pink-200/80 bg-pink-100 group">
                <img
                  src="/images/jyothi-college.jpeg"
                  alt="Jyothi"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Right Stacked Photos */}
              <div className="flex flex-col gap-3.5 h-64 sm:h-72 lg:h-80">
                {/* Top Image: Siddhartha Engineering College Campus */}
                <div className="flex-1 rounded-2xl overflow-hidden shadow-sm border border-pink-200/80 bg-pink-100 group">
                  <img
                    src="/images/siddhartha-campus.jpeg"
                    alt="Siddhartha Engineering College"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Bottom Image: Jyothi at DevFest Hyderabad 2026 DevOps & Cybersecurity */}
                <div className="flex-1 rounded-2xl overflow-hidden shadow-sm border border-pink-200/80 bg-pink-100 group">
                  <img
                    src="/images/jyothi-devfest.jpeg"
                    alt="DevFest Hyderabad 2026 — DevOps & Cybersecurity"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= WHERE I'VE WORKED & CONTRIBUTED SECTION ================= */}
        <section id="section-experience" className="space-y-6 pt-6 border-t border-pink-100/80 scroll-mt-6">
          <div className="space-y-1">
            <h2 className="text-3xl font-serif-heading font-medium tracking-tight text-gray-900">
              Where I've <span className="italic font-serif-heading font-normal text-[#be123c]">worked & contributed</span>
            </h2>
            <p className="text-xs text-gray-500">
              Hands-on contributions to systems, kernel mailing lists, and community platforms.
            </p>
          </div>

          <div className="space-y-4">
            {/* 1. Linux Kernel LKML Submission */}
            <div className="p-5 rounded-2xl bg-white border border-pink-100 shadow-xs hover:border-pink-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-sm">
                    Linux Kernel Mailing List (LKML)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                    Patch Submitted
                  </span>
                </div>
                <div className="text-xs text-[#be123c] font-mono">
                  lore.kernel.org / Kernel Patch Submission Thread
                </div>
                <p className="text-xs text-gray-600 max-w-2xl pt-1">
                  Authored and submitted patch contribution to the Linux Kernel development threads. Validated with standard kernel git workflow and linters.
                </p>
              </div>

              <a
                href={PORTFOLIO_DATA.linuxContributions[0].link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#be123c] bg-pink-50 hover:bg-pink-100 border border-pink-200 transition-colors self-start md:self-auto cursor-pointer"
              >
                View Thread
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* 2. Nova Co-founder */}
            <div className="p-5 rounded-2xl bg-white border border-pink-100 shadow-xs hover:border-pink-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-sm">
                    Nova — Web & Linux Services
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                    Co-founder & Systems Architect
                  </span>
                </div>
                <div className="text-xs text-purple-800 font-mono">
                  Production Web Architecture & Hardened VPS Hosting
                </div>
                <p className="text-xs text-gray-600 max-w-2xl pt-1">
                  Co-founded Nova with a peer to build tailor-made, highly reliable web experiences, secure Linux server configurations, firewall setups, and CI/CD pipelines.
                </p>
              </div>

              <div className="text-xs text-gray-500 font-mono self-start md:self-auto">
                2024 — Present
              </div>
            </div>

            {/* 3. SPARC Foundation */}
            <div className="p-5 rounded-2xl bg-white border border-pink-100 shadow-xs hover:border-pink-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-sm">
                    SPARC Foundation
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                    Campus Innovator
                  </span>
                </div>
                <div className="text-xs text-amber-800 font-mono">
                  Student Technical Mentorship & Systems Workshops
                </div>
                <p className="text-xs text-gray-600 max-w-2xl pt-1">
                  Leading peer development workshops, open-source sessions, and driving collaborative tech initiatives on campus.
                </p>
              </div>

              <div className="text-xs text-gray-500 font-mono self-start md:self-auto">
                2024 — Present
              </div>
            </div>
          </div>
        </section>

        {/* ================= ABOUT SECTION ================= */}
        <section id="section-about" className="space-y-6 pt-6 border-t border-pink-100/80 scroll-mt-6">
          <div className="space-y-1">
            <h2 className="text-3xl font-serif-heading font-medium tracking-tight text-gray-900">
              Curiosity, security & <span className="italic font-serif-heading font-normal text-[#be123c]">systems depth</span>
            </h2>
            <p className="text-xs text-gray-500">
              Who I am, what I study, and what drives my engineering practice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4 text-gray-700 leading-relaxed text-xs sm:text-sm bg-white p-6 rounded-2xl border border-pink-100 shadow-xs">
              <p>{PORTFOLIO_DATA.personal.bioLong}</p>
              <div className="p-4 rounded-xl bg-pink-50/60 border border-pink-200/60 text-xs text-pink-900 space-y-2">
                <div className="font-bold flex items-center gap-1.5 text-pink-800">
                  <ShieldCheck className="w-4 h-4 text-[#be123c]" />
                  Active Areas of Inquiry
                </div>
                <p>
                  Post-Quantum Cryptography transitions (ML-KEM / ML-DSA), raw network telemetry packet sniffing, quantum-inspired annealing for biological clustering, and POSIX system tooling.
                </p>
              </div>
            </div>

            {/* Nova Spotlight */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-pink-50 border border-purple-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                    Co-Founder
                  </span>
                  <Cpu className="w-4 h-4 text-purple-600" />
                </div>
                <h3 className="font-bold text-base text-gray-900 mt-2">
                  {PORTFOLIO_DATA.nova.name}
                </h3>
                <p className="text-xs text-purple-900/80 font-medium mt-0.5">
                  {PORTFOLIO_DATA.nova.tagline}
                </p>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  {PORTFOLIO_DATA.nova.summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-purple-100/80 space-y-1">
                {PORTFOLIO_DATA.nova.services.slice(0, 2).map((srv, i) => (
                  <div key={i} className="text-[11px] text-gray-700 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span className="font-medium">{srv.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Technical Skills Categorized */}
          <div className="space-y-3 pt-4">
            <h3 className="text-lg font-bold font-serif-heading text-gray-900">
              Technical Competencies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PORTFOLIO_DATA.skills.map((cat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white border border-pink-100 shadow-2xs space-y-2.5"
                >
                  <h4 className="font-bold text-xs text-[#be123c] uppercase tracking-wider">
                    {cat.category}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.items.map((item, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-pink-50 text-[11px] font-medium text-pink-800 border border-pink-100"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= PROJECTS SECTION ================= */}
        <section id="section-projects" className="space-y-6 pt-6 border-t border-pink-100/80 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-3xl font-serif-heading font-medium tracking-tight text-gray-900">
                Featured <span className="italic font-serif-heading font-normal text-[#be123c]">projects</span>
              </h2>
              <p className="text-xs text-gray-500">
                Codebases exploring AI vision, packet telemetry, cryptography, and distributed protocols.
              </p>
            </div>
            <button
              onClick={() => openApp('vscode')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-100/80 hover:bg-pink-200/80 text-pink-900 font-semibold text-xs border border-pink-200 transition-all cursor-pointer self-start sm:self-auto"
            >
              <Cpu className="w-3.5 h-3.5 text-[#be123c]" />
              Explore in VS Code
            </button>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PORTFOLIO_DATA.projects.map((proj) => (
              <div
                key={proj.id}
                className="p-5 rounded-2xl bg-white border border-pink-100/90 shadow-2xs hover:shadow-md hover:border-pink-300 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base text-gray-900 group-hover:text-[#be123c] transition-colors">
                      {proj.title}
                    </h3>
                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1 rounded-md text-gray-400 hover:text-[#be123c] hover:bg-pink-50 transition-colors"
                      title="Open GitHub Repository"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>

                  <p className="text-xs text-[#be123c] font-medium mt-1">
                    {proj.tagline}
                  </p>

                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                    {proj.description}
                  </p>

                  {/* Tech stack pills */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {proj.tech.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-pink-50 text-pink-700 border border-pink-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card footer with summary and open repo */}
                <div className="pt-4 mt-4 border-t border-pink-50 flex items-center justify-between text-xs">
                  <button
                    onClick={() => setSelectedProject(proj)}
                    className="inline-flex items-center gap-1 font-semibold text-[#be123c] hover:text-[#9f1239] transition-colors cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Summary
                  </button>

                  <a
                    href={proj.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-gray-500 hover:text-gray-900 transition-colors"
                  >
                    GitHub
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= CONTACT SECTION ================= */}
        <section id="section-contact" className="space-y-6 pt-6 border-t border-pink-100/80 scroll-mt-6 pb-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-serif-heading font-medium tracking-tight text-gray-900">
              Let's <span className="italic font-serif-heading font-normal text-[#be123c]">connect</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Feel free to reach out for software collaborations, Linux experiments, or security discussions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a
              href={PORTFOLIO_DATA.personal.mailto}
              className="p-5 rounded-2xl bg-white border border-pink-100/90 shadow-2xs hover:shadow-md hover:border-pink-300 transition-all flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-pink-100 text-[#be123c] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Mail className="w-5 h-5" />
              </div>
              <span className="font-bold text-xs text-gray-900">Email Me</span>
              <span className="text-[11px] text-[#be123c] font-mono mt-1 break-all">
                {PORTFOLIO_DATA.personal.email}
              </span>
            </a>

            <a
              href={PORTFOLIO_DATA.personal.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-white border border-pink-100/90 shadow-2xs hover:shadow-md hover:border-pink-300 transition-all flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <span className="font-bold text-xs text-gray-900">LinkedIn</span>
              <span className="text-[11px] text-blue-700 font-mono mt-1">
                /in/bommisetty-jyoth
              </span>
            </a>

            <a
              href={PORTFOLIO_DATA.personal.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-white border border-pink-100/90 shadow-2xs hover:shadow-md hover:border-pink-300 transition-all flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-800 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Terminal className="w-5 h-5" />
              </div>
              <span className="font-bold text-xs text-gray-900">GitHub</span>
              <span className="text-[11px] text-gray-700 font-mono mt-1">
                @JyothiBommisetty
              </span>
            </a>
          </div>
        </section>
      </div>

      {/* Project Summary Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-pink-200 max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg text-gray-900">{selectedProject.title}</h3>
                <p className="text-xs text-[#be123c] font-medium">{selectedProject.tagline}</p>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="w-7 h-7 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-900 flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-pink-50/50 border border-pink-100 text-xs text-gray-700 leading-relaxed">
              <span className="font-bold text-pink-900 block mb-1">Architecture Summary:</span>
              {selectedProject.summary}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selectedProject.tech.map((t, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-pink-100 text-pink-800"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Close
              </button>
              <a
                href={selectedProject.github}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#be123c] text-white hover:bg-[#9f1239] flex items-center gap-1 cursor-pointer"
              >
                Open on GitHub
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
