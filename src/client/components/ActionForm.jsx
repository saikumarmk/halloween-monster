import React, { useState, useMemo, useCallback } from 'react';

const CARD_TYPES = {
  Dagger: 'Dagger',
  DualSwords: 'DualSwords',
  Poison: 'Poison',
  Ice: 'Ice',
  Grenade: 'Grenade',
  TimeBomb: 'TimeBomb',
};

function ActionForm({ players, teams, onSubmit, loading }) {
  const [step, setStep] = useState('priorities'); // 'priorities' or 'actions'
  const [priorities, setPriorities] = useState(() => {
    const initial = {};
    players.forEach(p => initial[p.id] = 0);
    return initial;
  });
  const [actions, setActions] = useState(() => {
    const initial = {};
    players.forEach(p => {
      initial[p.id] = {
        daggerSlot: 1,
        specialCard: null,
        specialSlot: 1,
        specialSecondSlot: null,
        useChangeOrder: false,
        newPosition: 1,
      };
    });
    return initial;
  });
  const [error, setError] = useState('');

  const handlePriorityChange = useCallback((playerId, value) => {
    setPriorities(prev => ({
      ...prev,
      [playerId]: parseInt(value) || 0,
    }));
  }, []);

  const handlePrioritySubmit = useCallback(() => {
    setError('');
    setStep('actions');
  }, []);

  const handleActionChange = useCallback((playerId, field, value) => {
    setActions(prev => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        [field]: value,
      },
    }));
  }, []);

  const handleSubmit = useCallback(() => {
    setError('');

    // Build action list for backend
    const actionList = [];
    
    players.forEach(player => {
      const playerAction = actions[player.id];
      
      // Always submit dagger
      actionList.push({
        playerId: player.id,
        cardType: 'Dagger',
        targetSlot: playerAction.daggerSlot,
      });
      
      // Submit special card if selected
      if (playerAction.specialCard) {
        const specialAction = {
          playerId: player.id,
          cardType: playerAction.specialCard,
          targetSlot: playerAction.specialSlot,
        };
        
        // Add secondary slot for dual swords
        if (playerAction.specialCard === 'DualSwords' && playerAction.specialSecondSlot) {
          specialAction.secondaryTargetSlot = playerAction.specialSecondSlot;
        }
        
        actionList.push(specialAction);
      }
      
      // Submit change order if used
      if (playerAction.useChangeOrder) {
        actionList.push({
          playerId: player.id,
          cardType: 'ChangeOrder',
          newPosition: playerAction.newPosition,
        });
      }
    });

    onSubmit(actionList, priorities, []);
  }, [actions, priorities, players, onSubmit]);

  const handleBack = useCallback(() => {
    setStep('priorities');
  }, []);

  // Memoize team grouping
  const teamGroups = useMemo(() => {
    const groups = [];
    teams.forEach(team => {
      groups.push({
        ...team,
        players: players.filter(p => p.teamId === team.id),
      });
    });
    return groups;
  }, [teams, players]);

  if (step === 'priorities') {
    return (
      <div className="action-form">
        <h3>Step 1: Allocate Turn Priorities</h3>
        <p style={{ marginBottom: '20px', color: '#ccc' }}>
          Each team decides how to split their priority points among members.
          Higher priority = earlier turn order.
        </p>

        {error && <div className="error">{error}</div>}

        {teamGroups.map(team => {
          const teamTotal = team.players.reduce((sum, p) => sum + (priorities[p.id] || 0), 0);
          
          return (
            <div key={team.id} style={{ 
              marginBottom: '30px', 
              padding: '15px', 
              background: 'rgba(255, 255, 255, 0.03)', 
              borderRadius: '8px' 
            }}>
              <h4 style={{ color: '#4ecdc4', marginBottom: '15px' }}>
                Team {team.name} (Total: {teamTotal})
              </h4>
              
              <div className="priority-input">
                {team.players.map(player => (
                  <div key={player.id} className="priority-row">
                    <label>{player.name}</label>
                    <input
                      type="number"
                      min="0"
                      value={priorities[player.id] || 0}
                      onChange={(e) => handlePriorityChange(player.id, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <button 
          className="btn btn-primary" 
          onClick={handlePrioritySubmit}
          style={{ width: '100%' }}
        >
          Next: Choose Actions
        </button>
      </div>
    );
  }

  return (
    <div className="action-form">
      <h3>Step 2: Choose Actions</h3>
      <p style={{ marginBottom: '20px', color: '#ccc' }}>
        Each player: (1) Dagger attack (mandatory), (2) Special card (optional), (3) Change order (optional)
      </p>

      {error && <div className="error">{error}</div>}

      <div className="player-actions">
        {players.map(player => {
          const action = actions[player.id];

          return (
            <div key={player.id} style={{
              padding: '15px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '8px',
              marginBottom: '15px'
            }}>
              <h4 style={{ color: '#4ecdc4', marginBottom: '10px' }}>{player.name}</h4>
              
              {/* Mandatory Dagger */}
              <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#ff8c42' }}>
                  🗡️ Dagger (Mandatory)
                </label>
                <select
                  value={action.daggerSlot}
                  onChange={(e) => handleActionChange(player.id, 'daggerSlot', parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '6px',
                    color: '#fff',
                  }}
                >
                  <option value={1}>Slot 1</option>
                  <option value={2}>Slot 2</option>
                  <option value={3}>Slot 3</option>
                </select>
              </div>

              {/* Optional Special Card */}
              {player.hand && player.hand.length > 0 && (
                <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#4ecdc4' }}>
                    Special Card (Optional)
                  </label>
                  <select
                    value={action.specialCard || ''}
                    onChange={(e) => handleActionChange(player.id, 'specialCard', e.target.value || null)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '6px',
                      color: '#fff',
                      marginBottom: '8px',
                    }}
                  >
                    <option value="">None</option>
                    {player.hand.map((card, idx) => (
                      <option key={idx} value={card}>{card}</option>
                    ))}
                  </select>

                  {action.specialCard && (
                    <>
                      <select
                        value={action.specialSlot}
                        onChange={(e) => handleActionChange(player.id, 'specialSlot', parseInt(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '8px',
                          background: 'rgba(255, 255, 255, 0.1)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          borderRadius: '6px',
                          color: '#fff',
                          marginBottom: '8px',
                        }}
                      >
                        <option value={1}>Target Slot 1</option>
                        <option value={2}>Target Slot 2</option>
                        <option value={3}>Target Slot 3</option>
                      </select>

                      {action.specialCard === 'DualSwords' && (
                        <select
                          value={action.specialSecondSlot || ''}
                          onChange={(e) => handleActionChange(player.id, 'specialSecondSlot', e.target.value ? parseInt(e.target.value) : null)}
                          style={{
                            width: '100%',
                            padding: '8px',
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '6px',
                            color: '#fff',
                          }}
                        >
                          <option value="">Second Slot (optional - for 2+2 mode)</option>
                          <option value={1}>Slot 1</option>
                          <option value={2}>Slot 2</option>
                          <option value={3}>Slot 3</option>
                        </select>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Optional Change Order */}
              {player.changeOrderCards > 0 && (
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={action.useChangeOrder}
                      onChange={(e) => handleActionChange(player.id, 'useChangeOrder', e.target.checked)}
                      style={{ marginRight: '8px' }}
                    />
                    <span style={{ fontSize: '0.9rem', color: '#ff8c42' }}>
                      🔄 Use Change Order Card ({player.changeOrderCards} available)
                    </span>
                  </label>

                  {action.useChangeOrder && (
                    <input
                      type="number"
                      min="1"
                      max={players.length}
                      value={action.newPosition}
                      onChange={(e) => handleActionChange(player.id, 'newPosition', parseInt(e.target.value))}
                      placeholder="New position (1 = first)"
                      style={{
                        width: '100%',
                        padding: '8px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '6px',
                        color: '#fff',
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="button-group">
        <button className="btn btn-secondary" onClick={handleBack}>
          Back to Priorities
        </button>
        <button 
          className="btn btn-primary" 
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Submit Round'}
        </button>
      </div>
    </div>
  );
}

export default ActionForm;
