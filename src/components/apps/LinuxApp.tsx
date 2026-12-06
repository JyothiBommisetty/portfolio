import React from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { Terminal, Shield, ArrowUpRight, Cpu } from 'lucide-react';

export const LinuxApp: React.FC = () => {
  return (
    <div className="flex-1 bg-[#fffbfd] text-gray-800 p-6 md:p-8 overflow-y-auto space-y-6 text-sm">
      {/* Intro Header */}
      <div className="space-y-3 pb-4 border-b border-pink-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-serif-heading text-gray-900">
              Linux Kernel & Open Source Contributions
            </h2>
            <p className="text-xs text-pink-800 font-medium">
              Patch Submissions, LKML Threads & Systems Engineering
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-pink-50/50 p-4 rounded-xl border border-pink-100">
          My passion lies in low-level systems programming, OS kernels, and Unix architecture.
          Below is a record of patch submissions to the <strong>Linux Kernel Mailing List (LKML)</strong>, along with slots reserved for ongoing patch reviews and open source PRs.
        </p>
      </div>

      {/* Contributions Table / Cards */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-pink-900/70">
          Contribution Records
        </h3>

        <div className="space-y-3">
          {PORTFOLIO_DATA.linuxContributions.map((item) => {
            const isPlaceholder = item.status === 'Placeholder';

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all ${
                  isPlaceholder
                    ? 'bg-gray-50/60 border-dashed border-gray-300 opacity-75'
                    : 'bg-white border-pink-200/90 shadow-xs hover:border-pink-400'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-gray-900">
                        {item.project}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          item.status === 'Merged'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : item.status === 'Submitted'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {item.date}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-pink-800">
                      {item.component}
                    </div>
                  </div>

                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-pink-700 hover:text-pink-900 bg-pink-50 hover:bg-pink-100 border border-pink-200 transition-colors self-start sm:self-auto cursor-pointer"
                    >
                      {isPlaceholder ? 'Placeholder Link' : 'View LKML Thread'}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <p className="text-xs text-gray-600 mt-2.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Linux Philosophy / Tooling */}
      <div className="pt-4 border-t border-pink-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-white border border-pink-100 space-y-1.5">
          <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-pink-600" />
            Patch Submission Workflow
          </span>
          <p className="text-xs text-gray-600">
            Familiar with <code className="bg-pink-50 text-pink-800 px-1 py-0.5 rounded">git format-patch</code>, <code className="bg-pink-50 text-pink-800 px-1 py-0.5 rounded">git send-email</code>, LKML conventions, and checkpatch.pl linters.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-pink-100 space-y-1.5">
          <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-pink-600" />
            Kernel & Security Focus
          </span>
          <p className="text-xs text-gray-600">
            Investigating memory-safety mitigations, post-quantum crypto in kernel space, and lightweight anomaly tracing.
          </p>
        </div>
      </div>
    </div>
  );
};
