import React, { useState } from 'react';
import { Check, KeyRound, Search, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface DataDetectivePuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

interface ArchiveRecord {
  id: string;
  title: string;
  year: '1988' | '1992' | '1995';
  room: 'Connection' | 'Archive' | 'AI Lab';
  clue?: string;
}

const RECORDS: ArchiveRecord[] = [
  { id: '104', title: 'Cafeteria Menu #104', year: '1988', room: 'Connection' },
  { id: '219', title: 'Monitor Manual #219', year: '1992', room: 'AI Lab' },
  {
    id: '402',
    title: 'Lab Blueprint #402',
    year: '1992',
    room: 'Archive',
    clue: 'Cipher Order: Sun → Leaf → Gear → Key',
  },
  { id: '511', title: 'Cable Receipt #511', year: '1995', room: 'Archive' },
];

const SYMBOLS = ['Sun', 'Leaf', 'Gear', 'Key'] as const;
type SymbolToken = (typeof SYMBOLS)[number];

export const DataDetectivePuzzle: React.FC<DataDetectivePuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [yearFilter, setYearFilter] = useState<'all' | '1988' | '1992' | '1995'>('all');
  const [roomFilter, setRoomFilter] = useState<'all' | 'Connection' | 'Archive' | 'AI Lab'>('all');
  const [foundBlueprint, setFoundBlueprint] = useState(alreadySolved);
  const [sequence, setSequence] = useState<SymbolToken[]>(alreadySolved ? ['Sun', 'Leaf', 'Gear', 'Key'] : []);
  const [feedback, setFeedback] = useState(
    'Part 1: Filter by Year (1992) and Room (Archive) to locate Lab Blueprint #402!'
  );

  const visibleRecords = RECORDS.filter(
    (r) => (yearFilter === 'all' || r.year === yearFilter) && (roomFilter === 'all' || r.room === roomFilter)
  );

  const sequenceUnlocked =
    sequence.length === 4 &&
    sequence[0] === 'Sun' &&
    sequence[1] === 'Leaf' &&
    sequence[2] === 'Gear' &&
    sequence[3] === 'Key';

  const pickRecord = (rec: ArchiveRecord) => {
    if (rec.id === '402') {
      soundEngine.pickup();
      setFoundBlueprint(true);
      setFeedback('Blueprint #402 found! Now tap the 4 sequence tiles in the clue order: Sun → Leaf → Gear → Key.');
    } else {
      soundEngine.gentleError();
      setFeedback(`"${rec.title}" isn't the blueprint we need. Try filtering for 1992 and Archive!`);
    }
  };

  const tapSymbol = (sym: SymbolToken) => {
    if (sequenceUnlocked) return;
    const expected = SYMBOLS[sequence.length];
    if (sym === expected) {
      soundEngine.snap();
      const next = [...sequence, sym];
      setSequence(next);
      if (next.length === 4) {
        soundEngine.puzzleSolved();
        setFeedback('Sequence Lock opened! The Database Key is ready to claim.');
      } else {
        setFeedback(`Tile ${next.length}/4 locked in! Next clue tile: ${SYMBOLS[next.length]}.`);
      }
    } else {
      soundEngine.gentleError();
      setSequence([]);
      setFeedback('Oops, that tile was out of order — follow the blueprint clue: Sun → Leaf → Gear → Key.');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-3xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3B2314] border border-[#C99D62] flex items-center justify-center text-[#F5B841]">
              {foundBlueprint ? <KeyRound className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Archive Search & Sequence Lock
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                {foundBlueprint
                  ? 'Part 2 of 2 · Enter the 4-tile cipher sequence from Blueprint #402'
                  : 'Part 1 of 2 · Filter database records to find Lab Blueprint #402'}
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

        {!foundBlueprint ? (
          <div className="space-y-3">
            {/* Search filters */}
            <div className="flex flex-wrap gap-3 bg-[#362011]/80 p-3 rounded-xl border border-[#A87C46]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-[#E7CCA1] mr-1">Year:</span>
                {(['all', '1988', '1992', '1995'] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setYearFilter(y);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      yearFilter === y ? 'bg-[#C98A3A] text-[#28160A]' : 'bg-[#4E2F1B] text-[#F6E3C5]'
                    }`}
                  >
                    {y === 'all' ? 'Any' : y}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-[#E7CCA1] mr-1">Room:</span>
                {(['all', 'Connection', 'Archive', 'AI Lab'] as const).map((rm) => (
                  <button
                    key={rm}
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setRoomFilter(rm);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      roomFilter === rm ? 'bg-[#5C692B] text-white' : 'bg-[#4E2F1B] text-[#F6E3C5]'
                    }`}
                  >
                    {rm === 'all' ? 'Any' : rm}
                  </button>
                ))}
              </div>
            </div>

            {/* Matching Records */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {visibleRecords.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => pickRecord(rec)}
                  className="tq-parchment rounded-xl p-3 text-left hover:brightness-105 cursor-pointer flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-sm">{rec.title}</div>
                    <div className="text-xs text-[#7E4F26] mt-0.5">
                      {rec.year} · {rec.room}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#5C692B]">Inspect →</span>
                </button>
              ))}
              {visibleRecords.length === 0 && (
                <div className="col-span-full text-center text-sm py-6 text-[#F6E3C5]/80">
                  No records match that filter combination — try Year 1992 and Room Archive!
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="tq-parchment rounded-xl p-3.5 text-center">
              <div className="text-xs font-semibold text-[#7E4F26]">Blueprint #402 Clue</div>
              <div className="tq-display text-base sm:text-lg font-bold text-[#2F1B0E] mt-0.5">
                Sun → Leaf → Gear → Key
              </div>
            </div>

            {/* Entered Sequence Slots */}
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={`h-14 rounded-xl border-2 flex items-center justify-center font-bold text-sm ${
                    sequence[slot]
                      ? 'bg-[#1E5431] border-[#52E07A] text-[#DCFCE7]'
                      : 'bg-[#311E11] border-[#A87C46] text-[#C99D62]/60'
                  }`}
                >
                  {sequence[slot] ?? `Slot ${slot + 1}`}
                </div>
              ))}
            </div>

            {/* Shuffled Tile Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['Gear', 'Sun', 'Key', 'Leaf'] as SymbolToken[]).map((sym) => {
                const used = sequence.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    disabled={used}
                    onClick={() => tapSymbol(sym)}
                    className={`py-3 rounded-xl font-bold text-sm border-2 cursor-pointer transition-transform ${
                      used
                        ? 'bg-[#214530]/60 border-[#52E07A]/50 text-[#86EFAC] opacity-60'
                        : 'tq-btn-amber'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {feedback}
          </div>
          {sequenceUnlocked && (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Unlock Archive</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
