
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Game, SeasonStats, Player } from './types';
import Header from './components/Header';
import StatCard from './components/StatCard';
import AddGameModal from './components/AddGameModal';
import CalendarView from './components/CalendarView';
import GameLog from './components/GameLog';
import SplashScreen from './components/SplashScreen';
import { Logo } from './components/Logo';
import { PlusIcon, ListBulletIcon } from './components/icons/Icons';
import {
  loadFromLocalStorageSync,
  loadAppData,
  saveAppData,
  requestPersistentStorage,
  hasAnyData,
  validateImportedData,
  StoredHockeyData,
} from './utils/storage';

const createId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

type View = 'dashboard' | 'calendar' | 'settings';

interface SummaryFilter {
  type: 'total' | 'year' | 'dateRange';
  year?: number;
  startDate?: string;
  endDate?: string;
}

const ConfirmModal: React.FC<{
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-oxford-blue border border-steel-blue w-full max-w-xs rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-bold text-platinum mb-2">{title}</h3>
        <p className="text-silver-lake mb-6">{message}</p>
        <div className="flex gap-3">
          <button 
            onClick={onCancel}
            className="flex-1 py-3 bg-steel-blue/30 text-platinum font-semibold rounded-xl hover:bg-steel-blue/50 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const PlayerSelectionView: React.FC<{
  players: Player[];
  onSelectPlayer: (id: string) => void;
  onCreatePlayer: (name: string) => void;
}> = ({ players, onSelectPlayer, onCreatePlayer }) => {
  const [newPlayerName, setNewPlayerName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlayerName.trim()) {
      onCreatePlayer(newPlayerName.trim());
      setNewPlayerName('');
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto overscroll-contain custom-scrollbar">
      <div className="flex flex-col items-center justify-center min-h-full text-center p-6">
      <div className="safe-pt" />
      <Logo className="w-40 mb-8" />
      <h2 className="text-2xl font-bold mb-6 text-platinum">Select Profile</h2>
      <div className="w-full max-w-sm space-y-3 mb-10 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
        {players.length > 0 ? (
          players.map(player => (
            <button
              key={player.id}
              onClick={() => onSelectPlayer(player.id)}
              className="w-full bg-oxford-blue text-platinum text-lg font-semibold p-5 rounded-2xl shadow-lg active:scale-95 transition-transform border border-steel-blue/30"
            >
              {player.name}
            </button>
          ))
        ) : (
          <p className="text-silver-lake italic">No player profiles found.</p>
        )}
      </div>

      <div className="w-full max-w-sm mt-auto">
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            placeholder="New player name"
            className="w-full bg-navy text-platinum p-4 border border-steel-blue rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-xl transition-colors"
          >
            Create New Profile
          </button>
        </form>
      </div>
      <div className="safe-pb h-4" />
      </div>
    </div>
  );
};

