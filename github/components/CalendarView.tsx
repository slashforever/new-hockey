import React, { useState } from 'react';
import { Game } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './icons/Icons';

interface CalendarViewProps {
  games: Game[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ games }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const gamesByDate = React.useMemo(() => {
    const map = new Map<string, Game[]>();
    games.forEach(game => {
      const dateKey = game.date;
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(game);
    });
    return map;
  }, [games]);

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = endOfMonth.getDate();
  const startDayOfWeek = (startOfMonth.getDay() + 6) % 7; // 0 for Monday

  const days = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(<div key={`empty-${i}`} className="border-r border-b border-steel-blue/50"></div>);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateString = date.toISOString().split('T')[0];
    const gamesOnDay = gamesByDate.get(dateString);
    const isToday = new Date().toISOString().split('T')[0] === dateString;

    days.push(
      <div key={day} className={`p-2 border-r border-b border-steel-blue/50 relative min-h-[80px] ${isToday ? 'bg-steel-blue/30' : ''}`}>
        <span className={`text-sm ${isToday ? 'text-blue-400 font-bold' : 'text-silver-lake'}`}>{day}</span>
        {gamesOnDay && (
          <div className="absolute bottom-2 right-2 flex gap-1">
             {gamesOnDay.map(g => <div key={g.id} className="w-2 h-2 bg-blue-400 rounded-full" title={`vs ${g.opponent}`}></div>)}
          </div>
        )}
      </div>
    );
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthYearFormat = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
  });

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="bg-oxford-blue/80 rounded-xl shadow-lg p-4 md:p-6 backdrop-blur-sm">
      <div className="flex justify-between items-center mb-4">
        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-steel-blue/50">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h3 className="text-xl font-bold text-center">
          {monthYearFormat.format(currentDate)}
        </h3>
        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-steel-blue/50">
          <ChevronRightIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="grid grid-cols-7 border-t border-l border-steel-blue/50">
        {weekDays.map(day => (
          <div key={day} className="text-center font-semibold text-sm py-2 border-r border-b border-steel-blue/50 text-silver-lake">
            {day}
          </div>
        ))}
        {days}
      </div>
    </div>
  );
};

export default CalendarView;