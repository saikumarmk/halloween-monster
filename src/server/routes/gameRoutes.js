import express from 'express';
import { shuffle } from '../../shared/utils.js';
import { DEFAULT_MONSTERS, GameConfig } from '../../shared/constants.js';
import { createPlayer } from '../models/Player.js';
import { createTeam, addPlayerToTeam } from '../models/Team.js';
import { createMonster } from '../models/Monster.js';
import { createGameState, logEvent } from '../models/GameState.js';
import { processRound } from '../gameEngine.js';
import { calculateFinalScores, getPlayerRankings } from '../services/scoringService.js';

const router = express.Router();

// In-memory game storage (for MVP)
let currentGame = null;

/**
 * POST /api/game/init
 * Initialize a new game
 * Body: {
 *   players: [{ name: string, teamName: string }],
 *   monsterCount: number (optional, default 13)
 * }
 */
router.post('/init', (req, res) => {
  try {
    const { players: playerData, monsterCount = 13 } = req.body;
    
    if (!playerData || playerData.length < 2) {
      return res.status(400).json({ error: 'At least 2 players required' });
    }
    
    // Create teams
    const teamMap = new Map();
    const teams = [];
    
    playerData.forEach(pd => {
      if (!teamMap.has(pd.teamName)) {
        const team = createTeam(pd.teamName);
        teams.push(team);
        teamMap.set(pd.teamName, team);
      }
    });
    
    // Create players
    const players = playerData.map(pd => {
      const team = teamMap.get(pd.teamName);
      const player = createPlayer(pd.name, team.id);
      addPlayerToTeam(team, player.id);
      return player;
    });
    
    // Create monsters
    const monsterTemplates = shuffle(DEFAULT_MONSTERS).slice(0, monsterCount);
    const monsters = monsterTemplates.map(template => 
      createMonster(template.name, template.maxHp, template.dropPool)
    );
    
    // Create game state
    currentGame = createGameState(players, teams, monsters);
    
    logEvent(currentGame, 'Game initialized');
    logEvent(currentGame, `Teams: ${teams.map(t => t.name).join(', ')}`);
    logEvent(currentGame, `Players: ${players.map(p => p.name).join(', ')}`);
    
    res.json({
      success: true,
      gameState: getPublicGameState(currentGame),
    });
  } catch (error) {
    console.error('Error initializing game:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/game/round
 * Submit actions for a round
 * Body: {
 *   actions: [{
 *     playerId: string,
 *     cardType: string,
 *     targetSlot: number (1-3),
 *     secondaryTargetSlot?: number,
 *     newPosition?: number
 *   }],
 *   priorities: { [playerId]: number },
 *   tieBreakOrder?: string[]
 * }
 */
router.post('/round', (req, res) => {
  try {
    if (!currentGame) {
      return res.status(400).json({ error: 'No active game. Initialize first.' });
    }
    
    if (currentGame.isGameOver) {
      return res.status(400).json({ error: 'Game is already over' });
    }
    
    const { actions, priorities, tieBreakOrder = [] } = req.body;
    
    if (!actions || actions.length === 0) {
      return res.status(400).json({ error: 'No actions provided' });
    }
    
    // Convert priorities object to Map
    const priorityMap = new Map(Object.entries(priorities));
    
    // Process the round
    const results = processRound(currentGame, actions, priorityMap, tieBreakOrder);
    
    res.json({
      success: true,
      results,
      gameState: getPublicGameState(currentGame),
    });
  } catch (error) {
    console.error('Error processing round:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/game/state
 * Get current game state
 */
router.get('/state', (req, res) => {
  try {
    if (!currentGame) {
      return res.status(404).json({ error: 'No active game' });
    }
    
    res.json({
      success: true,
      gameState: getPublicGameState(currentGame),
    });
  } catch (error) {
    console.error('Error getting state:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/game/scoreboard
 * Get final scoreboard
 */
router.get('/scoreboard', (req, res) => {
  try {
    if (!currentGame) {
      return res.status(404).json({ error: 'No active game' });
    }
    
    const teamScores = calculateFinalScores(currentGame.teams, currentGame.players);
    const playerRankings = getPlayerRankings(currentGame.players);
    
    res.json({
      success: true,
      teamScores,
      playerRankings,
      isGameOver: currentGame.isGameOver,
    });
  } catch (error) {
    console.error('Error getting scoreboard:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/game/log
 * Get event log
 */
router.get('/log', (req, res) => {
  try {
    if (!currentGame) {
      return res.status(404).json({ error: 'No active game' });
    }
    
    const { round } = req.query;
    
    let log = currentGame.eventLog;
    if (round) {
      log = log.filter(e => e.round === parseInt(round));
    }
    
    res.json({
      success: true,
      log,
    });
  } catch (error) {
    console.error('Error getting log:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/game
 * Reset/delete current game
 */
router.delete('/', (req, res) => {
  currentGame = null;
  res.json({ success: true, message: 'Game reset' });
});

/**
 * Helper: Get public game state (sanitized for frontend)
 */
function getPublicGameState(gameState) {
  return {
    players: gameState.players.map(p => ({
      id: p.id,
      name: p.name,
      teamId: p.teamId,
      vp: p.vp,
      hand: p.hand,
      changeOrderCards: p.changeOrderCards,
    })),
    teams: gameState.teams,
    activeMonsters: gameState.activeMonsters.map(m => m ? {
      id: m.id,
      name: m.name,
      maxHp: m.maxHp,
      currentHp: m.currentHp,
      slotIndex: m.slotIndex,
      statusEffects: m.statusEffects,
      dropPool: m.dropPool,
    } : null),
    monsterQueue: gameState.monsterQueue.slice(0, 4).map(m => ({
      id: m.id,
      name: m.name,
      maxHp: m.maxHp,
      dropPool: m.dropPool,
    })),
    monsterQueueCount: gameState.monsterQueue.length,
    roundNumber: gameState.roundNumber,
    turnOrder: gameState.turnOrder,
    isGameOver: gameState.isGameOver,
  };
}

export default router;



