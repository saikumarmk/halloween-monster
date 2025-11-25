/**
 * API helper functions for communicating with backend
 */

const API_BASE = '/api';

/**
 * Initialize a new game
 */
export async function initGame(players, monsterCount = 13) {
  const response = await fetch(`${API_BASE}/game/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ players, monsterCount }),
  });
  return response.json();
}

/**
 * Submit round actions
 */
export async function submitRound(actions, priorities, tieBreakOrder = []) {
  const response = await fetch(`${API_BASE}/game/round`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actions, priorities, tieBreakOrder }),
  });
  return response.json();
}

/**
 * Get current game state
 */
export async function getGameState() {
  const response = await fetch(`${API_BASE}/game/state`);
  return response.json();
}

/**
 * Get scoreboard
 */
export async function getScoreboard() {
  const response = await fetch(`${API_BASE}/game/scoreboard`);
  return response.json();
}

/**
 * Get event log
 */
export async function getEventLog(round = null) {
  const url = round ? `${API_BASE}/game/log?round=${round}` : `${API_BASE}/game/log`;
  const response = await fetch(url);
  return response.json();
}

/**
 * Reset game
 */
export async function resetGame() {
  const response = await fetch(`${API_BASE}/game`, { method: 'DELETE' });
  return response.json();
}



