import React, { useState, useRef, useEffect } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { useWindowManager } from '../../context/WindowManagerContext';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'system' | 'error' | 'success';
  text: string;
}

export const TerminalApp: React.FC = () => {
  const { openApp } = useWindowManager();
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<TerminalLine[]>([
    {
      id: 'welcome-1',
      type: 'system',
      text: "J Welcome to Jyothi's Workstation (jyothi.exe)",
    },
    {
      id: 'welcome-2',
      type: 'system',
      text: "Type 'help' to see the available commands, or explore projects.",
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const newHistory: TerminalLine[] = [
      ...history,
      { id: Date.now() + '-in', type: 'input', text: `jyothi@desk ~ % ${trimmed}` },
    ];

    const parts = trimmed.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    switch (cmd) {
      case 'resume': openApp('resume'); break;
      case 'journey': newHistory.push({id: String(Date.now()), type:'output', text: PORTFOLIO_DATA.heroTimeline.slice(2).map(x=>x.title).join('\n')}); break;
      case 'help':
        newHistory.push({
          id: Date.now() + '-out',
          type: 'output',
          text: `Available Commands: about, projects, journey, opensource, resume
  • help                 - Show this help menu
  • whoami               - Display profile & background summary
  • ls [projects]        - List workspace files and featured projects
  • summary <project>    - Show architectural overview of a project
  • open <project|app>   - Launch project on GitHub or open an OS app
  • contact              - Display contact links (email, GitHub, LinkedIn)
  • education            - View academic scores and timeline
  • skills               - List technical skill categories
  • linux                - View Linux kernel contribution details
  • sudo hire-me         - Run secret recruiter diagnostic!
  • clear                - Clear the terminal screen`,
        });
        break;

      case 'about': case 'whoami':
        newHistory.push({
          id: Date.now() + '-out',
          type: 'output',
          text: `Name: ${PORTFOLIO_DATA.personal.name}
Role: ${PORTFOLIO_DATA.personal.role}
Education: B.Tech CSE (3rd Year, 2024-2028) @ Siddhartha Academy of Higher Education (CGPA 8.54/10)
Passions: Linux systems, networking protocols, cybersecurity, post-quantum crypto.
Founding: Co-founder at Nova (Web & Linux Services), Campus Innovator at SPARC Foundation.`,
        });
        break;

      case 'projects': case 'ls':
        if (cmd === 'projects' || arg === 'projects' || arg === 'p') {
          const list = PORTFOLIO_DATA.projects
            .map((p) => `  📁 ${p.id.padEnd(22)} - ${p.title} (${p.tech.slice(0, 2).join(', ')})`)
            .join('\n');
          newHistory.push({
            id: Date.now() + '-out',
            type: 'output',
            text: `Featured Projects:\n${list}\n\nTip: type 'summary <project-id>' or 'open <project-id>'`,
          });
        } else {
          newHistory.push({
            id: Date.now() + '-out',
            type: 'output',
            text: `projects/     linux-contributions/     nova/     about.md     skills.json     resume.pdf
\nTip: run 'ls projects' to view project directories.`,
          });
        }
        break;

      case 'summary':
        if (!arg) {
          newHistory.push({
            id: Date.now() + '-err',
            type: 'error',
            text: "Usage: summary <project-id> (e.g., 'summary smritilens' or 'summary threat-dashboard')",
          });
        } else {
          const match = PORTFOLIO_DATA.projects.find(
            (p) => p.id.toLowerCase() === arg || p.title.toLowerCase().includes(arg)
          );
          if (match) {
            newHistory.push({
              id: Date.now() + '-out',
              type: 'output',
              text: `[${match.title}] - ${match.tagline}
Tech: ${match.tech.join(', ')}
Summary: ${match.summary}
GitHub: ${match.github}`,
            });
          } else {
            newHistory.push({
              id: Date.now() + '-err',
              type: 'error',
              text: `Project '${arg}' not found. Run 'ls projects' to see available projects.`,
            });
          }
        }
        break;

      case 'open':
        if (!arg) {
          newHistory.push({
            id: Date.now() + '-err',
            type: 'error',
            text: "Usage: open <project-id | vscode | portfolio | linux | resume>",
          });
        } else if (arg === 'vscode') {
          openApp('vscode');
          newHistory.push({ id: Date.now() + '-ok', type: 'success', text: "Launching VS Code..." });
        } else if (arg === 'portfolio') {
          openApp('portfolio');
          newHistory.push({ id: Date.now() + '-ok', type: 'success', text: "Launching My Portfolio..." });
        } else if (arg === 'linux') {
          openApp('linux');
          newHistory.push({ id: Date.now() + '-ok', type: 'success', text: "Launching Linux Contributions..." });
        } else if (arg === 'resume') {
          openApp('resume');
          newHistory.push({ id: Date.now() + '-ok', type: 'success', text: "Launching Resume Viewer..." });
        } else {
          const proj = PORTFOLIO_DATA.projects.find(
            (p) => p.id.toLowerCase() === arg || p.title.toLowerCase().includes(arg)
          );
          if (proj) {
            window.open(proj.github, '_blank');
            newHistory.push({
              id: Date.now() + '-ok',
              type: 'success',
              text: `Navigating to ${proj.github}...`,
            });
          } else {
            newHistory.push({
              id: Date.now() + '-err',
              type: 'error',
              text: `Unknown target '${arg}'. Try 'open vscode' or 'open smritilens'`,
            });
          }
        }
        break;

      case 'contact':
        newHistory.push({
          id: Date.now() + '-out',
          type: 'output',
          text: `Contact Jyothi:
  • Email:    ${PORTFOLIO_DATA.personal.email}
  • GitHub:   ${PORTFOLIO_DATA.personal.githubUrl}
  • LinkedIn: ${PORTFOLIO_DATA.personal.linkedinUrl}`,
        });
        break;

      case 'education':
        const eduStr = PORTFOLIO_DATA.education
          .map((e) => `• ${e.degree}\n  ${e.institution} (${e.period}) | ${e.score}`)
          .join('\n\n');
        newHistory.push({ id: Date.now() + '-out', type: 'output', text: eduStr });
        break;

      case 'skills':
        const skillStr = PORTFOLIO_DATA.skills
          .map((s) => `[${s.category}]:\n  ${s.items.join(', ')}`)
          .join('\n');
        newHistory.push({ id: Date.now() + '-out', type: 'output', text: skillStr });
        break;

      case 'opensource': case 'linux':
        openApp('linux');
        newHistory.push({
          id: Date.now() + '-ok',
          type: 'success',
          text: `Opened Linux Contributions window.
Submitted LKML Patch: https://lore.kernel.org/all/CAOCJsgwxy9tYUuaP1jjjo=BfiqG-iGfTgL=E3530Oz01MX6jcA@mail.gmail.com/?utm_source=chatgpt.com`,
        });
        break;

      case 'sudo':
        if (arg === 'hire-me') {
          newHistory.push({
            id: Date.now() + '-succ',
            type: 'success',
            text: `[SUCCESS] Authentication granted!
Candidate Verified: Jyothi
Strengths: Hardcore Systems Curiosity, High Motivation, Fast Learner, Security Discipline.
Next Action: Send an email to jyothi.b09052007@gmail.com with your offer! 🚀🎉`,
          });
        } else {
          newHistory.push({
            id: Date.now() + '-err',
            type: 'error',
            text: "User is not in sudoers file. This incident will be reported. (Try 'sudo hire-me')",
          });
        }
        break;

      case 'clear':
        setHistory([]);
        setInputVal('');
        return;

      default:
        newHistory.push({
          id: Date.now() + '-err',
          type: 'error',
          text: `Command not found: ${cmd}. Type 'help' to see valid commands.`,
        });
        break;
    }

    setHistory(newHistory);
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(inputVal);
    }
  };

  return (
    <div
      className="flex-1 bg-[#150f19] text-[#f3e8ee] font-mono text-xs p-4 overflow-y-auto flex flex-col select-text"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="space-y-2 flex-1">
        {history.map((line) => {
          if (line.type === 'input') {
            return (
              <div key={line.id} className="text-pink-300 font-semibold">
                {line.text}
              </div>
            );
          }
          if (line.type === 'system') {
            return (
              <div key={line.id} className="text-pink-400/90 font-medium">
                {line.text}
              </div>
            );
          }
          if (line.type === 'error') {
            return (
              <div key={line.id} className="text-rose-400">
                {line.text}
              </div>
            );
          }
          if (line.type === 'success') {
            return (
              <div key={line.id} className="text-emerald-400 whitespace-pre-wrap">
                {line.text}
              </div>
            );
          }
          return (
            <div key={line.id} className="text-gray-300 whitespace-pre-wrap leading-relaxed">
              {line.text}
            </div>
          );
        })}

        {/* Input prompt line */}
        <div className="flex items-center gap-2 text-pink-300 pt-1">
          <span className="font-semibold text-pink-400 whitespace-nowrap">
            jyothi@desk ~ %
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white outline-none font-mono caret-pink-400 text-xs"
            autoFocus
            spellCheck={false}
          />
        </div>
        <div ref={endRef} />
      </div>
    </div>
  );
};
