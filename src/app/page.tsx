"use client";

import { useState, useEffect, useCallback } from "react";

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

type Difficulty = "easy" | "medium" | "hard";

interface DifficultyConfig {
  cols: number;
  rows: number;
  emojis: string[];
}

const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    cols: 4,
    rows: 4,
    emojis: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"],
  },
  medium: {
    cols: 4,
    rows: 6,
    emojis: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐸"],
  },
  hard: {
    cols: 6,
    rows: 6,
    emojis: [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼",
      "🐨", "🐯", "🦁", "🐸", "🐙", "🦋", "🌸", "🌊", "🎸", "🎨",
    ],
  },
};

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function getBestScore(difficulty: Difficulty): { moves: number; time: number } | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(`memory-game-best-${difficulty}`);
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
}

function saveBestScore(difficulty: Difficulty, moves: number, time: number): void {
  if (typeof window === "undefined") return;
  const current = getBestScore(difficulty);
  if (!current || moves < current.moves || (moves === current.moves && time < current.time)) {
    localStorage.setItem(`memory-game-best-${difficulty}`, JSON.stringify({ moves, time }));
  }
}

export default function MemoryGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [bestScore, setBestScore] = useState<{ moves: number; time: number } | null>(null);

  const config = DIFFICULTY_CONFIG[difficulty];
  const totalPairs = config.emojis.length;

  const initializeGame = useCallback(() => {
    const emojiPairs = [...config.emojis, ...config.emojis];
    const shuffledEmojis = shuffleArray(emojiPairs);
    const newCards: Card[] = shuffledEmojis.map((emoji, index) => ({
      id: index,
      emoji,
      isFlipped: false,
      isMatched: false,
    }));
    setCards(newCards);
    setFlippedCards([]);
    setMoves(0);
    setMatchCount(0);
    setTimer(0);
    setIsPlaying(false);
    setIsLocked(false);
    setShowWinModal(false);
    setBestScore(getBestScore(difficulty));
  }, [config.emojis, difficulty]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && !showWinModal) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, showWinModal]);

  useEffect(() => {
    if (matchCount === totalPairs && matchCount > 0) {
      setIsPlaying(false);
      saveBestScore(difficulty, moves, timer);
      setBestScore(getBestScore(difficulty));
      setShowWinModal(true);
    }
  }, [matchCount, totalPairs, difficulty, moves, timer]);

  const handleCardClick = (cardId: number) => {
    if (isLocked) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    if (!isPlaying) {
      setIsPlaying(true);
    }

    const newCards = cards.map((c) =>
      c.id === cardId ? { ...c, isFlipped: true } : c
    );
    setCards(newCards);

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    if (newFlippedCards.length === 2) {
      setIsLocked(true);
      const [firstId, secondId] = newFlippedCards;
      const firstCard = newCards.find((c) => c.id === firstId)!;
      const secondCard = newCards.find((c) => c.id === secondId)!;

      if (firstCard.emoji === secondCard.emoji) {
        // Match found
        setCards((prev) =>
          prev.map((c) =>
            c.id === firstId || c.id === secondId
              ? { ...c, isMatched: true }
              : c
          )
        );
        setMatchCount((prev) => prev + 1);
        setMoves((prev) => prev + 1);
        setFlippedCards([]);
        setIsLocked(false);
      } else {
        // No match
        setMoves((prev) => prev + 1);
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedCards([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
  };

  const getGridCols = () => {
    if (difficulty === "hard") return "grid-cols-6";
    return "grid-cols-4";
  };

  const getCardSize = () => {
    if (difficulty === "hard") return "w-14 h-18 sm:w-16 sm:h-20";
    return "w-16 h-20 sm:w-20 sm:h-24";
  };

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-bold text-center text-white mb-6 drop-shadow-lg">
          Memory Card Game
        </h1>

        {/* Difficulty Selector */}
        <div className="flex justify-center gap-2 mb-6">
          {(["easy", "medium", "hard"] as Difficulty[]).map((level) => (
            <button
              key={level}
              onClick={() => handleDifficultyChange(level)}
              className={`px-4 py-2 rounded-lg font-semibold capitalize transition-all ${
                difficulty === level
                  ? "bg-yellow-400 text-gray-900 shadow-lg scale-105"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        {/* Stats Bar */}
        <div className="flex flex-wrap justify-center items-center gap-4 mb-6 bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="text-white text-lg">
            <span className="font-semibold">Moves:</span> {moves}
          </div>
          <div className="text-white text-lg">
            <span className="font-semibold">Time:</span> {formatTime(timer)}
          </div>
          {bestScore && (
            <div className="text-yellow-300 text-sm">
              <span className="font-semibold">Best:</span> {bestScore.moves} moves / {formatTime(bestScore.time)}
            </div>
          )}
          <button
            onClick={initializeGame}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors"
          >
            New Game
          </button>
        </div>

        {/* Card Grid */}
        <div className={`grid ${getGridCols()} gap-2 sm:gap-3 justify-center max-w-fit mx-auto mb-8`}>
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`perspective-1000 cursor-pointer ${getCardSize()} ${
                card.isFlipped || card.isMatched ? "card-flipped" : ""
              }`}
            >
              <div className="card-inner relative w-full h-full">
                {/* Front (hidden side) */}
                <div className="card-front absolute w-full h-full rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-lg border-2 border-blue-400">
                  <span className="text-3xl text-blue-300 font-bold">?</span>
                </div>
                {/* Back (emoji side) */}
                <div className="card-back absolute w-full h-full rounded-xl bg-white flex items-center justify-center shadow-lg border-2 border-gray-200">
                  <span className="text-4xl sm:text-5xl">{card.emoji}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* How to Play */}
        <section className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-6 text-white">
          <h2 className="text-2xl font-bold mb-4">How to Play</h2>
          <ol className="list-decimal list-inside space-y-2 text-white/90">
            <li>Click on any card to flip it and reveal the emoji underneath.</li>
            <li>Click on a second card to find its matching pair.</li>
            <li>If the two cards match, they stay face-up. If not, they flip back.</li>
            <li>Remember the positions of the cards you have seen.</li>
            <li>Match all pairs to win the game!</li>
            <li>Try to complete the game in as few moves as possible.</li>
          </ol>
        </section>

        {/* About */}
        <section className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-6 text-white">
          <h2 className="text-2xl font-bold mb-4">About Memory Card Game</h2>
          <p className="text-white/90 mb-4">
            The Memory Card Game, also known as Concentration or Match Up, is a classic brain-training puzzle
            that has been enjoyed by players of all ages for generations. This digital version brings the
            timeless card-matching experience to your browser with beautiful emoji characters and smooth
            3D card flip animations.
          </p>
          <p className="text-white/90">
            Playing memory games regularly can help improve your concentration, visual memory, and cognitive
            abilities. Whether you are looking for a quick mental exercise or a fun way to pass time,
            our Memory Card Game offers three difficulty levels to challenge players of all skill levels.
          </p>
        </section>

        {/* FAQ */}
        <section className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg">What are the difficulty levels?</h3>
              <p className="text-white/90">
                Easy mode has 16 cards (8 pairs) in a 4x4 grid. Medium mode has 24 cards (12 pairs)
                in a 4x6 grid. Hard mode has 36 cards (18 pairs) in a 6x6 grid.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Is my best score saved?</h3>
              <p className="text-white/90">
                Yes! Your best score for each difficulty level is saved in your browser. The game
                tracks both your number of moves and time taken.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Can I play on mobile?</h3>
              <p className="text-white/90">
                Absolutely! The game is fully responsive and works great on smartphones, tablets,
                and desktop computers.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Is this game free?</h3>
              <p className="text-white/90">
                Yes, Memory Card Game is completely free to play with no downloads or registration required.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-white/60 mt-8 text-sm">
          <p>Memory Card Game - A free online brain training game</p>
        </footer>
      </div>

      {/* Win Modal */}
      {showWinModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">You Won!</h2>
            <div className="space-y-2 mb-6 text-gray-600">
              <p className="text-lg">
                <span className="font-semibold">Time:</span> {formatTime(timer)}
              </p>
              <p className="text-lg">
                <span className="font-semibold">Moves:</span> {moves}
              </p>
              {bestScore && (
                <p className="text-sm text-green-600">
                  <span className="font-semibold">Best Score:</span> {bestScore.moves} moves / {formatTime(bestScore.time)}
                </p>
              )}
            </div>
            <button
              onClick={initializeGame}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
