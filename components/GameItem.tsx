import React, { useState } from 'react';
import { Game } from '../types';
import { TrashIcon, ChevronDownIcon, ClockIcon, StarIcon, CrosshairsIcon, PencilIcon } from './icons/Icons';

interface GameItemProps {
  game: Game;
  onDelete: (id: string) => void;
  onEdit: (game: Game) => void;
}

const StatDisplay: React.FC<{ label: string; value: string | number; children?: React.ReactNode }> = ({ label, value, children }) => (
    <div className="text-center">
        <p className="text-xs text-silver-lake font-medium">{label}</p>
        <div className="flex items-center justify-center gap-1">
          {children}
          <p className="font-bold text-lg text-platinum">{value}</p>
        </div>
    </div>
);


const GameItem: React.FC<GameItemProps> = ({ game, onDelete, onEdit }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formattedDate = new Date(game.date + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the item from expanding when deleting
    onDelete(game.id);
  }
  
  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the item from expanding when editing
    onEdit(game);
  }


  return (
    <div className="bg-navy/70 rounded-lg transition-all duration-300 hover:bg-navy/50 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex-1">
                <p className="text-sm text-silver-lake">{formattedDate}</p>
                <p className="font-bold text-lg text-platinum">vs {game.opponent}</p>
                <p className="font-semibold text-steel-blue">{game.score}</p>
            </div>
            <div className="flex items-center gap-4">
                <div className="flex gap-4 text-center">
                    <div>
                        <p className="text-xs text-silver-lake">G</p>
                        <p className="font-bold text-xl text-platinum">{game.goals}</p>
                    </div>
                    <div>
                        <p className="text-xs text-silver-lake">A</p>
                        <p className="font-bold text-xl text-platinum">{game.assists}</p>
                    </div>
                    <div>
                        <p className="text-xs text-silver-lake">P</p>
                        <p className="font-bold text-xl text-platinum">{game.points}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                      onClick={handleEdit}
                      className="p-2 text-silver-lake hover:text-blue-400 rounded-full hover:bg-steel-blue/30 transition-colors"
                      aria-label="Edit game"
                  >
                      <PencilIcon className="w-5 h-5" />
                  </button>
                  <button
                      onClick={handleDelete}
                      className="p-2 text-silver-lake hover:text-red-500 rounded-full hover:bg-steel-blue/30 transition-colors"
                      aria-label="Delete game"
                  >
                      <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
                <ChevronDownIcon className={`w-5 h-5 text-silver-lake transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
            </div>
        </div>
        {isExpanded && (
            <div className="border-t border-steel-blue/50 p-4">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-8 gap-4">
                    <StatDisplay label="+/-" value={game.plusMinus > 0 ? `+${game.plusMinus}`: game.plusMinus} />
                    <StatDisplay label="PIM" value={game.pim} />
                    <StatDisplay label="Shots" value={game.shots}>
                        <CrosshairsIcon className="w-4 h-4 text-silver-lake"/>
                    </StatDisplay>
                    <StatDisplay label="GWG" value={game.gwg} />
                    <StatDisplay label="PPG" value={game.ppg} />
                    <StatDisplay label="SHG" value={game.shg} />
                    <StatDisplay label="TOI" value={game.toi}>
                      <ClockIcon className="w-4 h-4 text-silver-lake"/>
                    </StatDisplay>
                    <StatDisplay label="Feeling" value={`${game.feeling}/5`}>
                      <StarIcon className="w-4 h-4 text-yellow-400" />
                    </StatDisplay>
                </div>
                {game.notes && (
                  <div className="mt-4 pt-4 border-t border-steel-blue/50">
                    <h4 className="font-semibold text-sm text-silver-lake mb-2">Notes:</h4>
                    <p className="text-sm text-platinum whitespace-pre-wrap">{game.notes}</p>
                  </div>
                )}
            </div>
        )}
    </div>
  );
};

export default GameItem;
