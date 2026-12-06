import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';

export const ResumeApp: React.FC = () => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [activeView, setActiveView] = useState<'pages' | 'embed'>('pages');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const zoomIn = () => setZoomLevel((z) => Math.min(160, z + 15));
  const zoomOut = () => setZoomLevel((z) => Math.max(70, z - 15));
  const resetZoom = () => setZoomLevel(100);

  return (
    <div className="flex-1 bg-[#2a2a2e] text-gray-100 flex flex-col overflow-hidden text-xs select-none">
      {/* Resume Viewer Header Bar */}
      <div className="h-11 bg-[#1e1e20] border-b border-[#38383e] px-4 flex items-center justify-between gap-3 text-xs">
        {/* Left: Document Name & Page Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-medium text-pink-200">
            <FileText className="w-4 h-4 text-pink-400" />
            <span className="font-semibold text-white tracking-tight">Jyothi_Resume.pdf</span>
          </div>

          <span className="text-[#6e6e78]">|</span>

          <div className="flex items-center gap-1 text-[11px] font-mono text-[#a0a0aa]">
            <span>Page</span>
            <span className="font-bold text-white">{currentPage}</span>
            <span>of 2</span>
          </div>
        </div>

        {/* Center: Controls (Zoom & Navigation) */}
        <div className="hidden sm:flex items-center gap-2">
          {/* Page switchers */}
          <div className="flex items-center bg-[#2b2b30] rounded-lg border border-[#3e3e46] p-0.5">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className={`p-1 rounded hover:bg-[#3e3e48] text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer`}
              title="Page 1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[10px] font-mono">{currentPage} / 2</span>
            <button
              onClick={() => setCurrentPage(2)}
              disabled={currentPage === 2}
              className={`p-1 rounded hover:bg-[#3e3e48] text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer`}
              title="Page 2"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center bg-[#2b2b30] rounded-lg border border-[#3e3e46] p-0.5 text-[#cccccc]">
            <button
              onClick={zoomOut}
              className="p-1 rounded hover:bg-[#3e3e48] hover:text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={resetZoom}
              className="px-2 py-0.5 text-[10px] font-mono hover:text-white cursor-pointer"
              title="Reset Zoom"
            >
              {zoomLevel}%
            </button>
            <button
              onClick={zoomIn}
              className="p-1 rounded hover:bg-[#3e3e48] hover:text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-[#2b2b30] rounded-lg border border-[#3e3e46] p-0.5 text-[11px]">
            <button
              onClick={() => setActiveView('pages')}
              className={`px-2.5 py-0.5 rounded transition-colors cursor-pointer font-medium
                ${activeView === 'pages' ? 'bg-[#be123c] text-white font-semibold' : 'text-[#a0a0aa] hover:text-white'}
              `}
            >
              Document
            </button>
            <button
              onClick={() => setActiveView('embed')}
              className={`px-2.5 py-0.5 rounded transition-colors cursor-pointer font-medium
                ${activeView === 'embed' ? 'bg-[#be123c] text-white font-semibold' : 'text-[#a0a0aa] hover:text-white'}
              `}
            >
              Native PDF
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noreferrer"
            className="hidden xs:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2b2b30] hover:bg-[#3a3a42] text-gray-200 border border-[#404048] transition-colors text-[11px] cursor-pointer"
            title="Open in new browser tab"
          >
            <ExternalLink className="w-3 h-3 text-pink-400" />
            New Tab
          </a>

          <a
            href="/resume.pdf"
            download="Jyothi_Resume.pdf"
            className="px-3.5 py-1 rounded-lg bg-[#be123c] hover:bg-[#9f1239] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </a>
        </div>
      </div>

      {/* Viewer Area */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex flex-col items-center bg-[#252528]">
        {activeView === 'pages' ? (
          /* Multi-page High-Res Render View */
          <div
            className="flex flex-col items-center gap-8 transition-transform duration-150 origin-top"
            style={{ width: `${zoomLevel}%`, maxWidth: '850px' }}
          >
            {/* Page 1 */}
            <div className="w-full relative group">
              <div className="absolute -top-6 left-0 text-[10px] font-mono text-[#8c8c96] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#be123c]" />
                Page 1 of 2
              </div>
              <div className="rounded-lg overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-[#404048] bg-white">
                <img
                  src="/images/resume_page_1.png"
                  alt="Resume Page 1 — Jyothi"
                  className="w-full h-auto block select-auto"
                />
              </div>
            </div>

            {/* Page 2 */}
            <div className="w-full relative group pb-10">
              <div className="absolute -top-6 left-0 text-[10px] font-mono text-[#8c8c96] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#be123c]" />
                Page 2 of 2
              </div>
              <div className="rounded-lg overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-[#404048] bg-white">
                <img
                  src="/images/resume_page_2.png"
                  alt="Resume Page 2 — Jyothi"
                  className="w-full h-auto block select-auto"
                />
              </div>
            </div>
          </div>
        ) : (
          /* Native PDF Iframe Embed View */
          <div className="w-full h-full max-w-5xl rounded-xl overflow-hidden shadow-2xl border border-[#404048]">
            <iframe
              src="/resume.pdf"
              title="Jyothi's Resume"
              className="w-full h-full min-h-[600px] border-none bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
};
