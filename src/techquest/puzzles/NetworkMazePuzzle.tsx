import React, { useEffect, useState } from 'react';
import { Check, Play, Route, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface NetworkMazePuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

type PathChoice = 'top' | 'middle' | 'bottom';

export const NetworkMazePuzzle: React.FC<NetworkMazePuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  // 3 paths through switches & routers:
  // Path A (top): Broken bridge at Switch A
  // Path B (middle): Correct route once Router Gate is set to 'open'
  // Path C (bottom): Unpowered Dead-end Hub
  const [selectedPath, setSelectedPath] = useState<PathChoice>('middle');
  const [routerGateOpen, setRouterGateOpen] = useState<boolean>(alreadySolved);
  const [sending, setSending] = useState(false);
  const [packetProgress, setPacketProgress] = useState(0);
  const [delivered, setDelivered] = useState(alreadySolved);
  const [message, setMessage] = useState(
    'Pick one of the 3 paths and open the Middle Router Gate so the glowing data packet reaches Receiver PC!'
  );

  useEffect(() => {
    if (!sending) return;
    let frame = 0;
    const start = performance.now();
    const duration = 1500;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setPacketProgress(p);

      // Failure points on wrong paths
      if (selectedPath === 'top' && p >= 0.56) {
        setSending(false);
        soundEngine.gentleError();
        setMessage('Path 1 has a snapped cable! Try switching to another route.');
        return;
      }
      if (selectedPath === 'bottom' && p >= 0.62) {
        setSending(false);
        soundEngine.gentleError();
        setMessage('Path 3 ends at an unplugged old hub! Try the Middle Route.');
        return;
      }
      if (selectedPath === 'middle' && !routerGateOpen && p >= 0.52) {
        setSending(false);
        soundEngine.gentleError();
        setMessage('Almost! Tap the Router Gate in the middle path to switch it ON, then send again.');
        return;
      }

      if (p < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setSending(false);
        setDelivered(true);
        soundEngine.puzzleSolved();
        setMessage('Success! The glowing data packet traveled smoothly from Sender PC to Receiver PC!');
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [sending, selectedPath, routerGateOpen]);

  const sendPacket = () => {
    if (sending) return;
    soundEngine.click();
    setDelivered(false);
    setPacketProgress(0);
    setSending(true);
  };

  // Calculate glowing packet (x, y) in 640x300 viewBox
  const getPacketPos = () => {
    const t = packetProgress;
    const yLane = selectedPath === 'top' ? 68 : selectedPath === 'middle' ? 150 : 232;
    if (t < 0.2) {
      const u = t / 0.2;
      return { x: 90 + u * 110, y: 150 + (yLane - 150) * u };
    }
    if (t < 0.8) {
      const u = (t - 0.2) / 0.6;
      return { x: 200 + u * 240, y: yLane };
    }
    const u = (t - 0.8) / 0.2;
    return { x: 440 + u * 110, y: yLane + (150 - yLane) * u };
  };

  const pkt = getPacketPos();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-3xl rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3B2314] border border-[#C99D62] flex items-center justify-center text-[#38BDF8]">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Network Maze – Guide the Data Packet
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Choose a clean route through the switches and routers, then launch the packet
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

        {/* Route Selector Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {(
            [
              { id: 'top', label: 'Path 1 (Upper)' },
              { id: 'middle', label: 'Path 2 (Middle)' },
              { id: 'bottom', label: 'Path 3 (Lower)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                soundEngine.click();
                setSelectedPath(opt.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 cursor-pointer whitespace-nowrap ${
                selectedPath === opt.id
                  ? 'bg-[#0C4A6E] border-[#38BDF8] text-[#E0F2FE]'
                  : 'bg-[#432715] border-[#9E7240] text-[#F6E3C5]'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.snap();
              setRouterGateOpen((v) => !v);
            }}
            className={`ml-auto px-3 py-1.5 rounded-lg text-xs font-bold border-2 cursor-pointer whitespace-nowrap ${
              routerGateOpen
                ? 'bg-[#1D4E32] border-[#52E07A] text-[#DCFCE7]'
                : 'bg-[#6A3519] border-[#F59E0B] text-[#FEF3C7]'
            }`}
          >
            Middle Router Gate: {routerGateOpen ? 'OPEN' : 'CLOSED (Tap to Open)'}
          </button>
        </div>

        {/* Interactive Network Maze Diagram */}
        <div className="relative w-full aspect-[640/300] rounded-xl overflow-hidden border-2 border-[#462712] bg-[#24322A]">
          <svg viewBox="0 0 640 300" className="w-full h-full">
            {/* Path 1 (Top - Broken wire) */}
            <path
              d="M 90 150 L 200 68 L 315 68"
              stroke={selectedPath === 'top' ? '#38BDF8' : '#587161'}
              strokeWidth="6"
              fill="none"
            />
            <path
              d="M 355 68 L 440 68 L 550 150"
              stroke="#587161"
              strokeWidth="6"
              strokeDasharray="8 6"
              fill="none"
            />
            {/* Broken wire X */}
            <text x="335" y="75" textAnchor="middle" fill="#F87171" fontSize="20" fontWeight="bold">
              ✕
            </text>
            <text x="335" y="45" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="600">
              Broken Cable
            </text>

            {/* Path 2 (Middle - Valid route with interactive Router Gate) */}
            <path
              d="M 90 150 L 550 150"
              stroke={selectedPath === 'middle' ? (routerGateOpen ? '#38BDF8' : '#F59E0B') : '#587161'}
              strokeWidth="7"
              fill="none"
            />

            {/* Path 3 (Bottom - Unpowered hub) */}
            <path
              d="M 90 150 L 200 232 L 380 232"
              stroke={selectedPath === 'bottom' ? '#38BDF8' : '#587161'}
              strokeWidth="6"
              fill="none"
            />
            <path d="M 410 232 L 440 232 L 550 150" stroke="#475569" strokeWidth="5" strokeDasharray="4 8" fill="none" />
            <rect x="358" y="216" width="54" height="32" rx="6" fill="#3B2F2A" stroke="#A87C46" strokeWidth="2" />
            <text x="385" y="266" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="600">
              Unpowered Hub
            </text>

            {/* Sender PC */}
            <g transform="translate(36, 118)">
              <rect width="74" height="64" rx="10" fill="#EAD6B7" stroke="#8A5E32" strokeWidth="3" />
              <rect x="10" y="10" width="54" height="32" rx="4" fill="#143A26" />
              <text x="37" y="56" textAnchor="middle" fill="#382211" fontSize="11" fontWeight="bold">
                SENDER
              </text>
            </g>

            {/* Middle Interactive Router Gate */}
            <g
              transform="translate(285, 122)"
              onClick={() => {
                soundEngine.snap();
                setRouterGateOpen((v) => !v);
              }}
              style={{ cursor: 'pointer' }}
            >
              <rect
                width="74"
                height="56"
                rx="10"
                fill={routerGateOpen ? '#1F5135' : '#5A301B'}
                stroke={routerGateOpen ? '#52E07A' : '#F59E0B'}
                strokeWidth="3"
              />
              <text x="37" y="26" textAnchor="middle" fill="#FFF7E8" fontSize="11" fontWeight="bold">
                ROUTER
              </text>
              <text x="37" y="43" textAnchor="middle" fill={routerGateOpen ? '#86EFAC' : '#FCD34D'} fontSize="10" fontWeight="bold">
                {routerGateOpen ? 'OPEN' : 'TAP GATE'}
              </text>
            </g>

            {/* Receiver PC */}
            <g transform="translate(530, 118)">
              <rect width="78" height="64" rx="10" fill="#EAD6B7" stroke={delivered ? '#52E07A' : '#8A5E32'} strokeWidth="3" />
              <rect x="10" y="10" width="58" height="32" rx="4" fill={delivered ? '#166534' : '#143A26'} />
              <text x="39" y="56" textAnchor="middle" fill="#382211" fontSize="11" fontWeight="bold">
                RECEIVER
              </text>
            </g>

            {/* Glowing Data Packet Orb */}
            {(sending || delivered) && (
              <g transform={`translate(${delivered ? 550 : pkt.x}, ${delivered ? 150 : pkt.y})`}>
                <circle r="15" fill="#38BDF8" opacity="0.32" />
                <circle r="9" fill="#7DD3FC" stroke="#FFFFFF" strokeWidth="2.5" />
              </g>
            )}
          </svg>
        </div>

        {/* Footer Controls */}
        <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {message}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={sendPacket}
              disabled={sending}
              className="tq-btn-amber px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send Packet'}</span>
            </button>
            {delivered && (
              <button
                type="button"
                onClick={onSolve}
                className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Complete</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
