/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import ScoreBoard from './components/ScoreBoard';

export default function App() {
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameId, setGameId] = useState(0);

  const handleRestart = () => {
    setGameOver(false);
    setScore(0);
    setGameId(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#E5E5E5] text-white font-sans flex flex-col md:flex-row">
      {/* Sidebar for Music Player & Score */}
      <div className="w-full md:w-80 p-6 flex flex-col gap-8 bg-[#1A1A1A] z-10 shadow-2xl">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
            SNAKE 3D
          </h1>
          <p className="text-neutral-400 text-sm">Use A/D or Left/Right to steer.</p>
        </div>
        
        <ScoreBoard score={score} gameOver={gameOver} />
        
        <div className="mt-auto">
          <MusicPlayer />
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-[#111111]">
        <div className="absolute inset-0 z-0">
          <Canvas camera={{ position: [0, 10, 20], fov: 60 }}>
            <SnakeGame 
              key={gameId}
              onScoreUpdate={(newScore) => setScore(newScore)} 
              onGameOver={() => setGameOver(true)} 
            />
          </Canvas>
        </div>
        
        {gameOver && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
            <h2 className="text-5xl font-bold text-white mb-4 tracking-tight">GAME OVER</h2>
            <p className="text-xl text-neutral-400 mb-8">Final Score: {score}</p>
            <button 
              className="px-8 py-3 bg-[#E5FF00] text-black font-semibold rounded hover:bg-[#d4ec00] transition-colors duration-200"
              onClick={handleRestart}
            >
              Play again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
