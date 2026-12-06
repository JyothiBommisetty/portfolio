import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { useWindowManager } from '../../context/WindowManagerContext';
import {
  Search,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Plus,
  Mail,
  FileText,
  Terminal,
  Cpu,
  ShieldCheck,
  Star,
  Menu,
} from 'lucide-react';

// Crisp SVGs for Github and LinkedIn
const GithubIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.77v8.37H6.46v-8.37M7.84 6.2a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z"/>
  </svg>
);

export const LinksApp: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { openApp } = useWindowManager();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
    }
  };

  const bookmarks = [
    {
      title: 'GitHub',
      sub: '@JyothiBommisetty',
      url: PORTFOLIO_DATA.personal.githubUrl,
      icon: GithubIcon,
      color: 'bg-gray-900 text-white',
    },
    {
      title: 'LinkedIn',
      sub: '/in/bommisetty-jyoth',
      url: PORTFOLIO_DATA.personal.linkedinUrl,
      icon: LinkedinIcon,
      color: 'bg-blue-600 text-white',
    },
    {
      title: 'Email',
      sub: 'Direct Message',
      url: PORTFOLIO_DATA.personal.mailto,
      icon: Mail,
      color: 'bg-rose-500 text-white',
    },
    {
      title: 'LKML Patch',
      sub: 'Kernel Mailing List',
      url: PORTFOLIO_DATA.linuxContributions[0].link,
      icon: Cpu,
      color: 'bg-amber-600 text-white',
    },
    {
      title: 'Resume',
      sub: 'Open PDF Viewer',
      action: () => openApp('resume'),
      icon: FileText,
      color: 'bg-pink-600 text-white',
    },
    {
      title: 'Terminal',
      sub: 'CLI Shell',
      action: () => openApp('terminal'),
      icon: Terminal,
      color: 'bg-purple-700 text-white',
    },
  ];

  return (
    <div className="flex-1 flex flex-col text-gray-800 text-xs select-none overflow-hidden relative bg-white">
      {/* Grid Pattern Background Layer */}
      <div
        className="absolute inset-0 pointer-events-none opacity-85 z-0"
        style={{
          backgroundImage: `url('/images/browser_grid_bg.png')`,
          backgroundRepeat: 'repeat',
          backgroundSize: '141px auto',
        }}
      />
      {/* Soft gradient wash to ensure text readability while grid stays crisp */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white/60 via-white/40 to-white/70 z-0" />

      {/* Firefox Browser Navigation Toolbar */}
      <div className="relative z-10 h-10 bg-white/95 border-b border-gray-200/80 px-3 flex items-center justify-between gap-3 backdrop-blur-md shadow-xs">
        {/* Navigation Arrows & Refresh */}
        <div className="flex items-center gap-1 text-gray-500">
          <button
            className="p-1 rounded-md hover:bg-gray-100 hover:text-gray-900 cursor-pointer transition-colors"
            title="Back"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            className="p-1 rounded-md hover:bg-gray-100 hover:text-gray-900 cursor-pointer transition-colors"
            title="Forward"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            className="p-1 rounded-md hover:bg-gray-100 hover:text-gray-900 cursor-pointer transition-colors"
            title="Reload"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Firefox Awesome Bar / URL Bar */}
        <div className="flex-1 max-w-xl mx-2">
          <div className="h-7 px-3 bg-gray-50/90 hover:bg-white border border-gray-300/80 rounded-lg flex items-center justify-between gap-2 text-[11px] text-gray-700 font-mono shadow-2xs transition-colors">
            <div className="flex items-center gap-2 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span className="truncate text-gray-600">about:home</span>
            </div>
            <Star className="w-3 h-3 text-gray-400 hover:text-amber-500 cursor-pointer flex-shrink-0" />
          </div>
        </div>

        {/* Right side Firefox controls */}
        <div className="flex items-center gap-1.5 text-gray-500">
          <button
            className="p-1 rounded-md hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
            title="New Tab"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            className="p-1 rounded-md hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
            title="Firefox Menu"
          >
            <Menu className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Firefox Start Page Content over Grid Design */}
      <div className="relative z-10 flex-1 overflow-y-auto p-6 md:p-10 flex flex-col items-center justify-center space-y-7">
        {/* Firefox Logo & Branding */}
        <div className="text-center flex flex-col items-center space-y-2.5">
          <h1><img src="/images/firefox-browser.png" width="64" height="64" alt="Firefox" /></h1>
          <p className="text-xs text-gray-600 font-medium">
            Explore Jyothi's External Profiles & Resources
          </p>
        </div>

        {/* Firefox Search Bar */}
        <form
          onSubmit={handleSearch}
          className="w-full max-w-md relative flex items-center shadow-md rounded-xl"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search with Firefox or enter address..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/95 backdrop-blur-md border border-gray-300 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
          />
          <Search className="w-4 h-4 text-orange-500 absolute left-3.5 pointer-events-none" />
        </form>

        {/* Bookmarks / Top Sites Section */}
        <div className="w-full max-w-xl space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
              Top Sites & Shortcuts
            </span>
            <span className="text-[10px] text-gray-500 font-mono">
              6 pinned
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {bookmarks.map((bm, idx) => {
              const Icon = bm.icon;
              const isAction = !!bm.action;

              const cardContent = (
                <div className="p-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-sm hover:shadow-lg hover:border-orange-400 transition-all flex flex-col items-center text-center group cursor-pointer">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform ${bm.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-gray-900 group-hover:text-orange-600 transition-colors">
                    {bm.title}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono mt-0.5 truncate max-w-full">
                    {bm.sub}
                  </span>
                </div>
              );

              if (isAction) {
                return (
                  <button key={idx} onClick={bm.action} className="text-left w-full cursor-pointer">
                    {cardContent}
                  </button>
                );
              }

              return (
                <a
                  key={idx}
                  href={bm.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block cursor-pointer"
                >
                  {cardContent}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
