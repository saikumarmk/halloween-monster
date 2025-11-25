import React from 'react';

function getCardEmoji(cardType) {
  const emojis = {
    Dagger: '🗡️',
    DualSwords: '⚔️',
    Poison: '🧪',
    Ice: '❄️',
    Grenade: '💥',
    TimeBomb: '💣',
    ChangeOrder: '🔄',
  };
  return emojis[cardType] || '🃏';
}

const PlayerPanel = React.memo(function PlayerPanel({ players, teams }) {
  // Group players by team
  const teamMap = new Map();
  teams.forEach(team => {
    teamMap.set(team.id, {
      ...team,
      players: players.filter(p => p.teamId === team.id),
    });
  });

  return (
    <div className="players-panel">
      <h3>Players</h3>
      {Array.from(teamMap.values()).map(team => (
        <div key={team.id} style={{ marginBottom: '20px' }}>
          <h4 style={{ color: '#4ecdc4', marginBottom: '10px' }}>
            Team {team.name}
          </h4>
          {team.players.map(player => (
            <div key={player.id} className="player-card">
              <h4>{player.name}</h4>
              <div className="vp">{player.vp} VP</div>
              
              {player.hand && player.hand.length > 0 && (
                <div className="hand">
                  {player.hand.map((card, index) => (
                    <span key={index} className="card-badge">
                      {getCardEmoji(card)} {card}
                    </span>
                  ))}
                </div>
              )}
              
              {player.changeOrderCards > 0 && (
                <div style={{ marginTop: '6px', fontSize: '0.9rem', color: '#ff8c42' }}>
                  🔄 Change Order x{player.changeOrderCards}
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
});

export default PlayerPanel;

