import React from 'react';
import { HockeyPuckIcon } from './icons/Icons';

interface HeaderProps {
  playerName?: string;
}

const Header: React.FC<HeaderProps> = ({ playerName }) => {
  return (
    <header className="shrink-0 bg-oxford-blue border-b border-steel-blue/30 safe-pt z-30 shadow-2xl">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <HockeyPuckIcon className="w-7 h-7 text-blue-500" />
          <h1 className="text-lg font-black text-platinum tracking-tighter uppercase">
            My Hockey Stats
          </h1>
        </div>
        {playerName && (
          <div className="bg-navy px-3 py-1 rounded-full border border-steel-blue/40">
            <span className="text-[10px] font-bold text-blue-400 uppercase">{playerName}</span>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;