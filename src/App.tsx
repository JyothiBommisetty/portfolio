import { Editorial } from './Editorial';
import { DeskContainer } from './components/3d/DeskContainer';
import { WindowManagerProvider, APP_REGISTRY } from './context/WindowManagerContext';
import { AppId } from './types/os';
import { TopMenuBar } from './components/desktop/TopMenuBar';
import { DesktopIcon } from './components/desktop/DesktopIcon';
import { WindowFrame } from './components/desktop/WindowFrame';

import { VSCodeApp } from './components/apps/VSCodeApp';
import { TerminalApp } from './components/apps/TerminalApp';
import { LinuxApp } from './components/apps/LinuxApp';
import { LinksApp } from './components/apps/LinksApp';
import { ResumeApp } from './components/apps/ResumeApp';

const DESKTOP_ICON_ORDER: AppId[] = [
  'portfolio',
  'vscode',
  'terminal',
  'linux',
  'links',
  'resume',
];

export default function App() {
  return (
    <DeskContainer>
      {({ onZoomOut }) => (
        <WindowManagerProvider>
          <div className="relative w-full h-full overflow-clip flex flex-col bg-gradient-to-br from-[#fedfe8] via-[#fce7ed] to-[#fde2e8]">
            {new URLSearchParams(location.search).get('view') !== 'editorial' ? <>
            {/* Decorative ambient background glows */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-pink-300/30 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 -right-40 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-pink-200/35 rounded-full blur-3xl pointer-events-none" />

            {/* Top Menu Bar */}
            <TopMenuBar />

            {/* Main Desktop Area */}
            <div className="relative flex-1 w-full min-h-0 overflow-clip flex p-2.5 sm:p-3.5 gap-2.5 sm:gap-4">
              {/* Left Vertical App Icons */}
              <div className="flex flex-col gap-2 select-none py-1 z-20 flex-shrink-0">
                {DESKTOP_ICON_ORDER.map((id) => (
                  <DesktopIcon key={id} app={APP_REGISTRY[id]} />
                ))}
              </div>

              {/* Fixed Main Portfolio Window */}
              <div className="min-w-0 min-h-0 flex-1 h-full rounded-2xl overflow-clip shadow-[0_15px_45px_rgba(244,114,182,0.22)] border-2 border-pink-300 bg-[#fffdfd] flex flex-col z-10 transition-all">
                {/* Title Bar */}
                <div className="shrink-0 h-9 px-4 bg-gradient-to-r from-pink-200 via-pink-100 to-pink-200 border-b border-pink-300 flex items-center justify-between select-none">
                  <div className="flex items-center gap-2 group/dots">
                    <span className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] inline-block shadow-2xs" />
                    <span className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123] inline-block shadow-2xs" />
                    <span className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29] inline-block shadow-2xs" />
                  </div>

                </div>

                {/* Portfolio Application View */}
                <div className="portfolio-content"><Editorial onReplay={onZoomOut} /></div>
              </div>

            </div></> : <Editorial onReplay={onZoomOut} />}
            <div>
              {/* Pop-Up Windows / Tabs */}
              <WindowFrame id="vscode" subtitle="JYOTHI-WORKSPACE" githubUrl="https://github.com/JyothiBommisetty">
                <VSCodeApp />
              </WindowFrame>

              <WindowFrame id="terminal" subtitle="bash / zsh session">
                <TerminalApp />
              </WindowFrame>

              <WindowFrame id="linux" subtitle="LKML Patches & PRs">
                <LinuxApp />
              </WindowFrame>

              <WindowFrame id="links" subtitle="Firefox Start Page">
                <LinksApp />
              </WindowFrame>

              <WindowFrame id="resume" subtitle="Curriculum Vitae">
                <ResumeApp />
              </WindowFrame>

            </div>
          </div>
        </WindowManagerProvider>
      )}
    </DeskContainer>
  );
}
