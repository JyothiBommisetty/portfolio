import React, { useState } from 'react';
import {
  Check,
  Gamepad2,
  KeyRound,
  Play,
  RotateCcw,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { KEY_ORDER, LEVELS, LevelId, PersistedGameState } from '../state/gameTypes';

interface StartOverlayProps {
  state: PersistedGameState;
  onStart: () => void;
}

export const StartOverlay: React.FC<StartOverlayProps> = ({ state, onStart }) => {
  const hasProgress = state.xp > 0 || state.collectedKeys.length > 0 || state.currentLevel > 1;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18100A]/75">
      <div className="tq-wood-board w-full max-w-lg rounded-2xl p-6 sm:p-8 text-center text-[#F6E3C5]">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#3B2314] border-2 border-[#F5B841] flex items-center justify-center shadow-lg tq-float">
          <KeyRound className="w-8 h-8 text-[#F5B841]" />
        </div>
        <h1 className="tq-display text-3xl sm:text-4xl font-extrabold text-[#FFF6E5] tracking-tight">
          TechQuest
        </h1>
        <p className="tq-display text-base sm:text-lg font-bold text-[#F5B841] mt-1">
          The Lost Digital World
        </p>

        <div className="tq-parchment rounded-xl p-4 mt-5 text-left text-xs sm:text-sm leading-relaxed">
          Explore five cozy vintage computer laboratories with your robot friend{' '}
          <strong>Byte</strong>. Connect cables, guide data packets, train an AI robot, organize
          archives, and secure the network to collect all 5 golden keys!
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#E7CCA1]">
          <span>WASD / Arrows / Tap to Move</span>
          <span aria-hidden="true">·</span>
          <span>Click or Press E to Interact</span>
          <span aria-hidden="true">·</span>
          <span>No Coding Required</span>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-6 w-full sm:w-auto tq-btn-primary px-8 py-3.5 rounded-xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{hasProgress ? `Continue Level ${state.currentLevel}` : 'Start Adventure'}</span>
        </button>
      </div>
    </div>
  );
};

