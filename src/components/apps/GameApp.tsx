import React from 'react';
import { TechQuestGame } from '../../techquest/TechQuestGame';

export const GameApp: React.FC<{ onClose: () => void }> = ({ onClose }) => {

  return (
    <div
      className="w-full h-full overflow-hidden bg-[#273229] relative flex flex-col isolate"
      style={{ transform: 'translate3d(0, 0, 0)' }}
    >
      <TechQuestGame onClose={onClose} />
    </div>
  );
};
