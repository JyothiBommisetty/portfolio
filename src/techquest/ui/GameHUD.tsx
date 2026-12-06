import React, { useState } from 'react';
import {
  Backpack,
  Bot,
  Cable,
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  FolderOpen,
  KeyRound,
  Pause,
  Shield,
  Star,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ByteMood,
  InteractableObject,
  InventoryItem,
  KEY_ORDER,
  LEVELS,
  PersistedGameState,
} from '../state/gameTypes';
import { JoystickVector } from '../scene/IsometricWorld';
import { TouchControls } from './TouchControls';

interface GameHUDProps {
  state: PersistedGameState;
  byteMessage: string;
  byteMood: ByteMood;
  nearestObj: InteractableObject | null;
  showTouchControls: boolean;
  joystickRef: React.MutableRefObject<JoystickVector>;
  toastText: string | null;
  onToggleSound: () => void;
  onOpenPause: () => void;
  onCloseApp?: () => void;
  onInteractPress: () => void;
}

const ByteAvatarIcon: React.FC<{ mood: ByteMood }> = ({ mood }) => {
  const eye = mood === 'alert' ? '#FF7B54' : '#38BDF8';
  return (
    <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0">
      <line x1="22" y1="16" x2="20" y2="8" stroke="#5A4231" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="7" r="4" fill="#F5B841" />
      <line x1="42" y1="16" x2="44" y2="8" stroke="#5A4231" strokeWidth="3" strokeLinecap="round" />
      <circle cx="44" cy="7" r="4" fill="#F5B841" />
      <rect x="10" y="15" width="44" height="36" rx="11" fill="#F3E2C7" stroke="#7E4F26" strokeWidth="3" />
      <rect x="5" y="27" width="6" height="12" rx="3" fill="#DEC7A4" stroke="#7E4F26" strokeWidth="2" />
      <rect x="53" y="27" width="6" height="12" rx="3" fill="#DEC7A4" stroke="#7E4F26" strokeWidth="2" />
      <rect x="16" y="21" width="32" height="24" rx="7" fill="#141C24" />
      {mood === 'excited' ? (
        <>
          <path d="M 22 34 Q 26 28 30 34" stroke={eye} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 34 34 Q 38 28 42 34" stroke={eye} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="23" y="28" width="5" height="9" rx="2.5" fill={eye} />
          <rect x="36" y="28" width="5" height="9" rx="2.5" fill={eye} />
        </>
      )}
      <path d="M 29 40 Q 32 42 35 40" stroke={eye} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
};

const InventoryIcon: React.FC<{ item: InventoryItem }> = ({ item }) => {
  switch (item.icon) {
    case 'cable':
      return <Cable className="w-4 h-4" style={{ color: item.color }} />;
    case 'chip':
      return <Cpu className="w-4 h-4" style={{ color: item.color }} />;
    case 'badge':
      return <Eye className="w-4 h-4" style={{ color: item.color }} />;
    case 'folder':
      return <FolderOpen className="w-4 h-4" style={{ color: item.color }} />;
    case 'shield':
      return <Shield className="w-4 h-4" style={{ color: item.color }} />;
    default:
      return <KeyRound className="w-4 h-4" style={{ color: item.color }} />;
  }
};

export const GameHUD: React.FC<GameHUDProps> = ({
  state,
  byteMessage,
  byteMood,
  nearestObj,
  showTouchControls,
  joystickRef,
  toastText,
  onToggleSound,
  onOpenPause,
  onCloseApp,
  onInteractPress,
}) => {
  // Compact panel starts expanded on wide desktop, collapsed on mobile/tablet to preserve the 3D scene
  const [missionOpen, setMissionOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [byteExpanded, setByteExpanded] = useState(true);
  const meta = LEVELS[state.currentLevel];

  return (
    <>
      {/* SLIM VINTAGE TOP BAR */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-20 p-2 sm:p-2.5">
        <div className="pointer-events-auto tq-panel rounded-xl px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 max-w-[1440px] mx-auto">
          {/* Small Brand Emblem + Title */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-md bg-[#5C692B] border border-[#D4A96A] flex items-center justify-center shadow-inner">
              <KeyRound className="w-3.5 h-3.5 text-[#F5B841]" />
            </div>
            <span className="tq-display font-extrabold text-sm sm:text-base tracking-tight text-[#FFF4DF] whitespace-nowrap">
              TechQuest
            </span>
          </div>

          {/* Concise Current Level Indicator */}
          <div className="hidden sm:block text-xs sm:text-sm font-bold text-[#F6E3C5]/95 truncate">
            {meta.title}
          </div>
          <div className="sm:hidden text-xs font-bold text-[#F6E3C5] truncate">
            L{state.currentLevel} · {meta.shortTitle}
          </div>

          {/* XP Counter + Sound & Pause */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#2A180D]/85 border border-[#A87C46]/80 text-xs font-bold text-[#F6E3C5]">
              <Star className="w-3.5 h-3.5 text-[#F5B841] fill-[#F5B841]" />
              <span className="tq-mono whitespace-nowrap">{state.xp} XP</span>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={state.soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="w-8 h-8 rounded-md tq-btn-walnut flex items-center justify-center cursor-pointer shrink-0"
            >
              {state.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-70" />}
            </button>

            <button
              type="button"
              onClick={onOpenPause}
              aria-label="Pause menu"
              className="w-8 h-8 rounded-md tq-btn-walnut flex items-center justify-center cursor-pointer shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>

            {onCloseApp && (
              <button
                type="button"
                onClick={onCloseApp}
                aria-label="Close TechQuest window"
                className="w-8 h-8 rounded-md tq-btn-walnut flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* COMPACT COLLAPSIBLE MISSION / KEYS / INVENTORY PANEL (Top-Left, minimal footprint) */}
        <div className="pointer-events-none mt-1.5 max-w-[1440px] mx-auto flex items-start justify-between gap-2">
          <div className="pointer-events-auto flex flex-col gap-1.5 max-w-[220px] w-fit">
            <button
              type="button"
              onClick={() => setMissionOpen((v) => !v)}
              className="tq-panel rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2.5 text-xs font-bold text-[#F6E3C5] cursor-pointer"
            >
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <Target className="w-3.5 h-3.5 text-[#F5B841]" />
                <span>Mission</span>
                <span className="text-[11px] tq-mono text-[#E6C596]">
                  ({state.collectedKeys.length}/5)
                </span>
              </span>
              {missionOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#D8B482]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#D8B482]" />
              )}
            </button>

            {missionOpen && (
              <div className="tq-panel rounded-xl p-2.5 space-y-2 w-[216px]">
                {/* Compact Mission Objective */}
                <div className="tq-parchment rounded-lg px-2.5 py-2">
                  <p className="text-[11px] leading-snug font-semibold text-[#3A2212]">
                    {meta.missionSummary}
                  </p>
                </div>

                {/* 5 Key Slots Strip */}
                <div>
                  <div className="flex items-center justify-between mb-1 px-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#E6C596]">
                      Keys
                    </span>
                    <span className="text-[10px] tq-mono font-bold text-[#F5B841]">
                      {state.collectedKeys.length}/5
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {KEY_ORDER.map((k) => {
                      const owned = state.collectedKeys.includes(k.id);
                      return (
                        <div
                          key={k.id}
                          title={owned ? `${k.name} (Collected)` : `${k.name} (Locked)`}
                          className={`tq-slot h-7 rounded-md flex items-center justify-center transition-colors ${
                            owned ? 'border-[#F5B841] bg-[#4D3418]' : ''
                          }`}
                        >
                          <KeyRound
                            className={`w-3.5 h-3.5 ${owned ? 'text-[#F5B841]' : 'text-[#A87C46]/35'}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Inventory Strip */}
                <div>
                  <div className="flex items-center gap-1 mb-1 px-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E6C596]">
                    <Backpack className="w-3 h-3 text-[#C98A3A]" />
                    <span>Bag</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const item = state.inventory[slotIdx];
                      return (
                        <div
                          key={slotIdx}
                          title={item ? `${item.name}: ${item.description}` : 'Empty slot'}
                          className="tq-slot h-8 rounded-md flex items-center justify-center"
                        >
                          {item ? <InventoryIcon item={item} /> : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile/Tablet Quick Interact Prompt (when near an object) */}
          {showTouchControls && nearestObj && (
            <button
              type="button"
              onClick={onInteractPress}
              className="pointer-events-auto tq-btn-amber rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer shadow-lg"
            >
              Tap: {nearestObj.label}
            </button>
          )}
        </div>
      </header>

      {/* TOAST REWARD NOTIFICATION */}
      {toastText && (
        <div className="pointer-events-none fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-30">
          <div className="tq-panel rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#FEF08A] whitespace-nowrap shadow-xl">
            {toastText}
          </div>
        </div>
      )}

      {/* COMPACT BOTTOM BYTE DIALOGUE & MINIMAL DESKTOP CONTROLS */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-20 px-2.5 sm:px-3 flex items-end justify-between gap-2 max-w-[1440px] mx-auto ${
          showTouchControls ? 'bottom-32 sm:bottom-36' : 'bottom-2.5'
        }`}
      >
        {/* Compact Byte Speech Bubble */}
        <div className="pointer-events-auto max-w-md w-full">
          {byteExpanded ? (
            <div className="tq-panel rounded-xl p-1.5 sm:p-2 flex items-center gap-2">
              <div className="tq-slot rounded-lg p-1 shrink-0">
                <ByteAvatarIcon mood={byteMood} />
              </div>
              <div className="tq-parchment rounded-lg px-2.5 py-1.5 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="tq-display text-[11px] font-extrabold text-[#7E4F26]">Byte</span>
                  <button
                    type="button"
                    onClick={() => setByteExpanded(false)}
                    className="text-[10px] font-bold text-[#7E4F26]/80 hover:text-[#362011] cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
                <p className="text-xs leading-snug font-medium text-[#2E1A0D]">
                  {byteMessage}
                </p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setByteExpanded(true)}
              className="tq-panel rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-bold text-[#F6E3C5] cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Byte</span>
            </button>
          )}
        </div>

        {/* Minimal Desktop Controls Strip (Hidden when Touch Controls active) */}
        {!showTouchControls && (
          <div className="hidden md:flex pointer-events-auto tq-panel rounded-lg px-2.5 py-1.5 items-center gap-3 shrink-0 text-[11px] text-[#F6E3C5]">
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#2B190E] border border-[#B58952] font-bold tq-mono text-[10px]">
                WASD
              </kbd>
              <span className="text-[#E7CCA1]">Move</span>
            </div>
            <span className="text-[#A87C46]/60">|</span>
            <div className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-[#F5B841] text-[#2B190E] font-extrabold tq-mono text-[10px]">
                E
              </kbd>
              <span className="font-semibold text-[#FFF4DF]">
                {nearestObj ? nearestObj.label : 'Interact / Click'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* MOBILE / TOUCH CONTROLS */}
      {showTouchControls && (
        <TouchControls
          joystickRef={joystickRef}
          canInteract={Boolean(nearestObj)}
          interactLabel={nearestObj?.label}
          onInteractPress={onInteractPress}
        />
      )}
    </>
  );
};
