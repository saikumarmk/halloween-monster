import React from 'react';

const MonsterSlot = React.memo(function MonsterSlot({ slot, monster, isVertical }) {
  if (!monster) {
    return (
      <div className="monster-slot empty">
        <h3>Slot {slot}</h3>
        <p style={{ color: '#666', fontStyle: 'italic' }}>Empty</p>
      </div>
    );
  }

  // Debug: log monster data
  console.log('Monster data for slot', slot, ':', monster);

  const hpPercent = (monster.currentHp / monster.maxHp) * 100;

  // Parse status effects
  const statusSummary = {
    poison: 0,
    iceImmune: false,
    timeBombs: 0,
  };

  if (monster.statusEffects) {
    monster.statusEffects.forEach(effect => {
      if (effect.type === 'Poison') {
        statusSummary.poison++;
      } else if (effect.type === 'IceImmune') {
        statusSummary.iceImmune = true;
      } else if (effect.type === 'TimeBomb') {
        statusSummary.timeBombs++;
      }
    });
  }

  return (
    <div className="monster-slot" style={isVertical ? { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px' } : {}}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: isVertical ? '0' : '10px',
        flex: isVertical ? '0 0 200px' : 'auto'
      }}>
        <h3 style={{ margin: 0 }}>Slot {slot}: {monster.name}</h3>
        <span style={{ 
          fontSize: '0.9rem', 
          color: '#ff8c42', 
          fontWeight: '600',
          background: 'rgba(255, 140, 66, 0.1)',
          padding: '4px 8px',
          borderRadius: '4px'
        }}>
          {monster.maxHp} VP
        </span>
      </div>
      
      <div style={{ flex: isVertical ? '1' : 'auto' }}>
      <div className="hp-bar">
        <div className="hp-fill" style={{ width: `${hpPercent}%` }}></div>
        <div className="hp-text">{monster.currentHp} / {monster.maxHp} HP</div>
      </div>

      {/* Status Effects */}
      {(statusSummary.poison > 0 || statusSummary.iceImmune || statusSummary.timeBombs > 0) && (
        <div className="status-effects">
          {statusSummary.poison > 0 && (
            <span className="status-badge status-poison">
              🧪 Poison x{statusSummary.poison}
            </span>
          )}
          {statusSummary.iceImmune && (
            <span className="status-badge status-ice">
              ❄️ Ice Immune
            </span>
          )}
          {statusSummary.timeBombs > 0 && (
            <span className="status-badge status-bomb">
              💣 Time Bomb x{statusSummary.timeBombs}
            </span>
          )}
        </div>
      )}

      {/* Drop Pool - Always show, even if empty for debugging */}
      <div style={{ 
        marginTop: '12px', 
        paddingTop: '10px', 
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <div style={{ fontSize: '0.8rem', color: '#999', marginBottom: '6px' }}>
          💎 Drops: {!monster.dropPool && <span style={{color: 'red'}}>(No data)</span>}
        </div>
        {monster.dropPool && monster.dropPool.length > 0 ? (
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {monster.dropPool.map((card, idx) => (
              <span key={idx} style={{
                fontSize: '0.75rem',
                padding: '3px 8px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '4px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}>
                {getCardEmoji(card)} {card}
              </span>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '0.75rem', color: '#666' }}>None</div>
        )}
      </div>
      </div>
    </div>
  );
});

function getCardEmoji(cardType) {
  const emojis = {
    Poison: '🧪',
    Ice: '❄️',
    Grenade: '💥',
    TimeBomb: '💣',
    DualSwords: '⚔️',
  };
  return emojis[cardType] || '';
}

export default MonsterSlot;

