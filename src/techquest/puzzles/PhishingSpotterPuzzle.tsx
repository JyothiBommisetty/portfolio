import React, { useState } from 'react';
import { AlertTriangle, Check, Mail, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface PhishingSpotterPuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

interface InboxMsg {
  id: string;
  sender: string;
  subject: string;
  body: string;
  isPhishing: boolean;
  explanation: string;
}

const MESSAGES: InboxMsg[] = [
  {
    id: 'm1',
    sender: 'library@techquest.lab',
    subject: 'Afternoon Tea & Lab Maintenance',
    body: 'Hi Explorer! The archive room lights were fixed today. Stop by whenever you need Blueprint #402.',
    isPhishing: false,
    explanation: 'This comes from the real lab address and asks for no secret passwords.',
  },
  {
    id: 'm2',
    sender: 'urgent-prize@fr33-g0ld-click.xyz',
    subject: 'URGENT!! YOU WON 10,000 KEYS — SEND PASSWORD NOW!',
    body: 'Reply with your vault password within 60 seconds or your lab account will be deleted forever! Click here fast!',
    isPhishing: true,
    explanation: 'Spot on! Strange sender domain, panic urgency, and asking for your password are classic phishing red flags.',
  },
  {
    id: 'm3',
    sender: 'byte@techquest.lab',
    subject: 'Friendly Reminder from Byte',
    body: 'Beep boop! Remember to check all 3 consoles in the Security Room before opening the Central System Door.',
    isPhishing: false,
    explanation: 'That is a genuine helpful message from your robot companion Byte!',
  },
];

export const PhishingSpotterPuzzle: React.FC<PhishingSpotterPuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [flaggedId, setFlaggedId] = useState<string | null>(alreadySolved ? 'm2' : null);
  const [feedback, setFeedback] = useState(
    'Read the 3 inbox messages carefully and tap "Report Phishing" on the suspicious trap!'
  );

  const solved = flaggedId === 'm2';

  const reportMessage = (msg: InboxMsg) => {
    setFlaggedId(msg.id);
    if (msg.isPhishing) {
      soundEngine.puzzleSolved();
      setFeedback(msg.explanation);
    } else {
      soundEngine.gentleError();
      setFeedback(`Actually, that message is safe! ${msg.explanation} Check the sender and wording on the other messages.`);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-2xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1F342A] border border-[#52E07A] flex items-center justify-center text-[#52E07A]">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Inbox Terminal – Spot the Phishing Message
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Check the sender address and look for fake urgency or requests for passwords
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

        <div className="space-y-3 mb-4">
          {MESSAGES.map((msg) => {
            const isPicked = flaggedId === msg.id;
            return (
              <div
                key={msg.id}
                className={`rounded-xl p-3.5 border-2 transition-colors ${
                  isPicked && msg.isPhishing
                    ? 'bg-[#1D4E32] border-[#52E07A] text-[#DCFCE7]'
                    : isPicked
                      ? 'bg-[#5A241E] border-[#F87171] text-[#FEE2E2]'
                      : 'tq-parchment'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                  <div className="min-w-0">
                    <div className="font-bold text-sm">{msg.subject}</div>
                    <div className="text-xs tq-mono opacity-80 truncate">From: {msg.sender}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => reportMessage(msg)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      isPicked && msg.isPhishing
                        ? 'bg-[#52E07A] text-[#12291A]'
                        : 'bg-[#B65721] text-white hover:brightness-110'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{isPicked && msg.isPhishing ? 'Phishing Blocked' : 'Report Phishing'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm opacity-90 leading-relaxed">{msg.body}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {feedback}
          </div>
          {solved && (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Quarantine Threat</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
