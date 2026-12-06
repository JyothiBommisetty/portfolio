import React, { useEffect, useRef, useState } from 'react';
import { Check, Cable, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface WireConnectionPuzzleProps {
  hasFoundCable: boolean;
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

type NodeId = 'pc1' | 'pc2' | 'pc3' | 'pc4' | 'switch-out';
type TargetId = 'sw1' | 'sw2' | 'sw3' | 'sw4' | 'router-in';

interface WireDragState {
  from: NodeId;
  x: number;
  y: number;
}

const PC_NODES: { id: NodeId; label: string; yPct: number }[] = [
  { id: 'pc1', label: 'PC 1', yPct: 16 },
  { id: 'pc2', label: 'PC 2', yPct: 39 },
  { id: 'pc3', label: 'PC 3', yPct: 62 },
  { id: 'pc4', label: 'PC 4', yPct: 85 },
];

export const WireConnectionPuzzle: React.FC<WireConnectionPuzzleProps> = ({
  hasFoundCable,
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [connections, setConnections] = useState<Partial<Record<NodeId, TargetId>>>(() =>
    alreadySolved
      ? { pc1: 'sw1', pc2: 'sw2', pc3: 'sw3', pc4: 'sw4', 'switch-out': 'router-in' }
      : {}
  );
  const [dragging, setDragging] = useState<WireDragState | null>(null);
  const [selectedSource, setSelectedSource] = useState<NodeId | null>(null);
  const [hintMsg, setHintMsg] = useState<string>(
    hasFoundCable
      ? 'Drag each glowing cable from PC 1–4 into the Switch, then connect Switch to Router!'
      : 'Connect PC 1–4 to the Switch first. Look near the wooden crates for the missing Router cable!'
  );

  const pcConnectedCount = (['pc1', 'pc2', 'pc3', 'pc4'] as NodeId[]).filter((id) => Boolean(connections[id])).length;
  const routerConnected = Boolean(connections['switch-out']);
  const allConnected = pcConnectedCount === 4 && routerConnected;

  // Normalized coordinates inside the interactive SVG viewBox (0..640 x 0..340)
  const SOURCE_COORDS: Record<NodeId, { x: number; y: number }> = {
    pc1: { x: 175, y: 56 },
    pc2: { x: 175, y: 132 },
    pc3: { x: 175, y: 208 },
    pc4: { x: 175, y: 284 },
    'switch-out': { x: 432, y: 170 },
  };

  const TARGET_COORDS: Record<TargetId, { x: number; y: number }> = {
    sw1: { x: 312, y: 152 },
    sw2: { x: 312, y: 164 },
    sw3: { x: 312, y: 176 },
    sw4: { x: 312, y: 188 },
    'router-in': { x: 488, y: 170 },
  };

  const toBoardSvgPoint = (clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * 640,
      y: ((clientY - rect.top) / rect.height) * 340,
    };
  };

  const tryConnect = (from: NodeId, to: TargetId) => {
    if (from === 'switch-out') {
      if (!hasFoundCable && !alreadySolved) {
        soundEngine.gentleError();
        setHintMsg('You need the spare Blue Ethernet Cable hidden by the wooden crates in the room first!');
        return;
      }
      if (to === 'router-in') {
        soundEngine.snap();
        setConnections((prev) => ({ ...prev, 'switch-out': 'router-in' }));
        setHintMsg('Router uplink connected! Every computer can now reach the network.');
      } else {
        soundEngine.gentleError();
        setHintMsg('Plug the Switch uplink cable into the Router on the right.');
      }
      return;
    }

    // PC -> Switch port
    if (to.startsWith('sw')) {
      const targetPort = (`sw${from.slice(2)}` as TargetId);
      soundEngine.snap();
      setConnections((prev) => ({ ...prev, [from]: targetPort }));
      const nextCount = (['pc1', 'pc2', 'pc3', 'pc4'] as NodeId[]).filter(
        (id) => id === from || Boolean(connections[id])
      ).length;
      if (nextCount === 4) {
        setHintMsg(
          hasFoundCable
            ? 'All 4 computers linked! Now drag from the Switch right port to the Router!'
            : 'All 4 computers linked! Close this board and grab the blue cable from the wooden crates to connect the Router.'
        );
      } else {
        setHintMsg(`Connected ${from.toUpperCase()} to the Switch (${nextCount}/4 computers linked).`);
      }
    } else {
      soundEngine.gentleError();
      setHintMsg('Computers connect to the Switch first — the Switch then connects to the Router!');
    }
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const pt = toBoardSvgPoint(e.clientX, e.clientY);
      setDragging((prev) => (prev ? { ...prev, x: pt.x, y: pt.y } : null));
    };
    const onUp = (e: PointerEvent) => {
      const pt = toBoardSvgPoint(e.clientX, e.clientY);
      // Detect closest valid drop target
      if (dragging.from === 'switch-out') {
        const distRouter = Math.hypot(pt.x - 535, pt.y - 170);
        if (distRouter < 75) {
          tryConnect('switch-out', 'router-in');
        }
      } else {
        const distSwitch = Math.hypot(pt.x - 365, pt.y - 170);
        const distRouter = Math.hypot(pt.x - 535, pt.y - 170);
        if (distSwitch < 85) {
          tryConnect(dragging.from, 'sw1');
        } else if (distRouter < 70) {
          tryConnect(dragging.from, 'router-in');
        }
      }
      setDragging(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragging, connections, hasFoundCable, alreadySolved]);

  const startDrag = (node: NodeId, e: React.PointerEvent) => {
    e.preventDefault();
    if (node === 'switch-out' && !hasFoundCable && !alreadySolved) {
      soundEngine.gentleError();
      setHintMsg('Missing cable! Walk over to the wooden crates in the room to pick up the Blue Ethernet Cable.');
      return;
    }
    const pt = toBoardSvgPoint(e.clientX, e.clientY);
    setSelectedSource(node);
    setDragging({ from: node, x: pt.x, y: pt.y });
    soundEngine.click();
  };

  const handleTargetTap = (target: TargetId) => {
    if (!selectedSource) return;
    tryConnect(selectedSource, target);
    setSelectedSource(null);
  };

  const makeCurve = (x1: number, y1: number, x2: number, y2: number) => {
    const midX = (x1 + x2) * 0.5;
    return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board relative w-full max-w-3xl rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3B2314] border border-[#C99D62] flex items-center justify-center text-[#38BDF8]">
              <Cable className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold leading-tight text-[#FFF4DF]">
                Connect the Network!
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Drag cables (or tap a plug, then tap the device) to connect PCs → Switch → Router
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

        {/* Interactive Wooden Workbench Board */}
        <div
          ref={boardRef}
          className="relative w-full aspect-[640/340] rounded-xl overflow-hidden border-2 border-[#462712] bg-[#5E371A]/70 select-none"
          style={{ touchAction: 'none' }}
        >
          {/* SVG Cable Layer */}
          <svg viewBox="0 0 640 340" className="absolute inset-0 w-full h-full pointer-events-none z-20">
            <defs>
              <filter id="tq-cyan-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Existing Connections with RJ-45 Endpoint Collars */}
            {(Object.entries(connections) as [NodeId, TargetId][]).map(([from, to]) => {
              const s = SOURCE_COORDS[from];
              const t = TARGET_COORDS[to];
              const d = makeCurve(s.x, s.y, t.x, t.y);
              return (
                <g key={from}>
                  <path d={d} stroke="#0EA5E9" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.45" filter="url(#tq-cyan-glow)" />
                  <path d={d} stroke="#38BDF8" strokeWidth="5" fill="none" strokeLinecap="round" />
                  <path d={d} stroke="#E0F2FE" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                  {/* Plug-in RJ-45 connector caps */}
                  <rect x={s.x - 5} y={s.y - 5} width="10" height="10" rx="2.5" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
                  <rect x={t.x - 5} y={t.y - 5} width="10" height="10" rx="2.5" fill="#1E293B" stroke="#52E07A" strokeWidth="1.5" />
                </g>
              );
            })}

            {/* Live Dragging Cable with Physical RJ-45 Head */}
            {dragging && (
              <g>
                <path
                  d={makeCurve(
                    SOURCE_COORDS[dragging.from].x,
                    SOURCE_COORDS[dragging.from].y,
                    dragging.x,
                    dragging.y
                  )}
                  stroke="#38BDF8"
                  strokeWidth="6"
                  strokeDasharray="10 6"
                  fill="none"
                  strokeLinecap="round"
                  filter="url(#tq-cyan-glow)"
                />
                <rect
                  x={dragging.x - 9}
                  y={dragging.y - 6}
                  width="18"
                  height="12"
                  rx="3"
                  fill="#EAD8BD"
                  stroke="#0284C7"
                  strokeWidth="2"
                />
                <line x1={dragging.x + 3} y1={dragging.y - 3} x2={dragging.x + 7} y2={dragging.y - 3} stroke="#D4A13E" strokeWidth="1.6" />
                <line x1={dragging.x + 3} y1={dragging.y} x2={dragging.x + 7} y2={dragging.y} stroke="#D4A13E" strokeWidth="1.6" />
                <line x1={dragging.x + 3} y1={dragging.y + 3} x2={dragging.x + 7} y2={dragging.y + 3} stroke="#D4A13E" strokeWidth="1.6" />
              </g>
            )}
          </svg>

          {/* Left Column: 4 Vintage CRT PCs + Tactile RJ-45 Draggable Plugs */}
          <div className="absolute left-[3%] top-0 bottom-0 w-[26.5%] flex flex-col justify-around py-2 z-10">
            {PC_NODES.map((pc) => {
              const isLinked = Boolean(connections[pc.id]);
              const isSelected = selectedSource === pc.id;
              return (
                <div key={pc.id} className="flex items-center gap-1.5 sm:gap-2">
                  {/* Mini Vintage CRT Graphic */}
                  <div className="w-10 h-9 sm:w-12 sm:h-11 rounded-md bg-[#EAD6B7] border-2 border-[#7E5730] p-1 flex flex-col justify-between shrink-0 shadow">
                    <div
                      className="w-full h-5 sm:h-6 rounded-sm border border-[#2B241D]"
                      style={{
                        background: isLinked ? '#14492B' : '#1E2D24',
                        boxShadow: isLinked ? 'inset 0 0 8px #52E07A' : 'none',
                      }}
                    />
                    <div className="h-1 w-6 mx-auto rounded bg-[#B59E7D]" />
                  </div>
                  {/* Draggable RJ-45 Plug Handle */}
                  <button
                    type="button"
                    onPointerDown={(e) => startDrag(pc.id, e)}
                    className={`flex-1 flex items-center justify-between px-2 py-1.5 sm:py-2 rounded-md text-[11px] sm:text-xs font-bold border-2 cursor-grab active:cursor-grabbing transition-transform shadow-sm ${
                      isLinked
                        ? 'bg-[#E7D4B6] border-[#52E07A] text-[#28180C]'
                        : isSelected
                          ? 'bg-[#FFF0CE] border-[#38BDF8] text-[#28180C] scale-105'
                          : 'bg-[#E5CFAF] border-[#8D6236] text-[#352010]'
                    }`}
                  >
                    <span className="tq-mono">{pc.label}</span>
                    <span className="flex items-center gap-1">
                      <span className="hidden sm:inline-flex flex-col gap-[2px] opacity-55">
                        <span className="w-2 h-[1.5px] bg-[#6E4926] rounded" />
                        <span className="w-2 h-[1.5px] bg-[#6E4926] rounded" />
                      </span>
                      <span
                        className="w-3 h-3 rounded-sm border border-black/35 flex items-center justify-center"
                        style={{ background: isLinked ? '#52E07A' : '#38BDF8' }}
                      >
                        <span className="w-1 h-1.5 rounded-[1px] bg-[#FFF4DF]/80" />
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Center: Network Switch with Visible Recessed Port Row */}
          <div className="absolute left-[48%] top-[50%] -translate-y-1/2 w-[21.5%] z-10 flex flex-col items-center">
            <button
              type="button"
              onClick={() => handleTargetTap('sw1')}
              className={`w-full rounded-xl p-2 sm:p-2.5 border-2 transition-transform cursor-pointer ${
                selectedSource && selectedSource !== 'switch-out'
                  ? 'border-[#38BDF8] scale-105'
                  : 'border-[#252A33]'
              }`}
              style={{
                background: 'linear-gradient(180deg, #4B5260 0%, #2B303A 100%)',
                boxShadow: '0 6px 14px rgba(0,0,0,0.45)',
              }}
            >
              {/* Status LEDs */}
              <div className="flex items-center justify-between gap-1 mb-1.5 px-0.5">
                {[0, 1, 2, 3, 4].map((led) => {
                  const lit = led < pcConnectedCount || (led === 4 && routerConnected);
                  return (
                    <span
                      key={led}
                      className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full"
                      style={{
                        background: lit ? '#52E07A' : '#1E252D',
                        boxShadow: lit ? '0 0 8px #52E07A' : 'none',
                      }}
                    />
                  );
                })}
              </div>
              {/* Recessed RJ-45 Port Sockets */}
              <div className="grid grid-cols-5 gap-1 bg-[#1B1F27] rounded-md p-1 mb-1.5 border border-[#5B6474]/40">
                {[0, 1, 2, 3, 4].map((port) => {
                  const plugged = port < pcConnectedCount || (port === 4 && routerConnected);
                  return (
                    <span
                      key={port}
                      className="h-2.5 sm:h-3 rounded-[2px] border flex items-end justify-center pb-[1px]"
                      style={{
                        background: plugged ? '#0EA5E9' : '#0D1015',
                        borderColor: plugged ? '#7DD3FC' : '#3A4252',
                      }}
                    >
                      <span className="w-1.5 h-[2px] bg-[#D4A13E] rounded-full opacity-80" />
                    </span>
                  );
                })}
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-[#F6E3C5] text-center">Switch</div>
            </button>

            {/* Right-side Uplink Handle to drag to Router */}
            <button
              type="button"
              onPointerDown={(e) => startDrag('switch-out', e)}
              className={`mt-2 px-2.5 py-1 rounded-md text-[10px] sm:text-xs font-semibold border cursor-grab active:cursor-grabbing whitespace-nowrap ${
                routerConnected
                  ? 'bg-[#1F4B32] border-[#52E07A] text-[#DCFCE7]'
                  : hasFoundCable || alreadySolved
                    ? 'bg-[#0C4A6E] border-[#38BDF8] text-[#E0F2FE]'
                    : 'bg-[#4B2C1B] border-[#B65721] text-[#FBD3B6]'
              }`}
            >
              {routerConnected ? 'Uplink Ready' : hasFoundCable ? 'Drag to Router →' : 'Need Crate Cable'}
            </button>
          </div>

          {/* Right: Vintage Router with Twin Gold-Collared Antennas & WAN Port */}
          <div className="absolute right-[4%] top-[50%] -translate-y-1/2 w-[20%] z-10 flex flex-col items-center">
            <div className="flex justify-between w-[68%] px-1 -mb-1">
              <div className="w-1.5 sm:w-2 h-8 sm:h-11 rounded-t-full bg-[#2B2D36] border border-[#525666] flex flex-col justify-end">
                <div className="h-1.5 w-full bg-[#D4A13E]" />
              </div>
              <div className="w-1.5 sm:w-2 h-8 sm:h-11 rounded-t-full bg-[#2B2D36] border border-[#525666] flex flex-col justify-end">
                <div className="h-1.5 w-full bg-[#D4A13E]" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTargetTap('router-in')}
              className={`w-full rounded-xl p-2 sm:p-2.5 border-2 transition-transform cursor-pointer ${
                selectedSource === 'switch-out' ? 'border-[#38BDF8] scale-105' : 'border-[#252632]'
              }`}
              style={{
                background: 'linear-gradient(180deg, #525163 0%, #313140 100%)',
                boxShadow: '0 6px 14px rgba(0,0,0,0.45)',
              }}
            >
              <div className="flex items-center justify-around gap-1 mb-1.5">
                {[0, 1, 2, 3].map((led) => (
                  <span
                    key={led}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full"
                    style={{
                      background: routerConnected ? '#52E07A' : '#F59E0B',
                      boxShadow: routerConnected ? '0 0 8px #52E07A' : '0 0 4px #F59E0B',
                    }}
                  />
                ))}
              </div>
              {/* Recessed WAN Port */}
              <div className="flex items-center justify-center bg-[#1D1D28] rounded-md py-1 px-2 mb-1.5 border border-[#61607A]/40">
                <span
                  className="w-4 h-2.5 rounded-[2px] border flex items-end justify-center pb-[1px]"
                  style={{
                    background: routerConnected ? '#0EA5E9' : '#0E1016',
                    borderColor: routerConnected ? '#7DD3FC' : '#4E5066',
                  }}
                >
                  <span className="w-2 h-[2px] bg-[#D4A13E] rounded-full opacity-85" />
                </span>
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-[#F6E3C5] text-center">Router</div>
            </button>
          </div>
        </div>

        {/* Footer Feedback & Action */}
        <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {hintMsg}
          </div>
          {allConnected ? (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>All Connected!</span>
            </button>
          ) : (
            <div className="text-xs tq-mono text-[#F6E3C5]/85 whitespace-nowrap self-end sm:self-center">
              PCs: {pcConnectedCount}/4 · Router: {routerConnected ? '1/1' : '0/1'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
