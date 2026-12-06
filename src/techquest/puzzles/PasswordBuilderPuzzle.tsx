import React, { useState } from 'react';
import { Check, Lock, ShieldCheck, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface PasswordBuilderPuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

const PASSWORD_OPTIONS = [
  {
    id: 'weak1',
    value: 'password123',
    hint: 'Too common and easy for attackers to guess in under a second!',
    strong: false,
  },
  {
    id: 'weak2',
    value: 'TechLab',
    hint: 'Short and uses only letters — no numbers or special symbols.',
    strong: false,
  },
  {
    id: 'strong1',
    value: 'Cozy!Owl#482',
    hint: 'Long (12 characters), mixes uppercase, lowercase, numbers, and symbols!',
    strong: true,
  },
  {
    id: 'weak3',
    value: '12345678',
    hint: 'Only sequential numbers — one of the most guessed passwords ever.',
    strong: false,
  },
];

export const PasswordBuilderPuzzle: React.FC<PasswordBuilderPuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(alreadySolved ? 'strong1' : null);
  const [feedback, setFeedback] = useState(
    'Pick the strongest password to lock the Lab Vault! Look for length, mixed letters, numbers, and symbols.'
  );

  const selected = PASSWORD_OPTIONS.find((o) => o.id === selectedId);
  const isStrong = Boolean(selected?.strong);

  const chooseOption = (opt: (typeof PASSWORD_OPTIONS)[number]) => {
    setSelectedId(opt.id);
    if (opt.strong) {
      soundEngine.puzzleSolved();
      setFeedback(`Strong Password! ${opt.hint}`);
    } else {
      soundEngine.gentleError();
      setFeedback(`Too easy to guess! ${opt.hint}`);
    }
  };

  const hasLen = (selected?.value.length ?? 0) >= 10;
  const hasUpper = /[A-Z]/.test(selected?.value ?? '');
  const hasNum = /[0-9]/.test(selected?.value ?? '');
  const hasSym = /[^A-Za-z0-9]/.test(selected?.value ?? '');
  const score = [hasLen, hasUpper, hasNum, hasSym].filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-2xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1F342A] border border-[#52E07A] flex items-center justify-center text-[#52E07A]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Password Vault – Choose a Strong Password
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Strong passwords combine length, uppercase, lowercase, numbers, and symbols
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle"
            className="w-10 h-10 rounded-lg tq-btn-walnut flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Strength Meter */}
        <div className="rounded-xl bg-[#202F27] border border-[#4E6E5B] p-3.5 mb-4">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#C9E6D4]">Vault Password Strength</span>
            <span className={isStrong ? 'text-[#52E07A]' : score >= 2 ? 'text-[#FBBF24]' : 'text-[#FCA5A5]'}>
              {isStrong ? 'STRONG' : selected ? 'WEAK' : 'NONE SELECTED'}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 h-2.5 mb-3">
            {[1, 2, 3, 4].map((bar) => (
              <div
                key={bar}
                className="rounded-full transition-colors"
                style={{
                  background:
                    bar <= score
                      ? isStrong
                        ? '#52E07A'
                        : score >= 2
                          ? '#F59E0B'
                          : '#EF4444'
                      : 'rgba(255,255,255,0.12)',
                }}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            {[
              { ok: hasLen, label: '10+ letters' },
              { ok: hasUpper, label: 'Uppercase' },
              { ok: hasNum, label: 'Numbers' },
              { ok: hasSym, label: 'Symbols (!#)' },
            ].map((req) => (
              <div
                key={req.label}
                className={`flex items-center gap-1.5 font-semibold ${
                  req.ok ? 'text-[#52E07A]' : 'text-[#C9E6D4]/55'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{req.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Password Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          {PASSWORD_OPTIONS.map((opt) => {
            const picked = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => chooseOption(opt)}
                className={`px-4 py-3.5 rounded-xl border-2 text-left transition-transform cursor-pointer ${
                  picked && opt.strong
                    ? 'bg-[#1D4E32] border-[#52E07A] text-[#DCFCE7]'
                    : picked
                      ? 'bg-[#5A241E] border-[#F87171] text-[#FEE2E2]'
                      : 'tq-parchment hover:brightness-105'
                }`}
              >
                <div className="tq-mono text-base font-bold">{opt.value}</div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {feedback}
          </div>
          {isStrong && (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Lock Vault</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
