export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  github: string;
  summary: string;
  featured?: boolean;
}

export interface LinuxContribution {
  id: string;
  project: string;
  component: string;
  description: string;
  status: 'Merged' | 'In Review' | 'Submitted' | 'Placeholder';
  link: string;
  date: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
  status: string;
  details: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface AchievementItem {
  org: string;
  title: string;
  desc: string;
}

export const PORTFOLIO_DATA = {
  personal: {
    name: "Jyothi",
    fullName: "Jyothi",
    workspaceName: "JYOTHI-WORKSPACE",
    role: "Computer Science Student | Software & Linux Developer | Aspiring Security Engineer",
    badgeRole1: "Software & Linux Developer",
    badgeRole2: "Aspiring Security Engineer",
    shortBio: "3rd-year Computer Science undergraduate at Siddhartha Academy of Higher Education. Deeply curious about Linux systems, low-level networking, cybersecurity, and quantum-inspired computing.",
    bioLong: "I'm a 3rd-year Computer Science undergraduate at Siddhartha Academy of Higher Education. My journey revolves around open-source systems, exploring Linux kernel internals, crafting defensive cyber-threat monitors, and researching post-quantum cryptography. Beyond individual coding, I co-founded Nova to engineer reliable web & Linux solutions and collaborate actively with the SPARC Foundation.",
    email: "jyothi.b09052007@gmail.com",
    mailto: "mailto:jyothi.b09052007@gmail.com",
    githubUrl: "https://github.com/JyothiBommisetty",
    linkedinUrl: "https://www.linkedin.com/in/bommisetty-jyoth/",
    resumePdfPath: "/resume.pdf",
    location: "Vijayawada, India",
    university: "Siddhartha Academy of Higher Education",
    yearOfStudy: "3rd Year (2024 - 2028)",
  },

  // Timeline list matching exact styling from reference screenshot
  heroTimeline: [
    {
      year: "'28",
      title: "B.Tech CSE @ Siddhartha Academy of Higher Education",
      subtitle: "3rd Year • CGPA 8.54 / 10",
      iconType: "education",
    },
    {
      year: "'24",
      title: "Intermediate (MPC) @ Sri Bhavishya, Vijayawada",
      subtitle: "Academic Excellence • 94%",
      iconType: "school",
    },
    {
      year: "'24",
      title: "Linux Kernel Contributor @ LKML",
      subtitle: "lore.kernel.org Patch Submission & Review",
      iconType: "linux",
    },
    {
      year: "'24",
      title: "Co-founder & Systems Architect @ Nova",
      subtitle: "Web Platforms & Hardened Linux Environments",
      iconType: "nova",
    },
    {
      year: "'24",
      title: "Campus Innovator @ SPARC Foundation",
      subtitle: "Hands-on Student Tech Workshops & Mentorship",
      iconType: "sparc",
    },
  ],

  badges: [
    {
      id: "linux",
      title: "Linux Contributor",
      subtitle: "LKML Patch Author",
      description: "Contributor to the Linux Kernel Mailing List and open-source systems.",
      color: "bg-rose-100 text-rose-700 border-rose-300",
      dot: "bg-rose-500",
    },
    {
      id: "sparc",
      title: "SPARC Innovator",
      subtitle: "Campus Innovator",
      description: "Driving innovation and peer tech workshops at SPARC Foundation.",
      color: "bg-amber-100 text-amber-800 border-amber-300",
      dot: "bg-amber-500",
    },
    {
      id: "nova",
      title: "Nova Co-founder",
      subtitle: "Web & Linux Services",
      description: "Co-founded Nova providing tailored web architecture and Linux infrastructure.",
      color: "bg-purple-100 text-purple-700 border-purple-300",
      dot: "bg-purple-500",
    },
  ],

  education: [
    {
      degree: "B.Tech in Computer Science and Engineering",
      institution: "Siddhartha Academy of Higher Education",
      period: "2024 - 2028",
      score: "CGPA 8.54 / 10",
      status: "3rd Year Undergraduate",
      details: "Focusing on Systems Programming, Operating Systems, Computer Networks, and Cryptography.",
    },
    {
      degree: "Intermediate (MPC)",
      institution: "Sri Bhavishya, Vijayawada",
      period: "2022 - 2024",
      score: "94%",
      status: "Completed",
      details: "Rigorous focus on Higher Mathematics, Physics, and Analytical Problem Solving.",
    },
    {
      degree: "Secondary School Certificate (10th)",
      institution: "Sri Chaitanya, Vijayawada",
      period: "2022",
      score: "85%",
      status: "Completed",
      details: "Foundation in science, mathematics, and early programming logic.",
    },
  ] as EducationItem[],

  skills: [
    {
      category: "Systems & Linux",
      items: ["Linux Kernel & LKML", "Bash / Shell Scripting", "C / C++", "POSIX APIs", "Git & Patch Workflows", "Vim / VS Code", "Systemd / sysfs"],
    },
    {
      category: "Security & Networking",
      items: ["TCP/IP & OSI Stack", "Wireshark Packet Analysis", "Threat Detection Dashboards", "Post-Quantum Cryptography (PQC)", "Firewalls & Rule Audits"],
    },
    {
      category: "Full Stack & Tooling",
      items: ["Python", "JavaScript / TypeScript", "React", "Node.js", "Tailwind CSS", "RESTful APIs", "FastAPI"],
    },
    {
      category: "Advanced & Emerging",
      items: ["Quantum-Inspired Heuristics", "Single-Cell Clustering", "Simulated Annealing", "Hybrid Cryptosystems"],
    },
  ] as SkillCategory[],

  projects: [
    {
      id: "smritilens",
      title: "SmritiLens",
      tagline: "Intelligent visual memory & cognitive assistive system",
      description: "An AI-powered assistive vision system designed to capture, index, and retrieve key visual memories and information in real-time.",
      tech: ["Python", "Computer Vision", "AI/ML", "React"],
      github: "https://github.com/JyothiBommisetty/SmritiLens",
      summary: "SmritiLens is an assistive cognitive vision application that analyzes camera input, indexes visual events, and lets users search through past seen moments with natural language.",
      featured: true,
    },
    {
      id: "threat-dashboard",
      title: "Cyber-Threat Detection Dashboard",
      tagline: "Real-time network anomaly detection & telemetry monitoring",
      description: "Comprehensive cybersecurity operations dashboard tracking live packet telemetry, malicious traffic anomalies, and automated rule alerting.",
      tech: ["Python", "FastAPI", "React", "Tailwind CSS", "Snort / Suricata"],
      github: "https://github.com/JyothiBommisetty/Cyber-Threat-Detection-Dashboard",
      summary: "Engineered to deliver live traffic visualization, anomaly scoring, port-scan alerts, and interactive security telemetry for small-to-medium networks.",
      featured: true,
    },
    {
      id: "pqc-toolkit",
      title: "Automated Hybrid Migration Toolkit (PQC)",
      tagline: "Post-Quantum Cryptography transition engine",
      description: "Tooling and automated test harnesses to migrate classical cryptographic suites (RSA/ECC) to hybrid post-quantum schemes (ML-KEM / ML-DSA).",
      tech: ["C++", "Python", "PQC", "OpenSSL", "Cryptography"],
      github: "https://github.com/JyothiBommisetty/Automated-Hybrid-Migration-Toolkit-PQC",
      summary: "Addresses quantum computing threats by automating the identification of vulnerable cipher suites and validating dual-key hybrid handshakes.",
      featured: true,
    },
    {
      id: "quantum-clustering",
      title: "Quantum-Inspired Optimization for Single-Cell Clustering",
      tagline: "High-dimensional genomics clustering with quantum heuristics",
      description: "Applies simulated annealing and quantum-inspired heuristic optimization to resolve high-noise clusters in massive single-cell RNA-seq datasets.",
      tech: ["Python", "NumPy", "Quantum Computing", "Bioinformatics"],
      github: "https://github.com/JyothiBommisetty/Quantum-Inspired-Optimization-Single-Cell",
      summary: "Uses quantum tunneling simulation heuristics to break out of local minima in high-dimensional biological data clustering.",
      featured: true,
    },
    {
      id: "lit-disc",
      title: "LIT-DISC",
      tagline: "Lightweight distributed inter-system communication protocol",
      description: "A fault-tolerant, low-latency messaging and consensus library for distributed nodes in constrained network environments.",
      tech: ["Go", "C", "Networking", "Distributed Systems"],
      github: "https://github.com/JyothiBommisetty/LIT-DISC",
      summary: "Lightweight custom RPC protocol with heartbeat monitors, binary framing, and fast leader-election algorithms for edge computing clusters.",
      featured: false,
    },
    {
      id: "floatchat",
      title: "FloatChat",
      tagline: "Contextual floating collaborative chat layer",
      description: "A lightweight, embeddable floating overlay providing seamless contextual real-time messaging across web platforms.",
      tech: ["TypeScript", "WebSockets", "React", "Node.js"],
      github: "https://github.com/JyothiBommisetty/FloatChat",
      summary: "Drop-in floating collaboration widget featuring WebSocket broadcasting, Markdown rendering, and client-side encryption.",
      featured: false,
    },
  ] as Project[],

  linuxContributions: [
    {
      id: "kernel-patch-1",
      project: "Linux Kernel Mailing List (LKML)",
      component: "lore.kernel.org / Kernel Patch Submission",
      description: "Active contribution and patch submission thread sent to the Linux Kernel development community.",
      status: "Submitted",
      link: "https://lore.kernel.org/all/CAOCJsgwxy9tYUuaP1jjjo=BfiqG-iGfTgL=E3530Oz01MX6jcA@mail.gmail.com/?utm_source=chatgpt.com",
      date: "2024",
    },
    {
      id: "kernel-patch-2",
      project: "Linux Kernel Subsystem [Placeholder]",
      component: "Documentation & Fixes [Placeholder]",
      description: "[Placeholder] Patch entry reserved for upcoming upstream PR. Replace with your PR link.",
      status: "Placeholder",
      link: "https://lore.kernel.org/",
      date: "Upcoming",
    },
    {
      id: "kernel-patch-3",
      project: "Open Source Systems [Placeholder]",
      component: "Network Drivers / Sysfs [Placeholder]",
      description: "[Placeholder] Upstream enhancement for system observability and networking utilities.",
      status: "Placeholder",
      link: "https://github.com/JyothiBommisetty",
      date: "Upcoming",
    },
  ] as LinuxContribution[],

  nova: {
    name: "Nova",
    tagline: "Web & Linux Infrastructure Services",
    role: "Co-Founder & Systems Architect",
    summary: "Co-founded Nova to build tailor-made, highly reliable web experiences and secure, hardened Linux deployments for organizations and innovative ventures.",
    services: [
      {
        title: "Modern Web Engineering",
        desc: "Custom responsive web apps with fast rendering, dynamic animations, and robust API backends.",
      },
      {
        title: "Linux Server Hardening",
        desc: "Secure VPS setup, SSH key management, firewall lockdown (UFW/iptables), and kernel parameter tuning.",
      },
      {
        title: "Network & Systems Auditing",
        desc: "Security health checks, DNS/SSL configuration, and latency optimization.",
      },
      {
        title: "Automated Deployments",
        desc: "Continuous integration workflows, Docker containerization, and monitoring.",
      },
    ],
  },

  achievements: [
    {
      org: "Cisco Networking Academy",
      title: "Cisco Network Architecture & Security",
      desc: "Demonstrated proficiency in TCP/IP configuration, packet switching, subnetting, and defensive protocol design.",
    },
    {
      org: "NPTEL",
      title: "Academic Excellence & Certifications",
      desc: "Top percentile achievements in core computer science, discrete math, and algorithm courses.",
    },
    {
      org: "AICTE",
      title: "National Engineering & Innovation Initiatives",
      desc: "Active participant in technical hackathons, systems problem statements, and peer innovation programs.",
    },
    {
      org: "WISER Quantum",
      title: "WISER Quantum Computing Cohort",
      desc: "Selected student explorer researching quantum gates, superposition algorithms, and post-quantum cryptanalysis.",
    },
  ] as AchievementItem[],

  credits: {
    title: "Credits & Inspiration",
    note: "Designed and built as a personal interactive Desktop Operating System.",
    inspiredBy: "Inspired by modern retro-pastel desktop aesthetics and developer workspaces.",
    tools: [
      "React 19 & TypeScript",
      "Tailwind CSS v4",
      "Framer Motion (Window Manager & Animations)",
      "Lucide React Icons",
      "Vite",
    ],
  },
};