interface PauseMenuProps {
  state: PersistedGameState;
  showTouchControls: boolean;
  onToggleTouchControls: () => void;
  onResume: () => void;
  onSelectLevel: (level: LevelId) => void;
  onRestartLevel: () => void;
  onResetGame: () => void;
  onCloseApp?: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  state,
  showTouchControls,
  onToggleTouchControls,
  onResume,
  onSelectLevel,
  onRestartLevel,
  onResetGame,
  onCloseApp,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="tq-wood-board w-full max-w-md max-h-[90dvh] overflow-y-auto tq-scroll rounded-2xl p-5 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="tq-display text-2xl font-extrabold text-[#FFF4DF]">Game Paused</h2>
          <button
            type="button"
            onClick={onResume}
            aria-label="Resume game"
            className="w-9 h-9 rounded-lg tq-btn-walnut flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="tq-parchment rounded-xl p-3 mb-4 flex items-center justify-between text-xs sm:text-sm font-bold">
          <span>XP: {state.xp}</span>
          <span>Score: {state.score}</span>
          <span>Keys: {state.collectedKeys.length}/5</span>
        </div>

        {/* Level Select (Unlocked Laboratories) */}
        <div className="mb-4">
          <div className="text-xs font-bold text-[#E7CCA1] mb-2">Laboratories</div>
          <div className="space-y-1.5">
            {([1, 2, 3, 4, 5] as LevelId[]).map((lvl) => {
              const unlocked = lvl <= state.highestUnlockedLevel;
              const isCurrent = lvl === state.currentLevel;
              const hasKey = state.collectedKeys.includes(LEVELS[lvl].keyId);
              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    onSelectLevel(lvl);
                    onResume();
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-left text-xs font-bold flex items-center justify-between border transition-colors ${
                    isCurrent
                      ? 'bg-[#5C692B] border-[#BBE07A] text-white cursor-pointer'
                      : unlocked
                        ? 'bg-[#462916] border-[#A87C46] text-[#F6E3C5] hover:border-[#F5B841] cursor-pointer'
                        : 'bg-[#2C1A0E]/60 border-[#5F3C22] text-[#A87C46]/50 cursor-not-allowed'
                  }`}
                >
                  <span>
                    Level {lvl} · {LEVELS[lvl].shortTitle}
                  </span>
                  <span className="flex items-center gap-1">
                    {hasKey && <Check className="w-3.5 h-3.5 text-[#52E07A]" />}
                    {!unlocked && 'Locked'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onResume}
            className="w-full tq-btn-primary py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Adventure</span>
          </button>

          <button
            type="button"
            onClick={onToggleTouchControls}
            className="w-full tq-btn-walnut py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4 text-[#F5B841]" />
            <span>On-Screen Touch Pad: {showTouchControls ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onRestartLevel();
              onResume();
            }}
            className="w-full tq-btn-walnut py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#F5B841]" />
            <span>Restart Current Level</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 bg-[#5A241E] border-2 border-[#C86452] text-[#FEE2E2] cursor-pointer hover:brightness-110"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset All Progress</span>
            </button>
          ) : (
            <div className="rounded-xl bg-[#4A1C17] border-2 border-[#F87171] p-3 text-center space-y-2">
              <p className="text-xs font-bold text-[#FEE2E2]">
                Reset all 5 levels, keys, and XP back to the beginning?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="tq-btn-walnut py-2 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetGame();
                    onResume();
                  }}
                  className="py-2 rounded-lg text-xs font-bold bg-[#DC2626] text-white cursor-pointer"
                >
                  Yes, Reset
                </button>
              </div>
            </div>
          )}

          {onCloseApp && (
            <button
              type="button"
              onClick={onCloseApp}
              className="w-full tq-btn-walnut py-2 rounded-xl font-bold text-xs text-[#E7CCA1] cursor-pointer"
            >
              Exit TechQuest Window
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface VictoryOverlayProps {
  state: PersistedGameState;
  onContinueExploring: () => void;
  onPlayAgain: () => void;
}

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  state,
  onContinueExploring,
  onPlayAgain,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
    <div className="tq-wood-board w-full max-w-xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-6 text-center text-[#F6E3C5]">
      <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-[#204D32] border-2 border-[#52E07A] flex items-center justify-center shadow-lg tq-float">
        <Trophy className="w-8 h-8 text-[#F5B841]" />
      </div>
      <h2 className="tq-display text-2xl sm:text-3xl font-extrabold text-[#FFF6E5]">
        The Digital World is Restored!
      </h2>
      <p className="text-sm text-[#F5B841] font-bold mt-1">
        Central System Online · All 5 Golden Keys United
      </p>

      {/* 5 Glowing Collected Keys */}
      <div className="flex items-center justify-center gap-2.5 my-4">
        {KEY_ORDER.map((k) => (
          <div
            key={k.id}
            className="w-11 h-11 rounded-xl bg-[#4F3518] border-2 border-[#F5B841] flex items-center justify-center shadow-md"
            title={k.name}
          >
            <KeyRound className="w-5 h-5 text-[#F5B841]" />
          </div>
        ))}
      </div>

      {/* Achievements Summary */}
      <div className="tq-parchment rounded-xl p-4 text-left space-y-2 text-xs sm:text-sm">
        <div className="flex items-center justify-between font-extrabold border-b border-[#B9874A]/50 pb-2">
          <span>Final XP: {state.xp}</span>
          <span>Total Score: {state.score}</span>
        </div>
        <ul className="space-y-1 text-[#422714] font-medium">
          <li>1. Connected local computers through a Switch &amp; Router</li>
          <li>2. Routed data packets safely across network paths</li>
          <li>3. Trained an AI vision model with diverse examples</li>
          <li>4. Organized media folders and queried archive records</li>
          <li>5. Protected systems with strong passwords, phishing detection &amp; shields</li>
        </ul>
      </div>

      <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <button
          type="button"
          onClick={onContinueExploring}
          className="tq-btn-amber px-6 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
        >
          Keep Exploring Labs
        </button>
        <button
          type="button"
          onClick={onPlayAgain}
          className="tq-btn-primary px-6 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
        >
          Play Again from Level 1
        </button>
      </div>
    </div>
  </div>
);
