import React, { useState, FormEvent, useEffect, useRef } from 'react';
import { Game } from '../types';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, StarIcon, StarIconFilled } from './icons/Icons';

// DatePickerCalendar Component defined inside AddGameModal to avoid creating new files
const DatePickerCalendar: React.FC<{
  onSelectDate: (date: string) => void;
  initialDate: string;
}> = ({ onSelectDate, initialDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date(initialDate ? initialDate + 'T00:00:00' : Date.now()));

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = endOfMonth.getDate();
  const startDayOfWeek = (startOfMonth.getDay() + 6) % 7; // Monday is 0

  const handleDayClick = (day: number) => {
    const selected = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const year = selected.getFullYear();
    const month = String(selected.getMonth() + 1).padStart(2, '0');
    const dayOfMonth = String(selected.getDate()).padStart(2, '0');
    onSelectDate(`${year}-${month}-${dayOfMonth}`);
  };
  
  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  
  const days = Array.from({ length: startDayOfWeek }, (_, i) => <div key={`empty-${i}`}></div>);
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const dayOfMonth = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${dayOfMonth}`;

    const isSelected = dateStr === initialDate;
    days.push(
      <button type="button" key={day} onClick={() => handleDayClick(day)} className={`w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors ${isSelected ? 'bg-blue-500 text-white' : 'hover:bg-steel-blue/50'}`}>
        {day}
      </button>
    );
  }

  return (
    <div className="bg-navy p-3 rounded-lg border border-steel-blue shadow-lg">
      <div className="flex justify-between items-center mb-2">
        <button type="button" onClick={handlePrevMonth} className="p-1 rounded-full hover:bg-steel-blue/50"><ChevronLeftIcon className="w-5 h-5" /></button>
        <div className="font-semibold text-sm">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</div>
        <button type="button" onClick={handleNextMonth} className="p-1 rounded-full hover:bg-steel-blue/50"><ChevronRightIcon className="w-5 h-5" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-silver-lake">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={`${d}-${i}`}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1 mt-2">{days}</div>
    </div>
  );
};


interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveGame: (game: Omit<Game, 'points'> & { id?: string }) => void;
  gameToEdit?: Game | null;
  onScrollToTop?: () => void;
}

const AddGameModal: React.FC<AddGameModalProps> = ({ isOpen, onClose, onSaveGame, gameToEdit, onScrollToTop }) => {
  const [date, setDate] = useState('');
  const [opponent, setOpponent] = useState('');
  const [score, setScore] = useState('');
  const [goals, setGoals] = useState('0');
  const [assists, setAssists] = useState('0');
  const [plusMinus, setPlusMinus] = useState('0');
  const [pim, setPim] = useState('0');
  const [gwg, setGwg] = useState('0');
  const [ppg, setPpg] = useState('0');
  const [shg, setShg] = useState('0');
  const [shots, setShots] = useState('0');
  const [toi, setToi] = useState('');
  const [feeling, setFeeling] = useState(3);
  const [notes, setNotes] = useState('');
  const [hoverFeeling, setHoverFeeling] = useState(0);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const isEditing = !!gameToEdit;

  const resetForm = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    setDate(`${year}-${month}-${day}`);
    setOpponent('');
    setScore('');
    setGoals('0');
    setAssists('0');
    setPlusMinus('0');
    setPim('0');
    setGwg('0');
    setPpg('0');
    setShg('0');
    setShots('0');
    setToi('');
    setFeeling(3);
    setNotes('');
    setIsCalendarOpen(false);
    setFormError(null);
  };

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      if (gameToEdit) {
        setDate(gameToEdit.date);
        setOpponent(gameToEdit.opponent);
        setScore(gameToEdit.score);
        setGoals(String(gameToEdit.goals));
        setAssists(String(gameToEdit.assists));
        setPlusMinus(String(gameToEdit.plusMinus));
        setPim(String(gameToEdit.pim));
        setGwg(String(gameToEdit.gwg));
        setPpg(String(gameToEdit.ppg));
        setShg(String(gameToEdit.shg));
        setShots(String(gameToEdit.shots));
        setToi(gameToEdit.toi);
        setFeeling(gameToEdit.feeling);
        setNotes(gameToEdit.notes || '');
        setIsCalendarOpen(false);
      } else {
        resetForm();
      }
    }
  }, [isOpen, gameToEdit]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!opponent.trim() || !date) {
      setFormError("Please fill in at least the date and opponent.");
      onScrollToTop?.();
      return;
    }
    setFormError(null);
    onSaveGame({ 
      id: gameToEdit?.id,
      date, 
      opponent, 
      score, 
      goals: Number(goals) || 0, 
      assists: Number(assists) || 0, 
      plusMinus: Number(plusMinus) || 0, 
      pim: Number(pim) || 0, 
      gwg: Number(gwg) || 0, 
      ppg: Number(ppg) || 0, 
      shg: Number(shg) || 0, 
      shots: Number(shots) || 0, 
      toi, 
      feeling,
      notes
    });
  };

  if (!isOpen) return null;

  return (
    <div className="w-full max-w-lg mx-auto bg-oxford-blue/90 border border-steel-blue/30 rounded-2xl shadow-2xl overflow-visible">
      <div className="px-4 py-4 border-b border-steel-blue/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="p-1.5 rounded-lg text-silver-lake hover:text-platinum hover:bg-steel-blue/20 transition-colors shrink-0"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <h2 className="text-lg md:text-2xl font-bold text-platinum truncate">
            {isEditing ? 'Edit Game' : 'Log New Game'}
          </h2>
        </div>
        <button
          type="submit"
          form="add-game-form"
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm shrink-0"
        >
          {isEditing ? 'Update' : 'Save'}
        </button>
      </div>

      <form id="add-game-form" onSubmit={handleSubmit} noValidate className="p-4 md:p-6 space-y-4">
        {formError && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm px-3 py-2 rounded-lg">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative" ref={datePickerRef}>
            <label className="block text-sm font-medium text-silver-lake mb-1">Date</label>
            <button type="button" onClick={() => setIsCalendarOpen(!isCalendarOpen)} className="w-full bg-navy text-platinum p-2.5 border border-steel-blue rounded-md flex justify-between items-center text-left">
              <span>{date ? new Date(date + 'T00:00:00').toLocaleDateString() : 'Select a date'}</span>
              <CalendarIcon className="w-5 h-5 text-silver-lake"/>
            </button>
            {isCalendarOpen && (
              <div className="absolute left-0 top-full mt-2 z-20 max-w-full">
                 <DatePickerCalendar onSelectDate={(d) => { setDate(d); setIsCalendarOpen(false); }} initialDate={date}/>
              </div>
            )}
          </div>
          <div>
            <label htmlFor="opponent" className="block text-sm font-medium text-silver-lake mb-1">Opponent</label>
            <input type="text" id="opponent" value={opponent} onChange={(e) => setOpponent(e.target.value)} className="w-full bg-navy text-platinum p-2.5 border border-steel-blue rounded-md focus:ring-2 focus:ring-blue-400 focus:border-blue-400" placeholder="e.g., Maple Leafs" required />
          </div>
          <div>
            <label htmlFor="score" className="block text-sm font-medium text-silver-lake mb-1">Final Score</label>
            <input type="text" id="score" value={score} onChange={(e) => setScore(e.target.value)} className="w-full bg-navy text-platinum p-2.5 border border-steel-blue rounded-md focus:ring-2 focus:ring-blue-400 focus:border-blue-400" placeholder="e.g., 5-3 W" />
          </div>
           <div>
            <label htmlFor="toi" className="block text-sm font-medium text-silver-lake mb-1">Time on Ice (TOI)</label>
            <input type="text" id="toi" value={toi} onChange={(e) => setToi(e.target.value)} className="w-full bg-navy text-platinum p-2.5 border border-steel-blue rounded-md focus:ring-2 focus:ring-blue-400 focus:border-blue-400" placeholder="e.g., 21:30" />
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
          <div><label htmlFor="goals" className="block text-sm font-medium text-silver-lake mb-1">Goals</label><input type="number" id="goals" value={goals} onChange={(e) => setGoals(e.target.value)} onFocus={() => goals === '0' && setGoals('')} onBlur={() => goals === '' && setGoals('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="assists" className="block text-sm font-medium text-silver-lake mb-1">Assists</label><input type="number" id="assists" value={assists} onChange={(e) => setAssists(e.target.value)} onFocus={() => assists === '0' && setAssists('')} onBlur={() => assists === '' && setAssists('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="shots" className="block text-sm font-medium text-silver-lake mb-1">Shots</label><input type="number" id="shots" value={shots} onChange={(e) => setShots(e.target.value)} onFocus={() => shots === '0' && setShots('')} onBlur={() => shots === '' && setShots('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="plusMinus" className="block text-sm font-medium text-silver-lake mb-1">+/-</label><input type="number" id="plusMinus" value={plusMinus} onChange={(e) => setPlusMinus(e.target.value)} onFocus={() => plusMinus === '0' && setPlusMinus('')} onBlur={() => plusMinus === '' && setPlusMinus('0')} className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="pim" className="block text-sm font-medium text-silver-lake mb-1">PIM</label><input type="number" id="pim" value={pim} onChange={(e) => setPim(e.target.value)} onFocus={() => pim === '0' && setPim('')} onBlur={() => pim === '' && setPim('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="ppg" className="block text-sm font-medium text-silver-lake mb-1">PPG</label><input type="number" id="ppg" value={ppg} onChange={(e) => setPpg(e.target.value)} onFocus={() => ppg === '0' && setPpg('')} onBlur={() => ppg === '' && setPpg('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="shg" className="block text-sm font-medium text-silver-lake mb-1">SHG</label><input type="number" id="shg" value={shg} onChange={(e) => setShg(e.target.value)} onFocus={() => shg === '0' && setShg('')} onBlur={() => shg === '' && setShg('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
          <div><label htmlFor="gwg" className="block text-sm font-medium text-silver-lake mb-1">GWG</label><input type="number" id="gwg" value={gwg} onChange={(e) => setGwg(e.target.value)} onFocus={() => gwg === '0' && setGwg('')} onBlur={() => gwg === '' && setGwg('0')} min="0" className="w-full bg-navy p-2.5 border border-steel-blue rounded-md" /></div>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-silver-lake mb-1">Game Notes</label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-navy text-platinum p-2.5 border border-steel-blue rounded-md focus:ring-2 focus:ring-blue-400 focus:border-blue-400" placeholder="e.g., Scored on a breakaway, good backcheck in the 2nd period..." rows={3}></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-silver-lake mb-2">Feeling (1-5)</label>
          <div
            className="flex justify-center items-center gap-2"
            onMouseLeave={() => setHoverFeeling(0)}
          >
            {[1, 2, 3, 4, 5].map(rate => (
              <button
                type="button"
                key={rate}
                onClick={() => setFeeling(rate)}
                onMouseEnter={() => setHoverFeeling(rate)}
                className="p-1 text-yellow-400 focus:outline-none transition-transform transform hover:scale-125"
                aria-label={`Rate ${rate} out of 5`}
              >
                {(hoverFeeling || feeling) >= rate ? 
                  <StarIconFilled className="w-8 h-8" /> : 
                  <StarIcon className="w-8 h-8" />
                }
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-steel-blue/20 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="flex-1 sm:flex-none px-5 py-3 bg-steel-blue text-platinum font-semibold rounded-lg hover:bg-steel-blue/80 transition-colors">Cancel</button>
          <button type="submit" className="flex-1 sm:flex-none px-5 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-500 transition-colors shadow-lg">{isEditing ? 'Update Game' : 'Save Game'}</button>
        </div>
      </form>
    </div>
  );
};

export default AddGameModal;