import React, { useState } from 'react';
import { Check, Shield, ShieldCheck, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface FirewallShieldPuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

type ZoneId = 'router' | 'inbox' | 'database';

const ZONES: { id: ZoneId; title: string; subtitle: string }[] = [
  { id: 'router', title: 'Router Gateway', subtitle: 'Blocks unauthorized outside traffic' },
  { id: 'inbox', title: 'Lab Inbox Filter', subtitle: 'Stops sneaky phishing & scam links' },
  { id: 'database', title: 'Archive Vault', subtitle: 'Protects stored blueprints & records' },
];

export const FirewallShieldPuzzle: React.FC<FirewallShieldPuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [protectedZones, setProtectedZones] = useState<Record<ZoneId, boolean>>({
    router: alreadySolved,
    inbox: alreadySolved,
    database: alreadySolved,
  });
  const [holdingShield, setHoldingShield] = useState<boolean>(false);
  const [restoredVerified, setRestoredVerified] = useState(alreadySolved);
  const [feedback, setFeedback] = useState(
    'Drag a Security Shield (or tap a Shield below, then tap each open network entry point) to secure all 3 zones!'
  );

  const count = Object.values(protectedZones).filter(Boolean).length;
  const allProtected = count === 3;

  const placeShield = (zone: ZoneId) => {
    if (protectedZones[zone]) return;
    soundEngine.snap();
    const next = { ...protectedZones, [zone]: true };
    setProtectedZones(next);
    setHoldingShield(false);
    const nextCount = Object.values(next).filter(Boolean).length;
    if (nextCount === 3) {
      setFeedback('All 3 network entry points are shielded! Press "Activate Full Defense" to finish the security sweep.');
    } else {
      setFeedback(`Shield placed! ${3 - nextCount} vulnerable spot${3 - nextCount === 1 ? '' : 's'} remaining.`);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-2xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1F342A] border border-[#52E07A] flex items-center justify-center text-[#52E07A]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Firewall Console – Place Security Shields
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Protect all 3 key entry points in the Digital World network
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

        {/* Network Schematic Drop Zones */}
        <div className="rounded-xl bg-[#192821] border-2 border-[#3C5C4A] p-4 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ZONES.map((z) => {
              const isSafe = protectedZones[z.id];
              return (
                <button
                  key={z.id}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    placeShield(z.id);
                  }}
                  onClick={() => placeShield(z.id)}
                  className={`rounded-xl p-3.5 border-2 text-center transition-transform cursor-pointer ${
                    isSafe
                      ? 'bg-[#1D4E32] border-[#52E07A] text-[#DCFCE7]'
                      : holdingShield
                        ? 'bg-[#3D2516] border-[#F5B841] scale-[1.03]'
                        : 'bg-[#3A1E1B] border-[#F87171]/80 hover:border-[#F5B841]'
                  }`}
                >
                  <div className="w-11 h-11 mx-auto mb-2 rounded-full bg-black/30 flex items-center justify-center">
                    {isSafe ? (
                      <ShieldCheck className="w-6 h-6 text-[#52E07A]" />
                    ) : (
                      <Shield className="w-6 h-6 text-[#FCA5A5]" />
                    )}
                  </div>
                  <div className="font-bold text-sm">{z.title}</div>
                  <div className="text-[11px] opacity-85 mt-1">{z.subtitle}</div>
                  <div
                    className={`mt-2 text-[11px] font-bold ${
                      isSafe ? 'text-[#86EFAC]' : 'text-[#FCD34D]'
                    }`}
                  >
                    {isSafe ? 'SHIELD ACTIVE' : 'TAP OR DROP SHIELD'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Draggable Shield Tray */}
        {!allProtected && (
          <div className="flex items-center justify-center gap-3 mb-4">
            {Array.from({ length: 3 - count }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                draggable
                onDragStart={() => {
                  soundEngine.click();
                  setHoldingShield(true);
                }}
                onClick={() => {
                  soundEngine.click();
                  setHoldingShield(true);
                  setFeedback('Shield ready! Now tap any red unprotected zone above.');
                }}
                className={`px-4 py-2.5 rounded-xl border-2 font-bold text-xs sm:text-sm flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                  holdingShield
                    ? 'bg-[#1D4E32] border-[#52E07A] text-[#DCFCE7]'
                    : 'tq-btn-amber'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Security Shield</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {feedback}
          </div>
          {allProtected && !restoredVerified && (
            <button
              type="button"
              onClick={() => {
                soundEngine.puzzleSolved();
                setRestoredVerified(true);
                onSolve();
              }}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Activate Full Defense</span>
            </button>
          )}
          {restoredVerified && (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Done</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
