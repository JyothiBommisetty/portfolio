import React, { useState } from 'react';
import { Brain, Check, RefreshCw, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface AITrainingPuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

type PetCategory = 'cat' | 'dog';

interface PetCard {
  id: string;
  name: string;
  category: PetCategory;
  coat: string;
  earStyle: 'pointy' | 'floppy' | 'folded';
  extraExample?: boolean;
}

const INITIAL_EXAMPLES: PetCard[] = [
  { id: 'c1', name: 'Ginger Tabby', category: 'cat', coat: '#D97724', earStyle: 'pointy' },
  { id: 'd1', name: 'Golden Pup', category: 'dog', coat: '#C8964B', earStyle: 'floppy' },
  { id: 'c2', name: 'Tuxedo Kitty', category: 'cat', coat: '#374151', earStyle: 'pointy' },
  { id: 'd2', name: 'Spotted Hound', category: 'dog', coat: '#9A6338', earStyle: 'floppy' },
];

const EXTRA_EXAMPLES: PetCard[] = [
  { id: 'c3', name: 'Fold-Ear Cat', category: 'cat', coat: '#94A3B8', earStyle: 'folded', extraExample: true },
  { id: 'd3', name: 'Pointy Corgi', category: 'dog', coat: '#D48A3B', earStyle: 'pointy', extraExample: true },
];

const TEST_PETS: PetCard[] = [
  { id: 't1', name: 'Sunny Kitten', category: 'cat', coat: '#E09F3E', earStyle: 'pointy' },
  { id: 't2', name: 'Friendly Beagle', category: 'dog', coat: '#8D5524', earStyle: 'floppy' },
  { id: 't3', name: 'Scottish Fold', category: 'cat', coat: '#A8A29E', earStyle: 'folded' },
  { id: 't4', name: 'Happy Corgi', category: 'dog', coat: '#CC7A29', earStyle: 'pointy' },
];

const PetIllustration: React.FC<{ pet: PetCard }> = ({ pet }) => (
  <svg viewBox="0 0 80 68" className="w-16 h-14 mx-auto">
    {/* Ears */}
    {pet.earStyle === 'pointy' && (
      <>
        <polygon points="18,28 24,8 36,22" fill={pet.coat} stroke="#3B2314" strokeWidth="2.2" />
        <polygon points="62,28 56,8 44,22" fill={pet.coat} stroke="#3B2314" strokeWidth="2.2" />
      </>
    )}
    {pet.earStyle === 'floppy' && (
      <>
        <ellipse cx="17" cy="36" rx="8" ry="16" fill={pet.coat} stroke="#3B2314" strokeWidth="2.2" />
        <ellipse cx="63" cy="36" rx="8" ry="16" fill={pet.coat} stroke="#3B2314" strokeWidth="2.2" />
      </>
    )}
    {pet.earStyle === 'folded' && (
      <>
        <path d="M 18 26 Q 22 14 34 22 Z" fill={pet.coat} stroke="#3B2314" strokeWidth="2.2" />
        <path d="M 62 26 Q 58 14 46 22 Z" fill={pet.coat} stroke="#3B2314" strokeWidth="2.2" />
      </>
    )}
    {/* Head */}
    <ellipse cx="40" cy="38" rx="22" ry="20" fill={pet.coat} stroke="#3B2314" strokeWidth="2.5" />
    {/* Muzzle for dog or cute whiskers for cat */}
    {pet.category === 'dog' ? (
      <>
        <ellipse cx="40" cy="45" rx="11" ry="8" fill="#F6E3C5" />
        <ellipse cx="40" cy="42" rx="4.5" ry="3.2" fill="#2A1B12" />
        <path d="M 35 48 Q 40 53 45 48" stroke="#2A1B12" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <polygon points="36,41 44,41 40,45" fill="#F4978E" />
        <path d="M 14 41 L 28 43 M 14 47 L 28 46 M 66 41 L 52 43 M 66 47 L 52 46" stroke="#2A1B12" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
    {/* Eyes */}
    <circle cx="31" cy="34" r="3.2" fill="#1E140D" />
    <circle cx="49" cy="34" r="3.2" fill="#1E140D" />
    <circle cx="32" cy="33" r="1.1" fill="#FFFFFF" />
    <circle cx="50" cy="33" r="1.1" fill="#FFFFFF" />
  </svg>
);

export const AITrainingPuzzle: React.FC<AITrainingPuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [stage, setStage] = useState<'train' | 'test' | 'retrain' | 'complete'>(
    alreadySolved ? 'complete' : 'train'
  );
  const [sortedMap, setSortedMap] = useState<Record<string, PetCategory>>(
    (): Record<string, PetCategory> =>
      alreadySolved ? { c1: 'cat', d1: 'dog', c2: 'cat', d2: 'dog', c3: 'cat', d3: 'dog' } : {}
  );
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [testAnswers, setTestAnswers] = useState<Record<string, PetCategory>>({});
  const [hasExtraTrained, setHasExtraTrained] = useState(alreadySolved);
  const [feedback, setFeedback] = useState(
    'Step 1: Sort the 4 pet pictures into the Cats and Dogs training bins, then click Train AI!'
  );

  const activePool = stage === 'retrain' ? [...INITIAL_EXAMPLES, ...EXTRA_EXAMPLES] : INITIAL_EXAMPLES;
  const unsortedCards = activePool.filter((card) => !sortedMap[card.id]);
  const catCount = Object.values(sortedMap).filter((v) => v === 'cat').length;
  const dogCount = Object.values(sortedMap).filter((v) => v === 'dog').length;

  const placeCard = (cardId: string, bin: PetCategory) => {
    const card = [...INITIAL_EXAMPLES, ...EXTRA_EXAMPLES].find((c) => c.id === cardId);
    if (!card) return;
    if (card.category === bin) {
      soundEngine.snap();
      setSortedMap((prev) => ({ ...prev, [cardId]: bin }));
      setSelectedCard(null);
      setFeedback(`Added "${card.name}" to the ${bin === 'cat' ? 'Cats' : 'Dogs'} training bin!`);
    } else {
      soundEngine.gentleError();
      setFeedback(`Look closely at ${card.name}'s whiskers and snout — try the other training bin!`);
    }
  };

  const runTraining = () => {
    setIsTraining(true);
    soundEngine.click();
    window.setTimeout(() => {
      setIsTraining(false);
      soundEngine.puzzleSolved();
      if (stage === 'retrain') {
        setHasExtraTrained(true);
        setTestAnswers({});
        setStage('test');
        setFeedback('Model retrained with diverse examples! Now classify the 4 test pictures to verify 100% accuracy.');
      } else {
        setStage('test');
        setFeedback('Training complete! Now help test the robot on 4 brand-new pictures.');
      }
    }, 900);
  };

  const classifyTestPet = (pet: PetCard, guess: PetCategory) => {
    if (guess !== pet.category) {
      soundEngine.gentleError();
      setFeedback(`Look at ${pet.name} — whiskers mean cat, round snout means dog. Try the other button!`);
      return;
    }
    soundEngine.snap();
    const next = { ...testAnswers, [pet.id]: guess };
    setTestAnswers(next);

    if (Object.keys(next).length === TEST_PETS.length) {
      if (!hasExtraTrained) {
        setStage('retrain');
        setFeedback(
          'Aha! The robot got confused by the Fold-Ear Cat & Pointy Corgi because it only saw basic ears! Add the 2 new training examples and click Retrain AI.'
        );
      } else {
        setStage('complete');
        soundEngine.puzzleSolved();
        setFeedback('100% Accuracy! Diverse training examples taught the AI robot to recognize every cat and dog!');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-3xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3B2314] border border-[#C99D62] flex items-center justify-center text-[#F5B841]">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                AI Training Lab – Teach the Robot
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                {stage === 'train' && 'Stage 1 of 3 · Label training examples'}
                {stage === 'test' && (hasExtraTrained ? 'Stage 3 of 3 · Final Accuracy Test' : 'Stage 2 of 3 · Test the AI Model')}
                {stage === 'retrain' && 'Stage 3 of 3 · Add Missing Examples & Retrain'}
                {stage === 'complete' && 'Model Trained · 100% Accuracy Achieved'}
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

        {/* STAGE: TRAIN or RETRAIN */}
        {(stage === 'train' || stage === 'retrain') && (
          <div>
            {/* Unsorted cards */}
            <div className="mb-3">
              <div className="text-xs font-semibold text-[#F6E3C5]/85 mb-2">
                {unsortedCards.length > 0
                  ? 'Drag a picture (or tap it, then tap a bin below):'
                  : 'All examples labeled! Ready to train the robot.'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {unsortedCards.map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', pet.id);
                      setSelectedCard(pet.id);
                    }}
                    onClick={() => {
                      soundEngine.click();
                      setSelectedCard(pet.id);
                    }}
                    className={`tq-parchment rounded-xl p-2 text-center cursor-grab active:cursor-grabbing transition-transform ${
                      selectedCard === pet.id ? 'ring-3 ring-[#38BDF8] scale-[1.03]' : ''
                    }`}
                  >
                    <PetIllustration pet={pet} />
                    <div className="text-xs font-bold mt-1">{pet.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Cats & Dogs Drop Bins */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {(['cat', 'dog'] as PetCategory[]).map((bin) => {
                const count = bin === 'cat' ? catCount : dogCount;
                return (
                  <button
                    key={bin}
                    type="button"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain');
                      if (id) placeCard(id, bin);
                    }}
                    onClick={() => {
                      if (selectedCard) placeCard(selectedCard, bin);
                    }}
                    className={`rounded-xl p-3.5 border-2 border-dashed text-center transition-colors cursor-pointer ${
                      selectedCard
                        ? 'bg-[#3C2616] border-[#F5B841] hover:bg-[#4B301C]'
                        : 'bg-[#311E11]/85 border-[#A87C46]'
                    }`}
                  >
                    <div className="tq-display text-base font-bold text-[#FFF4DF]">
                      {bin === 'cat' ? 'Cats Bin' : 'Dogs Bin'}
                    </div>
                    <div className="text-xs tq-mono text-[#E7CCA1] mt-1">
                      {count} example{count === 1 ? '' : 's'} stored
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Train / Retrain Button */}
            <div className="flex justify-center">
              <button
                type="button"
                disabled={unsortedCards.length > 0 || isTraining}
                onClick={runTraining}
                className="tq-btn-amber px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {stage === 'retrain' ? <RefreshCw className="w-4 h-4" /> : <Brain className="w-4 h-4" />}
                <span>
                  {isTraining
                    ? 'Training Robot Brain...'
                    : stage === 'retrain'
                      ? 'Retrain AI Model'
                      : 'Train AI'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE: TEST */}
        {stage === 'test' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            {TEST_PETS.map((pet) => {
              const answered = testAnswers[pet.id];
              const robotConfidence =
                !hasExtraTrained && (pet.id === 't3' || pet.id === 't4') ? 'Unsure (52%)' : 'Confident (98%)';
              return (
                <div key={pet.id} className="tq-parchment rounded-xl p-2.5 flex flex-col justify-between">
                  <div>
                    <PetIllustration pet={pet} />
                    <div className="text-xs font-bold text-center mt-1">{pet.name}</div>
                    <div className="text-[11px] text-center text-[#6B4423] mt-0.5">
                      Robot: {robotConfidence}
                    </div>
                  </div>
                  {answered ? (
                    <div className="mt-2 py-1 rounded-md bg-[#205734] text-white text-xs font-bold text-center">
                      ✓ {answered === 'cat' ? 'Cat' : 'Dog'}
                    </div>
                  ) : (
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => classifyTestPet(pet, 'cat')}
                        className="py-1.5 rounded-md bg-[#57351F] text-[#F6E3C5] text-xs font-bold cursor-pointer hover:brightness-110"
                      >
                        Cat
                      </button>
                      <button
                        type="button"
                        onClick={() => classifyTestPet(pet, 'dog')}
                        className="py-1.5 rounded-md bg-[#2E4A43] text-[#F6E3C5] text-xs font-bold cursor-pointer hover:brightness-110"
                      >
                        Dog
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STAGE: COMPLETE */}
        {stage === 'complete' && (
          <div className="tq-parchment rounded-xl p-4 text-center mb-3">
            <div className="tq-display text-lg font-bold text-[#1E5431]">
              Robot Accuracy: 100% (4/4 Pets Recognized!)
            </div>
            <p className="text-xs sm:text-sm mt-1 text-[#4A2E1A]">
              You discovered a real AI principle: machines learn best when given varied, well-labeled examples!
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {feedback}
          </div>
          {stage === 'complete' && (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Finish Training</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
