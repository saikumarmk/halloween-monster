import React, { useState } from 'react';
import Setup from './pages/Setup';
import Game from './pages/Game';
import Scoreboard from './pages/Scoreboard';

function App() {
  const [gameState, setGameState] = useState(null);
  const [currentView, setCurrentView] = useState('setup'); // 'setup', 'game', 'scoreboard'

  const handleGameStart = (state) => {
    setGameState(state);
    setCurrentView('game');
  };

  const handleGameEnd = () => {
    setCurrentView('scoreboard');
  };

  const handleReset = async () => {
    setGameState(null);
    setCurrentView('setup');
    
    // Reset game manager
    const { gameManager } = await import('./lib/GameManager.js');
    gameManager.resetGame();
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎃 Halloween Monster 👻</h1>
        <p>Team-based Monster Battling Tracker</p>
      </header>

      {currentView === 'setup' && (
        <Setup onGameStart={handleGameStart} />
      )}

      {currentView === 'game' && (
        <Game
          initialGameState={gameState}
          onGameEnd={handleGameEnd}
          onReset={handleReset}
        />
      )}

      {currentView === 'scoreboard' && (
        <Scoreboard
          gameState={gameState}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

export default App;



