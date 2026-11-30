import React from 'react';
import { Game } from '../types';
import GameItem from './GameItem';

interface GameLogProps {
  games: Game[];
  onDeleteGame: (id: string) => void;
  onEditGame: (game: Game) => void;
}

const GameLog: React.FC<GameLogProps> = ({ games, onDeleteGame, onEditGame }) => {
  return (
    <div className="bg-oxford-blue/80 rounded-xl shadow-lg p-4 md:p-6 backdrop-blur-sm">
      <h3 className="text-xl font-bold mb-4 text-platinum">Game Log</h3>
      {games.length === 0 ? (
        <div className="text-center py-10 text-silver-lake">
          <p>No games logged yet.</p>
          <p>Click the '+' button to add your first game!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {games.map(game => (
            <GameItem key={game.id} game={game} onDelete={onDeleteGame} onEdit={onEditGame} />
          ))}
        </div>
      )}
    </div>
  );
};

export default GameLog;