const SettingsView: React.FC<{
  filter: SummaryFilter;
  onFilterChange: (filter: SummaryFilter) => void;
  availableYears: number[];
  players: Player[];
  currentPlayerId: string | null;
  onSelectPlayer: (id: string) => void;
  onCreatePlayer: (name: string) => void;
  onSwitchProfileScreen: () => void;
  onExportData: () => void;
  onImportData: (file: File) => Promise<void>;
}> = ({
  filter,
  onFilterChange,
  availableYears,
  players,
  currentPlayerId,
  onSelectPlayer,
  onCreatePlayer,
  onSwitchProfileScreen,
  onExportData,
  onImportData,
}) => {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [dataNotice, setDataNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTypeChange = (type: SummaryFilter['type']) => {
    if (type === 'total') onFilterChange({ type: 'total' });
    else if (type === 'year') onFilterChange({ type: 'year', year: availableYears[0] || new Date().getFullYear() });
    else onFilterChange({ type: 'dateRange', startDate: '', endDate: '' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImportData(file);
      setDataNotice({ type: 'success', text: 'Saved data restored into application data.' });
    } catch (err) {
      setDataNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not restore file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <section className="bg-oxford-blue/80 rounded-2xl p-5 border border-steel-blue/20">
        <h3 className="text-lg font-bold mb-4 text-silver-lake uppercase tracking-wider">Summary View</h3>
        <div className="flex gap-2 bg-navy p-1 rounded-xl mb-4">
          {(['total', 'year', 'dateRange'] as const).map((type) => (
            <button
              key={type}
              onClick={() => handleTypeChange(type)}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${filter.type === type ? 'bg-blue-600 text-white shadow-lg' : 'text-silver-lake'}`}
            >
              {type === 'dateRange' ? 'Range' : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
        {filter.type === 'year' && (
           <select
            value={filter.year}
            onChange={(e) => onFilterChange({ ...filter, year: parseInt(e.target.value) })}
            className="w-full bg-navy text-platinum p-3 rounded-xl border border-steel-blue/50"
          >
            {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
          </select>
        )}
        {filter.type === 'dateRange' && (
          <div className="grid grid-cols-2 gap-3">
             <input type="date" value={filter.startDate} onChange={(e) => onFilterChange({...filter, startDate: e.target.value})} className="bg-navy p-3 rounded-xl text-sm" />
             <input type="date" value={filter.endDate} onChange={(e) => onFilterChange({...filter, endDate: e.target.value})} className="bg-navy p-3 rounded-xl text-sm" />
          </div>
        )}
      </section>

      <section className="bg-oxford-blue/80 rounded-2xl p-5 border border-steel-blue/20">
        <h3 className="text-lg font-bold mb-4 text-silver-lake uppercase tracking-wider">Profiles</h3>
        <select
          value={currentPlayerId || ''}
          onChange={(e) => onSelectPlayer(e.target.value)}
          className="w-full bg-navy text-platinum p-4 rounded-xl border border-steel-blue/50 mb-4"
        >
          {players.map(player => <option key={player.id} value={player.id}>{player.name}</option>)}
        </select>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            placeholder="Add player..."
            className="flex-grow bg-navy text-platinum p-3 rounded-xl border border-steel-blue/50 outline-none"
          />
          <button 
            onClick={() => { if(newPlayerName.trim()) { onCreatePlayer(newPlayerName.trim()); setNewPlayerName(''); } }}
            className="bg-blue-600 px-5 py-3 rounded-xl font-bold"
          >
            Add
          </button>
        </div>
        <button
          type="button"
          onClick={onSwitchProfileScreen}
          className="w-full py-3 bg-steel-blue/30 hover:bg-steel-blue/50 text-platinum font-semibold rounded-xl transition-colors text-sm"
        >
          Switch Player Screen
        </button>
      </section>

      <section className="bg-oxford-blue/80 rounded-2xl p-5 border border-steel-blue/20">
        <h3 className="text-lg font-bold mb-2 text-silver-lake uppercase tracking-wider">Application Data</h3>
        <p className="text-xs text-silver-lake mb-4">
          Player profiles and game scores are automatically saved in application data. You can also export or restore a backup file.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              onExportData();
              setDataNotice({ type: 'success', text: 'Backup file downloaded.' });
            }}
            className="py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors text-sm"
          >
            Export File
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="py-3 px-4 bg-steel-blue/40 hover:bg-steel-blue/60 text-platinum font-semibold rounded-xl transition-colors text-sm"
          >
            Import File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        {dataNotice && (
          <p className={`mt-3 text-xs ${dataNotice.type === 'error' ? 'text-red-300' : 'text-blue-300'}`}>
            {dataNotice.text}
          </p>
        )}
      </section>
    </div>
  );
};

const App: React.FC = () => {
  const [initialSnapshot] = useState<StoredHockeyData>(() => loadFromLocalStorageSync());
  const [isLoading, setIsLoading] = useState(true);
  const [players, setPlayers] = useState<Player[]>(initialSnapshot.players);
  const [currentPlayerId, setCurrentPlayerId] = useState<string | null>(initialSnapshot.currentPlayerId);
  const [gamesByPlayerId, setGamesByPlayerId] = useState<Record<string, Game[]>>(initialSnapshot.gamesByPlayerId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [view, setView] = useState<View>('dashboard');
  const [summaryFilter, setSummaryFilter] = useState<SummaryFilter>({ type: 'total' });
  
  // Custom confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const hasUserMutatedRef = useRef(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;
    requestPersistentStorage();
    loadAppData().then((loaded) => {
      if (cancelled || hasUserMutatedRef.current) return;
      const shouldHydrate =
        hasAnyData(loaded) &&
        (!hasAnyData(initialSnapshot) || (loaded.updatedAt ?? 0) > (initialSnapshot.updatedAt ?? 0));

      if (shouldHydrate) {
        setPlayers(loaded.players);
        setGamesByPlayerId(loaded.gamesByPlayerId);
        setCurrentPlayerId(loaded.currentPlayerId);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialSnapshot]);

  const commitAppData = useCallback(
    (nextPlayers: Player[], nextGamesByPlayerId: Record<string, Game[]>, nextCurrentPlayerId: string | null) => {
      hasUserMutatedRef.current = true;
      setPlayers(nextPlayers);
      setGamesByPlayerId(nextGamesByPlayerId);
      setCurrentPlayerId(nextCurrentPlayerId);
      void saveAppData({
        players: nextPlayers,
        gamesByPlayerId: nextGamesByPlayerId,
        currentPlayerId: nextCurrentPlayerId,
        updatedAt: Date.now(),
      });
    },
    []
  );

  const games = useMemo(() => currentPlayerId ? (gamesByPlayerId[currentPlayerId] || []) : [], [currentPlayerId, gamesByPlayerId]);
  const currentPlayer = useMemo(() => players.find(p => p.id === currentPlayerId), [players, currentPlayerId]);

  const scrollMainToTop = useCallback(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAddModal = () => {
    setEditingGame(null);
    setIsModalOpen(true);
    requestAnimationFrame(() => mainRef.current?.scrollTo({ top: 0 }));
  };
  const handleOpenEditModal = (game: Game) => {
    setEditingGame(game);
    setIsModalOpen(true);
    requestAnimationFrame(() => mainRef.current?.scrollTo({ top: 0 }));
  };

  const handleSelectPlayer = useCallback(
    (id: string | null) => {
      commitAppData(players, gamesByPlayerId, id);
    },
    [players, gamesByPlayerId, commitAppData]
  );

  const handleCreatePlayer = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const id = createId();
      const nextPlayers = [...players, { id, name: trimmed }];
      const nextGamesByPlayerId = { ...gamesByPlayerId, [id]: [] };
      commitAppData(nextPlayers, nextGamesByPlayerId, id);
    },
    [players, gamesByPlayerId, commitAppData]
  );
  
  const saveGame = useCallback((gameData: Omit<Game, 'points'> & { id?: string }) => {
    if (!currentPlayerId) return;
    const points = gameData.goals + gameData.assists;
    const currentGames = [...(gamesByPlayerId[currentPlayerId] || [])];
    
    if (gameData.id) {
      const index = currentGames.findIndex(g => g.id === gameData.id);
      if (index !== -1) currentGames[index] = { ...gameData, id: gameData.id, points };
    } else {
      currentGames.push({ ...gameData, id: createId(), points });
    }
    
    currentGames.sort((a, b) => new Date(b.date + 'T00:00:00').getTime() - new Date(a.date + 'T00:00:00').getTime());
    const nextGamesByPlayerId = { ...gamesByPlayerId, [currentPlayerId]: currentGames };
    commitAppData(players, nextGamesByPlayerId, currentPlayerId);
    setIsModalOpen(false);
  }, [currentPlayerId, gamesByPlayerId, players, commitAppData]);

  const deleteGame = useCallback(() => {
    if (!currentPlayerId || !confirmDeleteId) return;
    const updated = (gamesByPlayerId[currentPlayerId] || []).filter(g => g.id !== confirmDeleteId);
    const nextGamesByPlayerId = { ...gamesByPlayerId, [currentPlayerId]: updated };
    commitAppData(players, nextGamesByPlayerId, currentPlayerId);
    setConfirmDeleteId(null);
  }, [currentPlayerId, gamesByPlayerId, confirmDeleteId, players, commitAppData]);

  const handleExportData = useCallback(() => {
    const payload: StoredHockeyData = {
      players,
      gamesByPlayerId,
      currentPlayerId,
      updatedAt: Date.now(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `my-hockey-stats-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [players, gamesByPlayerId, currentPlayerId]);

  const handleImportData = useCallback(async (file: File) => {
    const text = await file.text();
    const validated = validateImportedData(text);
    if (!validated) {
      throw new Error('Invalid hockey stats backup file.');
    }
    commitAppData(validated.players, validated.gamesByPlayerId, validated.currentPlayerId);
  }, [commitAppData]);

  const filteredGames = useMemo(() => {
    if (summaryFilter.type === 'year') {
      return games.filter(g => parseInt(g.date.split('-')[0], 10) === summaryFilter.year);
    }
    if (summaryFilter.type === 'dateRange' && summaryFilter.startDate && summaryFilter.endDate) {
      return games.filter(g => g.date >= summaryFilter.startDate! && g.date <= summaryFilter.endDate!);
    }
    return games;
  }, [games, summaryFilter]);

  const seasonStats: SeasonStats = useMemo(() => {
    // Explicitly type the accumulator as SeasonStats to ensure arithmetic operations on properties are valid.
    const s = filteredGames.reduce((acc, g) => {
      acc.gamesPlayed++;
      acc.totalGoals += g.goals;
      acc.totalAssists += g.assists;
      acc.totalPoints += g.points;
      acc.totalPlusMinus += g.plusMinus;
      acc.totalPim += g.pim;
      acc.totalGwg += g.gwg;
      acc.totalPpg += g.ppg;
      acc.totalShg += g.shg;
      acc.totalShots += g.shots;
      return acc;
    }, { 
      gamesPlayed: 0, 
      totalGoals: 0, 
      totalAssists: 0, 
      totalPoints: 0, 
      totalPlusMinus: 0, 
      totalPim: 0, 
      totalGwg: 0, 
      totalPpg: 0, 
      totalShg: 0, 
      totalShots: 0, 
      shootingPercentage: 0 
    } as SeasonStats);
    
    // Explicitly cast to Number for division to resolve potential inference issues with arithmetic operations (fix for line 284 error).
    const goals = Number(s.totalGoals);
    const shots = Number(s.totalShots);
    s.shootingPercentage = shots > 0 ? parseFloat(((goals / shots) * 100).toFixed(1)) : 0;
    return s;
  }, [filteredGames]);

  const availableYears = useMemo(() => Array.from(new Set<number>(games.map(g => parseInt(g.date.split('-')[0], 10)).filter(n => !isNaN(n)))).sort((a, b) => b - a), [games]);

  if (isLoading) return <SplashScreen onFinished={() => setIsLoading(false)} />;

  if (!currentPlayerId) return <PlayerSelectionView players={players} onSelectPlayer={handleSelectPlayer} onCreatePlayer={handleCreatePlayer} />;

  return (
    <div className="relative h-full w-full overflow-hidden flex flex-col bg-navy text-platinum">
      <div className="fixed inset-0 z-0 bg-[url('https://images.unsplash.com/photo-1542736314-3a523e5e4142?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
      
      <Header playerName={currentPlayer?.name} />
      
      <main
        ref={mainRef}
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y custom-scrollbar relative z-10 px-4 pt-4 ${isModalOpen ? 'pb-20' : 'pb-32'}`}
      >
        {isModalOpen ? (
          <AddGameModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSaveGame={saveGame}
            gameToEdit={editingGame}
            onScrollToTop={scrollMainToTop}
          />
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold uppercase tracking-widest text-silver-lake">
                {view === 'dashboard' ? 'Season Data' : view === 'calendar' ? 'Schedule' : 'Settings'}
              </h2>
              <div className="flex gap-1 bg-oxford-blue p-1 rounded-xl shadow-lg border border-steel-blue/20">
                <button onClick={() => setView('dashboard')} className={`p-2 rounded-lg ${view === 'dashboard' ? 'bg-blue-600 text-white' : 'text-silver-lake'}`}><ListBulletIcon className="w-6 h-6"/></button>
                <button onClick={() => setView('calendar')} className={`p-2 rounded-lg ${view === 'calendar' ? 'bg-blue-600 text-white' : 'text-silver-lake'}`}><span className="w-6 h-6 flex items-center justify-center">📅</span></button>
                <button onClick={() => setView('settings')} className={`p-2 rounded-lg ${view === 'settings' ? 'bg-blue-600 text-white' : 'text-silver-lake'}`}><span className="w-6 h-6 flex items-center justify-center">⚙️</span></button>
              </div>
            </div>

            {view === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3">
                  <StatCard title="Games" value={seasonStats.gamesPlayed} icon="🏒" />
                  <StatCard title="Points" value={seasonStats.totalPoints} icon="🎩" />
                  <StatCard title="Goals" value={seasonStats.totalGoals} icon="🥅" />
                  <StatCard title="Assists" value={seasonStats.totalAssists} icon="🤝" />
                  <StatCard title="+/-" value={seasonStats.totalPlusMinus > 0 ? `+${seasonStats.totalPlusMinus}` : seasonStats.totalPlusMinus} icon="⚖️" />
                  <StatCard title="Shot %" value={`${seasonStats.shootingPercentage}%`} icon="🎯" />
                </div>
                <GameLog games={games} onDeleteGame={setConfirmDeleteId} onEditGame={handleOpenEditModal} />
              </div>
            )}

            {view === 'calendar' && <CalendarView games={games} />}
            {view === 'settings' && <SettingsView 
              filter={summaryFilter} 
              onFilterChange={setSummaryFilter} 
              availableYears={availableYears} 
              players={players} 
              currentPlayerId={currentPlayerId} 
              onSelectPlayer={handleSelectPlayer} 
              onCreatePlayer={handleCreatePlayer}
              onSwitchProfileScreen={() => { setView('dashboard'); handleSelectPlayer(null); }}
              onExportData={handleExportData}
              onImportData={handleImportData}
            />}
          </>
        )}
      </main>

      {!isModalOpen && (
        <button
          onClick={handleOpenAddModal}
          className="fixed bottom-10 right-6 z-20 bg-blue-600 text-white p-5 rounded-2xl shadow-2xl active:scale-90 transition-transform safe-mb"
        >
          <PlusIcon className="w-8 h-8" />
        </button>
      )}
      
      <ConfirmModal 
        isOpen={!!confirmDeleteId} 
        title="Delete Game?" 
        message="This action cannot be undone." 
        onConfirm={deleteGame} 
        onCancel={() => setConfirmDeleteId(null)} 
      />
    </div>
  );
};

export default App;
