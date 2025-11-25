import React, { useState, useEffect } from 'react';
import { gameManager } from '../lib/GameManager.js';

function Scoreboard({ gameState, onReset }) {
  const [scoreboard, setScoreboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScoreboard();
  }, []);

  const fetchScoreboard = () => {
    try {
      const data = gameManager.getScoreboard();
      setScoreboard(data);
    } catch (err) {
      console.error('Error fetching scoreboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading scoreboard...</div>;
  }

  if (!scoreboard) {
    return <div className="error">Failed to load scoreboard</div>;
  }

  const winner = scoreboard.teamScores[0];

  return (
    <div>
      <div className="scoreboard">
        <h2>🏆 Final Results 🏆</h2>

        {winner && (
          <div style={{ 
            textAlign: 'center', 
            padding: '20px', 
            background: 'rgba(255, 215, 0, 0.2)', 
            borderRadius: '12px',
            marginBottom: '30px',
            border: '2px solid #ffd700'
          }}>
            <h3 style={{ color: '#ffd700', fontSize: '2rem', marginBottom: '10px' }}>
              🎉 {winner.teamName} Wins! 🎉
            </h3>
            <p style={{ fontSize: '1.2rem', color: '#fff' }}>
              Average VP: <strong style={{ color: '#ff8c42' }}>{winner.avgVP.toFixed(2)}</strong>
            </p>
          </div>
        )}

        <h3 style={{ color: '#4ecdc4', marginBottom: '20px' }}>Team Standings</h3>
        <div className="team-results">
          {scoreboard.teamScores.map((team, index) => (
            <div key={team.teamId} className={`team-card ${index === 0 ? 'winner' : ''}`}>
              <h3>
                {index + 1}. {team.teamName}
                {index === 0 && ' 👑'}
              </h3>
              
              <div className="team-stats">
                <div className="stat">
                  <div className="stat-label">Total VP</div>
                  <div className="stat-value">{team.totalVP}</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Average VP</div>
                  <div className="stat-value">{team.avgVP.toFixed(2)}</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Players</div>
                  <div className="stat-value">{team.players.length}</div>
                </div>
              </div>

              <ul className="team-players">
                {team.players
                  .sort((a, b) => b.vp - a.vp)
                  .map(player => (
                    <li key={player.id} className="team-player-item">
                      <span>{player.name}</span>
                      <span style={{ color: '#ff8c42', fontWeight: '600' }}>
                        {player.vp} VP
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <h3 style={{ color: '#4ecdc4', marginTop: '30px', marginBottom: '20px' }}>
          Player Rankings
        </h3>
        <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '8px' }}>
          {scoreboard.playerRankings.map((player, index) => (
            <div key={player.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              marginBottom: '8px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '6px',
              borderLeft: index < 3 ? '4px solid #ffd700' : '4px solid transparent'
            }}>
              <span>
                <strong style={{ color: index < 3 ? '#ffd700' : '#fff' }}>
                  #{index + 1}
                </strong>
                {' '}{player.name}
              </span>
              <span style={{ color: '#ff8c42', fontWeight: '600' }}>
                {player.vp} VP
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="button-group">
        <button className="btn btn-primary" onClick={onReset}>
          New Game
        </button>
      </div>
    </div>
  );
}

export default Scoreboard;



