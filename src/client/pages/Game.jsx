import React, { useState } from 'react';
import { gameManager } from '../lib/GameManager.js';
import MonsterSlot from '../components/MonsterSlot';
import PlayerPanel from '../components/PlayerPanel';
import ActionForm from '../components/ActionForm';
import LogPanel from '../components/LogPanel';

function Game({ initialGameState, onGameEnd, onReset }) {
  const [gameState, setGameState] = useState(initialGameState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [allRoundResults, setAllRoundResults] = useState([]); // Store all rounds

  const handleRoundSubmit = (actions, priorities, tieBreakOrder) => {
    setLoading(true);
    setError('');

    const submitStart = performance.now();
    console.log('🎯 Processing round...');

    try {
      const processStart = performance.now();
      const data = gameManager.submitRound(actions, priorities, tieBreakOrder);
      const processTime = performance.now() - processStart;
      console.log(`  Round processing: ${processTime.toFixed(2)}ms`);

      const renderStart = performance.now();
      setGameState(data.gameState);
      setAllRoundResults(prev => [...prev, data.results]);
      const renderTime = performance.now() - renderStart;
      console.log(`  State update: ${renderTime.toFixed(2)}ms`);

      const totalTime = performance.now() - submitStart;
      console.log(`✅ Total round time: ${totalTime.toFixed(2)}ms\n`);

      if (data.gameState.isGameOver) {
        setTimeout(() => onGameEnd(), 2000);
      }
    } catch (err) {
      const totalTime = performance.now() - submitStart;
      console.error(`❌ Round failed after ${totalTime.toFixed(2)}ms:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && <div className="error">{error}</div>}

      {/* Round Header */}
      <div style={{ 
        padding: '15px 20px',
        background: 'linear-gradient(135deg, rgba(255, 107, 107, 0.1) 0%, rgba(255, 140, 66, 0.1) 100%)',
        borderRadius: '12px',
        border: '2px solid rgba(255, 107, 107, 0.3)',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <span style={{ fontSize: '0.9rem', color: '#aaa' }}>Round </span>
          <span style={{ fontSize: '2rem', fontWeight: '700', color: '#ff6b6b' }}>
            {gameState.roundNumber}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.85rem', color: '#999' }}>Monsters Remaining</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#ff8c42' }}>
            {gameState.monsterQueueCount + gameState.activeMonsters.filter(m => m).length}
          </div>
        </div>
        {gameState.isGameOver && (
          <div style={{ 
            padding: '10px 20px', 
            background: 'rgba(255, 215, 0, 0.2)', 
            borderRadius: '8px', 
            border: '2px solid #ffd700'
          }}>
            <strong style={{ color: '#ffd700', fontSize: '1.1rem' }}>🎉 Complete!</strong>
          </div>
        )}
      </div>

      {/* Main Layout: Monsters + Players */}
      <div className="game-layout">
        {/* Left: Monsters Column (bigger) */}
        <div className="monsters-column">
          {/* Active Monsters */}
          <h3 style={{ color: '#ff6b6b', marginBottom: '15px', fontSize: '1.3rem' }}>
            ⚔️ Active Monsters
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
            {gameState.activeMonsters.map((monster, index) => (
              <MonsterSlot
                key={index}
                slot={index + 1}
                monster={monster}
                isVertical={true}
              />
            ))}
          </div>

          {/* Upcoming Monsters - Debug */}
          <div>
            <h3 style={{ color: '#4ecdc4', marginBottom: '15px', fontSize: '1.3rem' }}>
              📋 Upcoming {gameState.monsterQueue ? `(${gameState.monsterQueue.length} in queue)` : '(No queue data)'}
            </h3>
            {!gameState.monsterQueue && (
              <div style={{padding: '10px', background: 'rgba(255,0,0,0.1)', borderRadius: '8px', color: '#ff6b6b'}}>
                ⚠️ Monster queue data not available. Server may need restart.
              </div>
            )}
          {gameState.monsterQueue && gameState.monsterQueue.length > 0 && (
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {gameState.monsterQueue.map((monster, index) => (
                  <div key={monster.id} style={{
                    padding: '12px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#ccc' }}>
                        #{index + 1}: {monster.name}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#999', marginTop: '4px' }}>
                        {monster.maxHp} HP
                        {monster.dropPool && monster.dropPool.length > 0 && (
                          <span style={{ marginLeft: '10px' }}>
                            💎 {monster.dropPool.join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ 
                      padding: '4px 8px',
                      background: 'rgba(255, 140, 66, 0.1)',
                      borderRadius: '4px',
                      fontSize: '0.9rem',
                      color: '#ff8c42',
                      fontWeight: '600'
                    }}>
                      {monster.maxHp} VP
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Right: Players Column (smaller) */}
        <div className="players-column">
          <PlayerPanel players={gameState.players} teams={gameState.teams} />
        </div>
      </div>

      {/* Action Form */}
      {!gameState.isGameOver && (
        <ActionForm
          players={gameState.players}
          teams={gameState.teams}
          onSubmit={handleRoundSubmit}
          loading={loading}
        />
      )}

      {/* All Round Results (newest first) */}
      {allRoundResults.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          {allRoundResults.slice().reverse().map((results, idx) => (
            <LogPanel 
              key={results.roundNumber} 
              results={results} 
              gameState={gameState}
              isLatest={idx === 0}
            />
          ))}
        </div>
      )}

      {/* Controls */}
      <div className="button-group" style={{ marginTop: '30px' }}>
        <button className="btn btn-danger" onClick={onReset}>
          Reset Game
        </button>
      </div>
    </div>
  );
}

export default Game;

