import React, { useState } from 'react';
import { gameManager } from '../lib/GameManager.js';

function Setup({ onGameStart }) {
  const [players, setPlayers] = useState([]);
  const [playerName, setPlayerName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [monsterCount, setMonsterCount] = useState(13);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Advanced options
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [rngSeed, setRngSeed] = useState('');
  const [minVP, setMinVP] = useState(6);
  const [maxVP, setMaxVP] = useState(16);

  const handleAddPlayer = (e) => {
    e.preventDefault();
    
    if (!playerName.trim() || !teamName.trim()) {
      setError('Please enter both player name and team name');
      return;
    }

    setPlayers([...players, { name: playerName.trim(), teamName: teamName.trim() }]);
    setPlayerName('');
    setError('');
  };

  const handleRemovePlayer = (index) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  const handleStartGame = () => {
    if (players.length < 2) {
      setError('Need at least 2 players to start');
      return;
    }

    if (minVP > maxVP) {
      setError('Min VP cannot be greater than Max VP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const config = {
        monsterCount: parseInt(monsterCount),
        rngSeed: rngSeed.trim() || null,
        minVP: parseInt(minVP),
        maxVP: parseInt(maxVP),
      };
      const gameState = gameManager.initializeGame(players, config);
      onGameStart(gameState);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get unique team names
  const teams = [...new Set(players.map(p => p.teamName))];

  return (
    <div className="setup-form">
      <h2 style={{ color: '#ff8c42', marginBottom: '20px' }}>Game Setup</h2>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleAddPlayer}>
        <div className="form-group">
          <label>Player Name</label>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter player name"
          />
        </div>

        <div className="form-group">
          <label>Team Name</label>
          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Enter team name"
            list="team-suggestions"
          />
          <datalist id="team-suggestions">
            {teams.map(team => (
              <option key={team} value={team} />
            ))}
          </datalist>
        </div>

        <button type="submit" className="btn btn-secondary">
          Add Player
        </button>
      </form>

      {players.length > 0 && (
        <>
          <h3 style={{ color: '#4ecdc4', marginTop: '30px', marginBottom: '15px' }}>
            Players ({players.length})
          </h3>
          <ul className="player-list">
            {players.map((player, index) => (
              <li key={index} className="player-item">
                <span>
                  <strong>{player.name}</strong> - Team {player.teamName}
                </span>
                <button
                  className="btn btn-danger btn-small"
                  onClick={() => handleRemovePlayer(index)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(78, 205, 196, 0.1)', borderRadius: '8px' }}>
            <strong>Teams:</strong> {teams.join(', ')}
          </div>
        </>
      )}

      <div className="form-group" style={{ marginTop: '30px' }}>
        <label>Number of Monsters</label>
        <input
          type="number"
          min="3"
          max="20"
          value={monsterCount}
          onChange={(e) => setMonsterCount(e.target.value)}
        />
      </div>

      {/* Advanced Options Toggle */}
      <div style={{ marginTop: '20px' }}>
        <button
          className="btn btn-secondary"
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{ width: '100%' }}
        >
          {showAdvanced ? '▼ Hide Advanced Options' : '▶ Show Advanced Options'}
        </button>
      </div>

      {/* Advanced Options Section */}
      {showAdvanced && (
        <div style={{
          marginTop: '20px',
          padding: '20px',
          background: 'rgba(78, 205, 196, 0.05)',
          borderRadius: '8px',
          border: '1px solid rgba(78, 205, 196, 0.2)'
        }}>
          <h3 style={{ color: '#4ecdc4', marginBottom: '15px', fontSize: '1.1rem' }}>
            ⚙️ Advanced Options
          </h3>

          <div className="form-group">
            <label>
              RNG Seed (optional)
              <span style={{ fontSize: '0.85rem', color: '#999', marginLeft: '8px' }}>
                Leave empty for random
              </span>
            </label>
            <input
              type="text"
              value={rngSeed}
              onChange={(e) => setRngSeed(e.target.value)}
              placeholder="e.g., halloween2024"
            />
            <small style={{ display: 'block', marginTop: '5px', color: '#aaa' }}>
              Use the same seed to get the same monster sequence
            </small>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
            <div className="form-group">
              <label>Min VP (HP)</label>
              <input
                type="number"
                min="1"
                max="20"
                value={minVP}
                onChange={(e) => setMinVP(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Max VP (HP)</label>
              <input
                type="number"
                min="1"
                max="20"
                value={maxVP}
                onChange={(e) => setMaxVP(e.target.value)}
              />
            </div>
          </div>

          <small style={{ display: 'block', marginTop: '10px', color: '#aaa' }}>
            Default range: 6-16 VP. Only monsters within this range will appear.
          </small>
        </div>
      )}

      <button
        className="btn btn-primary"
        onClick={handleStartGame}
        disabled={loading || players.length < 2}
        style={{ width: '100%', marginTop: '20px' }}
      >
        {loading ? 'Starting...' : 'Start Game'}
      </button>
    </div>
  );
}

export default Setup;



