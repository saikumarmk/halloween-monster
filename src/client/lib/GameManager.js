import { shuffle } from './utils.js';
import { DEFAULT_MONSTERS, GameConfig } from './constants.js';
import { createPlayer } from './models/Player.js';
import { createTeam, addPlayerToTeam, calculateTeamAverageVP } from './models/Team.js';
import { createMonster } from './models/Monster.js';
import { createGameState, logEvent } from './models/GameState.js';
import { processRound } from './gameEngine.js';

export class GameManager {
  constructor() {
    this.gameState = null;
  }

  initializeGame(playerData, config = {}) {
    // Parse config with defaults
    const {
      monsterCount = 13,
      rngSeed = null,
      minVP = 6,
      maxVP = 16,
    } = typeof config === 'number' ? { monsterCount: config } : config;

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
    
    // Filter monsters by VP (HP) range
    const filteredMonsters = DEFAULT_MONSTERS.filter(m => 
      m.maxHp >= minVP && m.maxHp <= maxVP
    );

    if (filteredMonsters.length === 0) {
      throw new Error(`No monsters found in VP range ${minVP}-${maxVP}`);
    }

    // Create monsters with optional seeded randomization
    let monsterTemplates;
    if (rngSeed) {
      // Seeded shuffle for reproducibility
      monsterTemplates = shuffle([...filteredMonsters], rngSeed).slice(0, monsterCount);
    } else {
      // Regular random shuffle
      monsterTemplates = shuffle([...filteredMonsters]).slice(0, monsterCount);
    }

    // If we need more monsters than available, cycle through the list
    while (monsterTemplates.length < monsterCount) {
      const remaining = monsterCount - monsterTemplates.length;
      const additional = shuffle([...filteredMonsters], rngSeed ? `${rngSeed}-${monsterTemplates.length}` : null)
        .slice(0, remaining);
      monsterTemplates.push(...additional);
    }

    const monsters = monsterTemplates.map(template => 
      createMonster(template.name, template.maxHp, template.dropPool)
    );
    
    // Create game state
    this.gameState = createGameState(players, teams, monsters);
    
    logEvent(this.gameState, 'Game initialized');
    logEvent(this.gameState, `Teams: ${teams.map(t => t.name).join(', ')}`);
    logEvent(this.gameState, `Players: ${players.map(p => p.name).join(', ')}`);
    logEvent(this.gameState, `VP Range: ${minVP}-${maxVP}`);
    if (rngSeed) {
      logEvent(this.gameState, `RNG Seed: ${rngSeed}`);
    }
    
    return this.getPublicGameState();
  }

  submitRound(actions, priorities, tieBreakOrder = []) {
    if (!this.gameState) {
      throw new Error('No active game');
    }

    if (this.gameState.isGameOver) {
      throw new Error('Game is already over');
    }

    // Convert priorities object to Map
    const priorityMap = new Map(Object.entries(priorities));
    
    // Process the round
    const results = processRound(this.gameState, actions, priorityMap, tieBreakOrder);
    
    return {
      results,
      gameState: this.getPublicGameState(),
    };
  }

  getState() {
    if (!this.gameState) {
      throw new Error('No active game');
    }
    
    return this.getPublicGameState();
  }

  getScoreboard() {
    if (!this.gameState) {
      throw new Error('No active game');
    }
    
    const teamScores = this.gameState.teams.map(team => {
      const totalVP = team.playerIds.reduce((sum, playerId) => {
        const player = this.gameState.players.find(p => p.id === playerId);
        return sum + (player ? player.vp : 0);
      }, 0);
      
      const avgVP = calculateTeamAverageVP(team, this.gameState.players);
      
      const teamPlayers = team.playerIds.map(playerId => {
        const player = this.gameState.players.find(p => p.id === playerId);
        return {
          id: player.id,
          name: player.name,
          vp: player.vp,
        };
      });
      
      return {
        teamId: team.id,
        teamName: team.name,
        totalVP,
        avgVP,
        players: teamPlayers,
      };
    }).sort((a, b) => b.avgVP - a.avgVP);

    const playerRankings = [...this.gameState.players]
      .map(p => ({
        id: p.id,
        name: p.name,
        teamId: p.teamId,
        vp: p.vp,
      }))
      .sort((a, b) => b.vp - a.vp);
    
    return {
      teamScores,
      playerRankings,
      isGameOver: this.gameState.isGameOver,
    };
  }

  resetGame() {
    this.gameState = null;
  }

  getPublicGameState() {
    return {
      players: this.gameState.players.map(p => ({
        id: p.id,
        name: p.name,
        teamId: p.teamId,
        vp: p.vp,
        hand: p.hand,
        changeOrderCards: p.changeOrderCards,
      })),
      teams: this.gameState.teams,
      activeMonsters: this.gameState.activeMonsters.map(m => m ? {
        id: m.id,
        name: m.name,
        maxHp: m.maxHp,
        currentHp: m.currentHp,
        slotIndex: m.slotIndex,
        statusEffects: m.statusEffects,
        dropPool: m.dropPool,
      } : null),
      monsterQueue: this.gameState.monsterQueue.slice(0, 4).map(m => ({
        id: m.id,
        name: m.name,
        maxHp: m.maxHp,
        dropPool: m.dropPool,
      })),
      monsterQueueCount: this.gameState.monsterQueue.length,
      roundNumber: this.gameState.roundNumber,
      turnOrder: this.gameState.turnOrder,
      isGameOver: this.gameState.isGameOver,
    };
  }
}

// Create singleton instance
export const gameManager = new GameManager();

