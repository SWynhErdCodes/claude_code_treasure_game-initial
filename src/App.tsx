import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import keyIcon from './assets/key.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

interface User {
  username: string;
  token: string;
}

interface ScoreRecord {
  score: number;
  played_at: string;
}

export default function App() {
  const [authMode, setAuthMode] = useState<'auth' | 'game'>('auth');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [scoreHistory, setScoreHistory] = useState<ScoreRecord[]>([]);

  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    setBoxes(
      Array.from({ length: 3 }, (_, index) => ({
        id: index,
        isOpen: false,
        hasTreasure: index === treasureBoxIndex,
      }))
    );
    setScore(0);
    setGameEnded(false);
  };

  useEffect(() => {
    if (authMode === 'game') initializeGame();
  }, [authMode]);

  const fetchScoreHistory = async (token: string) => {
    const res = await fetch('/api/scores', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setScoreHistory(await res.json());
  };

  const handleAuth = async (endpoint: 'signup' | 'signin') => {
    setAuthError('');
    const { username, password } = authForm;
    if (!username || !password) {
      setAuthError('Please enter a username and password.');
      return;
    }
    const res = await fetch(`/api/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Something went wrong.');
      return;
    }
    setCurrentUser({ username: data.username, token: data.token });
    await fetchScoreHistory(data.token);
    setAuthMode('game');
  };

  const handleGuestPlay = () => {
    setCurrentUser(null);
    setScoreHistory([]);
    setAuthMode('game');
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setScoreHistory([]);
    setAuthForm({ username: '', password: '' });
    setAuthError('');
    setAuthMode('auth');
  };

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    const targetBox = boxes.find(box => box.id === boxId);
    if (targetBox && !targetBox.isOpen) {
      new Audio(targetBox.hasTreasure ? chestOpenSound : evilLaughSound).play();
    }

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          const newScore = box.hasTreasure ? score + 150 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);

        if (currentUser) {
          const finalScore = updatedBoxes.reduce((acc, box) => {
            if (!box.isOpen) return acc;
            return acc + (box.hasTreasure ? 150 : -50);
          }, 0);
          fetch('/api/scores', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${currentUser.token}`,
            },
            body: JSON.stringify({ score: finalScore }),
          }).then(() => fetchScoreHistory(currentUser.token));
        }
      }

      return updatedBoxes;
    });
  };

  // ── Auth screen ──────────────────────────────────────────────
  if (authMode === 'auth') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
          <p className="text-amber-700 text-sm">💰 Treasure: +$150 | 💀 Skeleton: -$50</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400 p-6"
        >
          <div className="flex flex-col gap-3">
            <Input
              placeholder="Username"
              value={authForm.username}
              onChange={e => setAuthForm(f => ({ ...f, username: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleAuth('signin')}
              className="border-amber-400 focus-visible:ring-amber-500"
            />
            <Input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={e => setAuthForm(f => ({ ...f, password: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleAuth('signin')}
              className="border-amber-400 focus-visible:ring-amber-500"
            />
            {authError && (
              <p className="text-red-600 text-sm text-center">{authError}</p>
            )}
            <div className="flex gap-2 mt-1">
              <Button
                onClick={() => handleAuth('signup')}
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Sign Up
              </Button>
              <Button
                onClick={() => handleAuth('signin')}
                className="flex-1 bg-amber-800 hover:bg-amber-900 text-white"
              >
                Sign In
              </Button>
            </div>
            <div className="relative my-1 flex items-center">
              <div className="flex-1 border-t border-amber-400" />
              <span className="mx-3 text-amber-600 text-xs">or</span>
              <div className="flex-1 border-t border-amber-400" />
            </div>
            <Button
              variant="outline"
              onClick={handleGuestPlay}
              className="border-amber-400 text-amber-800 hover:bg-amber-100"
            >
              Play as Guest
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Game screen ──────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
        {currentUser ? (
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="text-amber-800 font-medium">Hello, {currentUser.username}!</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="border-amber-400 text-amber-700 hover:bg-amber-100 h-7 text-xs"
            >
              Sign Out
            </Button>
          </div>
        ) : (
          <p className="text-amber-700 text-sm mb-2">Playing as Guest</p>
        )}
        <p className="text-amber-800 mb-4">
          Click on the treasure chests to discover what's inside!
        </p>
        <p className="text-amber-700 text-sm">
          💰 Treasure: +$150 | 💀 Skeleton: -$50
        </p>
      </div>

      <div className="mb-8 flex items-center gap-4">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
          <span className="text-amber-900">Current Score: </span>
          <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>${score}</span>
        </div>
        {gameEnded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className={`text-2xl font-bold px-6 py-4 rounded-lg shadow-lg border-2 ${
              score > 0
                ? 'bg-green-100 text-green-700 border-green-400'
                : score === 0
                ? 'bg-yellow-100 text-yellow-700 border-yellow-400'
                : 'bg-red-100 text-red-700 border-red-400'
            }`}
          >
            {score > 0 ? 'Win' : score === 0 ? 'Tie' : 'Lose'}
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {boxes.map(box => (
          <motion.div
            key={box.id}
            className="flex flex-col items-center"
            style={{ cursor: box.isOpen ? 'default' : `url(${keyIcon}) 16 16, pointer` }}
            whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
            whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
            onClick={() => openBox(box.id)}
          >
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{ rotateY: box.isOpen ? 180 : 0, scale: box.isOpen ? 1.1 : 1 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              className="relative"
            >
              <img
                src={box.isOpen ? (box.hasTreasure ? treasureChest : skeletonChest) : closedChest}
                alt={box.isOpen ? (box.hasTreasure ? 'Treasure!' : 'Skeleton!') : 'Treasure Chest'}
                className="w-48 h-48 object-contain drop-shadow-lg"
              />
              {box.isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                >
                  {box.hasTreasure ? (
                    <div className="text-2xl animate-bounce">✨💰✨</div>
                  ) : (
                    <div className="text-2xl animate-pulse">💀👻💀</div>
                  )}
                </motion.div>
              )}
            </motion.div>

            <div className="mt-4 text-center">
              {box.isOpen ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={`text-lg p-2 rounded-lg ${
                    box.hasTreasure
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {box.hasTreasure ? '+$150' : '-$50'}
                </motion.div>
              ) : (
                <div className="text-amber-700 p-2">Click to open!</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {gameEnded && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
            <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
            <p className="text-lg text-amber-800">
              Final Score:{' '}
              <span className={score >= 0 ? 'text-green-600' : 'text-red-600'}>${score}</span>
            </p>
            <p className="text-sm text-amber-600 mt-2">
              {boxes.some(box => box.isOpen && box.hasTreasure)
                ? 'Treasure found! Well done, treasure hunter! 🎉'
                : 'No treasure found this time! Better luck next time! 💀'}
            </p>
          </div>

          {currentUser && scoreHistory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mb-4 p-4 bg-white/70 backdrop-blur-sm rounded-xl shadow border border-amber-300 max-w-xs mx-auto"
            >
              <h3 className="text-amber-900 font-semibold mb-2">Your Score History</h3>
              <ul className="text-sm space-y-1">
                {scoreHistory.map((s, i) => (
                  <li key={i} className="flex justify-between text-amber-800">
                    <span className={s.score >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ${s.score}
                    </span>
                    <span className="text-amber-500 text-xs">
                      {new Date(s.played_at).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          <Button
            onClick={initializeGame}
            className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
          >
            Play Again
          </Button>
        </motion.div>
      )}
    </div>
  );
}
