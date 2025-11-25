import React from 'react';

function LogPanel({ results, gameState, isLatest }) {
  if (!results) return null;

  const allEvents = [];

  // Add start of round events
  if (results.startOfRoundEvents && results.startOfRoundEvents.length > 0) {
    allEvents.push({ section: 'Start of Round', events: results.startOfRoundEvents });
  }

  // Add turn order
  if (results.turnOrder && results.turnOrder.length > 0) {
    allEvents.push({ section: 'Turn Order', order: results.turnOrder });
  }

  // Add action results
  if (results.actionResults && results.actionResults.length > 0) {
    allEvents.push({ section: 'Actions', actions: results.actionResults });
  }

  return (
    <div className="log-panel" style={{ 
      marginBottom: '20px',
      opacity: isLatest ? 1 : 0.7,
      border: isLatest ? '2px solid rgba(255, 107, 107, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)'
    }}>
      <div style={{ 
        padding: '15px 0',
        marginBottom: '15px',
        borderBottom: '2px solid rgba(255, 107, 107, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, color: '#ff6b6b' }}>
          📜 Round {results.roundNumber} Results
        </h3>
        {isLatest && (
          <span style={{
            padding: '4px 12px',
            background: 'rgba(255, 107, 107, 0.2)',
            borderRadius: '6px',
            fontSize: '0.85rem',
            color: '#ff6b6b',
            fontWeight: '600'
          }}>
            Latest
          </span>
        )}
      </div>

      {allEvents.map((section, idx) => (
        <div key={idx} style={{ marginBottom: '25px' }}>
          <h4 style={{ 
            color: '#ff8c42', 
            marginBottom: '12px',
            fontSize: '1.1rem',
            fontWeight: '600'
          }}>
            {section.section}
          </h4>

          {section.order && (
            <div className="turn-order-list" style={{ marginBottom: '10px' }}>
              {section.order.map((playerId, orderIdx) => {
                const player = gameState.players.find(p => p.id === playerId);
                return (
                  <span key={playerId} className="turn-order-item">
                    #{orderIdx + 1}: {player ? player.name : 'Unknown'}
                  </span>
                );
              })}
            </div>
          )}

          {section.events && section.events.map((event, eventIdx) => (
            <div key={eventIdx} className="log-entry">
              {formatEvent(event)}
            </div>
          ))}

          {section.actions && section.actions.map((action, actionIdx) => (
            <div key={actionIdx} style={{ marginBottom: '12px' }}>
              <div className="log-entry" style={{ 
                borderLeftColor: '#4ecdc4', 
                fontWeight: '600',
                background: 'rgba(78, 205, 196, 0.05)'
              }}>
                {action.playerName} used {action.cardType}
              </div>
              {action.events.map((event, eventIdx) => (
                <div key={eventIdx} className="log-entry" style={{ 
                  marginLeft: '20px',
                  borderLeftColor: '#666'
                }}>
                  {formatEvent(event)}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}

      {results.gameOver && (
        <div style={{
          padding: '20px',
          background: 'rgba(255, 215, 0, 0.2)',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#ffd700',
          fontWeight: '600',
          marginTop: '20px',
          border: '2px solid #ffd700',
          fontSize: '1.1rem'
        }}>
          🎉 All monsters defeated! Game Over! 🎉
        </div>
      )}
    </div>
  );
}

function formatEvent(event) {
  switch (event.type) {
    case 'poison_damage':
      return `${event.monsterName} took ${event.damage} poison damage (${event.remainingHp} HP remaining)`;
    
    case 'timebomb_explosion':
      return `💣 Time Bomb exploded on ${event.monsterName} for ${event.damage} damage!`;
    
    case 'damage':
      return `${event.monsterName} took ${event.damage} damage (${event.remainingHp} HP remaining)`;
    
    case 'poison_applied':
      return `${event.monsterName} was poisoned! (${event.initialDamage} damage + poison status)`;
    
    case 'ice_applied':
      return `${event.monsterName} was frozen! (${event.damage} damage + immune until next round)`;
    
    case 'timebomb_applied':
      return `💣 Time Bomb planted on ${event.monsterName}!`;
    
    case 'immune':
      return `❄️ ${event.monsterName} is immune to damage!`;
    
    case 'no_target':
      return event.message;
    
    case 'monster_death':
      return (
        <div style={{
          padding: '15px',
          background: 'linear-gradient(135deg, rgba(230, 57, 70, 0.15) 0%, rgba(255, 107, 107, 0.15) 100%)',
          borderRadius: '8px',
          border: '2px solid rgba(255, 107, 107, 0.4)',
          marginTop: '8px',
          marginBottom: '8px'
        }}>
          <div style={{ 
            color: '#ff6b6b', 
            fontWeight: '700',
            fontSize: '1.1rem',
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '1.5rem' }}>💀</span>
            <span>{event.monsterName} defeated!</span>
          </div>
          
          {event.vpAwarded && (
            <div style={{ 
              color: '#ffd700', 
              fontWeight: '700',
              fontSize: '1.2rem',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px',
              background: 'rgba(255, 215, 0, 0.15)',
              borderRadius: '6px'
            }}>
              <span>🏆</span>
              <span>+{event.vpAwarded} VP awarded!</span>
            </div>
          )}
          
          {event.drops && event.drops.length > 0 && (
            <div style={{ 
              color: '#4ecdc4', 
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.95rem'
            }}>
              <span>💎</span>
              <span>Dropped: {event.drops.join(', ')}</span>
            </div>
          )}
          
          {event.replacement && (
            <div style={{ 
              color: '#ff8c42', 
              marginTop: '10px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255, 140, 66, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: '600'
            }}>
              <span>➡️</span>
              <span>{event.replacement.monsterName} appeared! ({event.replacement.maxHp} HP)</span>
            </div>
          )}
        </div>
      );
    
    default:
      return JSON.stringify(event);
  }
}

export default LogPanel;


