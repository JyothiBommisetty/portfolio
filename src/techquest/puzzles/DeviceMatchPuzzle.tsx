import React, { useState } from 'react';
import { Check, Cpu, Monitor, Network, Server, Wifi, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface DeviceMatchPuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

type DeviceId = 'computer' | 'switch' | 'router' | 'server';

interface DeviceCard {
  id: DeviceId;
  name: string;
  role: string;
}

const DEVICES: DeviceCard[] = [
  { id: 'computer', name: 'Computer', role: 'Helps people write, draw, and view information on a screen.' },
  { id: 'switch', name: 'Network Switch', role: 'Connects several computers together inside the same room.' },
  { id: 'router', name: 'Router', role: 'Directs messages between your room and the wider internet.' },
  { id: 'server', name: 'Server', role: 'Stores shared websites, photos, and files for everyone.' },
];

const SHUFFLED_ROLES: DeviceId[] = ['router', 'computer', 'server', 'switch'];

export const DeviceMatchPuzzle: React.FC<DeviceMatchPuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<DeviceId | null>(null);
  const [matched, setMatched] = useState<Record<DeviceId, boolean>>(() => ({
    computer: alreadySolved,
    switch: alreadySolved,
    router: alreadySolved,
    server: alreadySolved,
  }));
  const [feedback, setFeedback] = useState<string>(
    'Select a device on the left (or drag it), then click its matching job on the right!'
  );

  const solvedCount = Object.values(matched).filter(Boolean).length;
  const allSolved = solvedCount === 4;

  const renderIcon = (id: DeviceId) => {
    switch (id) {
      case 'computer':
        return <Monitor className="w-5 h-5" />;
      case 'switch':
        return <Network className="w-5 h-5" />;
      case 'router':
        return <Wifi className="w-5 h-5" />;
      case 'server':
        return <Server className="w-5 h-5" />;
    }
  };

  const attemptMatch = (device: DeviceId, targetRoleId: DeviceId) => {
    if (matched[targetRoleId]) return;
    if (device === targetRoleId) {
      soundEngine.snap();
      setMatched((prev) => ({ ...prev, [device]: true }));
      setSelectedDevice(null);
      setFeedback(`Spot on! That's exactly what a ${DEVICES.find((d) => d.id === device)?.name} does.`);
    } else {
      soundEngine.gentleError();
      setFeedback('Not quite that one — think about which device handles that everyday job and try again!');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-3xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3B2314] border border-[#C99D62] flex items-center justify-center text-[#60A5FA]">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Match the Network Devices
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Pair each vintage machine with what it does in everyday life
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#F6E3C5]/80">Devices</div>
            {DEVICES.map((dev) => {
              const isDone = matched[dev.id];
              const isSelected = selectedDevice === dev.id;
              return (
                <button
                  key={dev.id}
                  type="button"
                  draggable={!isDone}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', dev.id);
                    setSelectedDevice(dev.id);
                  }}
                  onClick={() => {
                    if (isDone) return;
                    soundEngine.click();
                    setSelectedDevice(dev.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border-2 text-left transition-transform cursor-pointer ${
                    isDone
                      ? 'bg-[#214530] border-[#52E07A] text-[#DCFCE7]'
                      : isSelected
                        ? 'bg-[#F8E8CC] border-[#38BDF8] text-[#2F1B0E] scale-[1.02]'
                        : 'bg-[#462916] border-[#B68B55] text-[#F6E3C5] hover:border-[#F5B841]'
                  }`}
                >
                  <span className="w-9 h-9 rounded-lg bg-black/25 flex items-center justify-center shrink-0">
                    {isDone ? <Check className="w-5 h-5 text-[#52E07A]" /> : renderIcon(dev.id)}
                  </span>
                  <span className="font-bold text-sm">{dev.name}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#F6E3C5]/80">What It Does</div>
            {SHUFFLED_ROLES.map((roleId) => {
              const dev = DEVICES.find((d) => d.id === roleId)!;
              const isDone = matched[roleId];
              return (
                <button
                  key={roleId}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dragged = e.dataTransfer.getData('text/plain') as DeviceId;
                    if (dragged) attemptMatch(dragged, roleId);
                  }}
                  onClick={() => {
                    if (selectedDevice) attemptMatch(selectedDevice, roleId);
                  }}
                  className={`w-full px-3.5 py-3 rounded-xl border-2 text-left text-xs sm:text-sm leading-snug transition-colors cursor-pointer ${
                    isDone
                      ? 'bg-[#214530] border-[#52E07A] text-[#DCFCE7]'
                      : selectedDevice
                        ? 'tq-parchment border-[#38BDF8] hover:brightness-105'
                        : 'tq-parchment'
                  }`}
                >
                  <div className="font-medium">{dev.role}</div>
                  {isDone && (
                    <div className="mt-1 text-[11px] font-bold text-[#86EFAC]">
                      Matched: {dev.name}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {feedback}
          </div>
          {allSolved ? (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Calibration</span>
            </button>
          ) : (
            <div className="text-xs tq-mono text-[#F6E3C5]/85 whitespace-nowrap self-end sm:self-center">
              Matched: {solvedCount}/4
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
