/**
 * Core RPG Engine
 * A complete small RPG: grid exploration, turn-based combat, inventory,
 * abilities, quests, NPC dialogue, boss fight.
 */
(function (root) {
  'use strict';

  /* 
   * Narrative Progression System Initialization
   * Integrates the two-belt narrative structure with the RPG engine.
   * Must be called after this.player is set up in startGame().
   */
  function initNarrativeProgression() {
    const spec = root.RPG_SPECS || engine.spec;

    engine.narrativeProgression = {
      // Belt A: Chapter progression (1-100)
      beltA: {
        chapter: 1,
        scene: 1,
        chapterProgress: 0,
        sceneGoals: [],
        chapterGoals: [],
      },
      // Belt B: Qi/Manifestation state (internal cultivation)
      beltB: {
        qiLevel: 1,
        qiManifestation: 0,
        chapterCycle: 0,
        spiritualScore: 0,
      },
      // Legacy/continuity mechanics
      legacy: {
        previousChaptersCleared: [],
        carriedForwardXP: 0,
        inheritedAbilities: [],
        realmLegacy: {
          territoriesClaimed: [],
          alliesGained: [],
          ancientSecrets: [],
        },
        lastSavedChapter: 0,
        lastSavedScene: 0,
        totalTurnsPlayed: 0,
        totalEnemiesDefeated: 0,
        totalXpEarned: 0,
      },
      // End-game hooks
      endGame: {
        hasSeenTrueEnding: false,
        dragonBossDefeated: false,
        realmLiberated: false,
        finalConfrontationStage: 'none',
        epilogueStage: 'none',
      },
      // Scene organization: 12 scenes per chapter
      sceneTypes: [
        'introduction', 'exploration', 'encounter', 'puzzle',
        'dialogue', 'combat_trial', 'rest', 'choice_point',
        'miniboss', 'lore_reveal', 'preparation', 'boss_preparation',
      ],
      // Chapter metadata
      chapterMetadata: [],
    };

    // Initialize player narrative state if not already present
    if (!engine.player.narrativeState) {
      engine.player.narrativeState = {
        beltA: { ...engine.narrativeProgression.beltA },
        beltB: { ...engine.narrativeProgression.beltB },
        legacy: { ...engine.narrativeProgression.legacy },
        endGame: { ...engine.narrativeProgression.endGame },
      };
    }

    // Log narrative init
    engine.log('narrative', 'Narrative progression initialized: Chapter ' +
      engine.narrativeProgression.beltA.chapter + '-' + engine.narrativeProgression.beltA.scene +
      ' | Qi Level ' + engine.narrativeProgression.beltB.qiLevel);
  }

  /* 
   * Advance the narrative to the next scene.
   * Returns true if transition succeeded, false if chapter completed.
   */
  function advanceScene() {
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;

    // Advance scene index
    nap.scene++;
    if (nap.scene > 12) {
      // Current chapter complete - advance to next chapter
      nap.scene = 1;
      nap.chapter++;
      nap.chapterProgress = 0;

      // Check for chapter completion
      if (nap.chapterProgress >= 100) {
        completeChapter(engine);
      }
    }

    // Update belt B qi manifestation based on chapter progress
    updateQiManifestation(engine);

    // Log transition
    engine.log('narrative', 'Scene advanced to Chapter ' + nap.chapter + '-Scene ' + nap.scene);

    // Return whether chapter is still ongoing
    return nap.chapter <= 100;
  }

  /* 
   * Updates belt B qi manifestation based on chapter progress.
   * Belt B mirrors the 12-section structure, cycling qi levels 1-12
   * as chapters progress through the 12 scenes of each section.
   */
  function updateQiManifestation(engine) {
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;

    // Calculate qi manifestation based on chapter/scene position
    const totalScenes = (nap.chapter - 1) * 12 + (nap.scene - 1);
    const totalChapterScenes = 100 * 12; // 1200 total

    // Qi level advances at key milestones (every 100 scenes = ~8.33 chapters)
    const qiCycle = Math.floor(totalScenes / 100); // 0-11, maps to qiLevel 1-12
    nbp.qiLevel = Math.min(12, qiCycle + 1);

    // qiManifestation is the percentage within the current qi cycle
    const positionInCycle = totalScenes % 100;
    nbp.qiManifestation = Math.round((positionInCycle / 100) * 100);

    engine.log('narrative', 'Qi Level ' + nbp.qiLevel + ' Manifestation ' + nbp.qiManifestation + '%');
  }

  /* 
   * Belt transition: Moving from one qi level to the next.
   * Triggered when qiManifestation reaches 100% or chapter threshold met.
   */
  function checkBeltTransition(engine) {
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;

    // Belt transition occurs when:
    // 1. qiManifestation hits 100% within current qi level, OR
    // 2. Chapter 100 Scene 12 is reached (grand completion)

    if (nbp.qiManifestation >= 100 && nbp.qiLevel < 12) {
      // Advance to next qi level
      nbp.qiLevel++;
      nbp.qiManifestation = 0;
      nbp.chapterCycle++;

      // Grant benefits at each qi level transition
      grantQiLevelTransitionBenefits(engine, nbp.qiLevel);

      engine.log('narrative', 'Belt transition! Qi level advanced to ' + nbp.qiLevel);
      return true;
    }

    // Grand completion: Chapter 100, Scene 12, Qi Level 12
    if (nap.chapter >= 100 && nap.scene >= 12 && nbp.qiLevel >= 12) {
      triggerEndGame(engine);
      return true;
    }

    return false;
  }

  /* 
   * Grants benefits when advancing to a new qi level.
   * Each qi level unlocks new capabilities, lore, or mechanical benefits.
   */
  function grantQiLevelTransitionBenefits(engine, newQiLevel) {
    const nbp = engine.narrativeProgression.beltB;
    const player = engine.player;

    const benefits = {
      1: ['Basic Qi Sensing - can detect qi gradients on the map'],
      2: ['Improved Meditation - shield regen increases by 20%'],
      3: ['Elemental Attunement - first ability gains elemental property'],
      4: ['Spiritual Insight - chapter progress reveals hidden map areas'],
      5: ['Qi Burst - once per combat, add qiLevel to damage'],
      6: ['Mystical Vision - enemy levels visible on map'],
      7: ['Healing Harmony - potion effectiveness increased 15%'],
      8: ['Karmic Retribution - damage reflection 5%'],
      9: ['Divination - quest objectives highlighted automatically'],
      10: ['Phoenix Rebirth - upon defeat, revive at chapter start once per campaign'],
      11: ['Cosmic Awareness - total enemies defeated and XP earned displayed'],
      12: ['Transcendent Mode - ultimate ability unlocked, chapter completion auto-resolves minor encounters'],
    };

    const unlocked = benefits[newQiLevel] || [];
    unlocked.forEach((benefit) => {
      engine.log('narrative', 'Qi Level ' + newQiLevel + ' unlocked: ' + benefit);
      if (!player.qiBenefits) player.qiBenefits = [];
      player.qiBenefits.push(benefit);
    });
  }

  /* 
   * Complete the current chapter: move belt B, record legacy, etc.
   */
  function completeChapter(engine) {
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;
    const legacy = engine.narrativeProgression.legacy;

    // Record chapter as cleared
    if (!legacy.previousChaptersCleared.includes(nap.chapter)) {
      legacy.previousChaptersCleared.push(nap.chapter);
    }

    // Advance belt B: advance qi level if not already at max
    if (nap.chapter % 2 === 0) {
      if (nbp.qiLevel < 12) {
        nbp.qiLevel++;
        engine.log('narrative', 'Chapter ' + nap.chapter + ' complete! Qi level advances to ' + nbp.qiLevel);
      }
    }

    // Grant chapter-specific legacy rewards
    const chapterLegacy = getChapterLegacyRewards(nap.chapter);
    legacy.realmLegacy.ancientSecrets.push(...chapterLegacy.secrets);
    legacy.realmLegacy.territoriesClaimed.push(...chapterLegacy.territories);

    engine.log('narrative', 'Chapter ' + nap.chapter + ' completed! Legacy rewards: ' +
      chapterLegacy.secrets.length + ' secrets, ' + chapterLegacy.territories.length + ' territories');

    // Reset scene for next chapter, preserve belt A/B state
    nap.chapter++;
    nap.scene = 1;
    nap.chapterProgress = 0;

    // If chapter 101+ (beyond 100), trigger end-game
    if (nap.chapter > 100) {
      triggerEndGame(engine);
    }
  }

  /* 
   * Returns legacy rewards for a completed chapter.
   */
  function getChapterLegacyRewards(chapter) {
    const section = Math.min(Math.ceil(chapter / 25), 12);

    const rewardsMap = {
      1: { secrets: ['Basic Faction Lore'], territories: ['Starting Village'] },
      2: { secrets: ['Map Section A'], territories: ['Border Outpost'] },
      3: { secrets: ['Fire Rune'], territories: ['Furnace Region'] },
      4: { secrets: ['Qi Circuit Diagram'], territories: ['Meditation Grove'] },
      5: { secrets: ['Ancient Language Phrase'], territories: ['Ruins Zone'] },
      6: { secrets: ['Combat Pattern'], territories: ['Training Ground'] },
      7: { secrets: ['Merchant Circuit'], territories: ['Market District'] },
      8: { secrets: ['Siege Engraving'], territories: ['Siege Camp'] },
      9: { secrets: ['Tournament Trophy'], territories: ['Arena City'] },
      10: { secrets: ['Descent Map'], territories: ['Deep Region'] },
      11: { secrets: ['Final Blow Technique'], territories: ['Throne Room'] },
      12: { secrets: ['Transcendent Code'], territories: ['Celestial Spire'] },
    };

    return rewardsMap[section] || { secrets: ['Minor Lore'], territories: ['Minor Territory'] };
  }

  /* 
   * Trigger end-game content.
   * Called when chapter progression reaches 100 chapters completed,
   * or when qi level 12 is fully manifested, or when the dragon boss
   * is defeated in the narrative context.
   */
  function triggerEndGame(engine) {
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;
    const eg = engine.narrativeProgression.endGame;

    // Prevent multiple triggers
    if (eg.hasSeenTrueEnding && eg.dragonBossDefeated && eg.realmLiberated) return;

    eg.hasSeenTrueEnding = true;

    // Determine end-game state based on belt B qi level and chapter completion
    if (nbp.qiLevel >= 12 && nap.chapter > 100) {
      // Full transcendent end-game
      eg.finalConfrontationStage = 'resolved';
      eg.epilogueStage = 'completed';
      engine.log('narrative', '=== TRUE ENDING: Transcendent Ascension ===');
      engine.log('narrative', 'The hero has transcended the two-belt narrative structure.');
      engine.log('narrative', 'All 100 chapters completed at Qi Level 12.');
      engine.log('narrative', 'Legacy carry-forward unlocked for new campaigns.');
      engine.game.trueEnding = true;
    } else if (nbp.qiLevel >= 8) {
      // High-level end-game
      eg.finalConfrontationStage = 'climax';
      engine.log('narrative', '=== HIGH-LEVEL ENDING: Qi Level ' + nbp.qiLevel + ' Climax ===');
      engine.game.highLevelEnding = true;
    } else {
      // Standard completion
      eg.finalConfrontationStage = 'resolved';
      engine.log('narrative', '=== CAMPAIGN COMPLETE: Chapters ' + (nap.chapter - 1) +
        ' at Qi Level ' + nbp.qiLevel + ' ===');
      engine.game.campaignCompleted = true;
    }

    // Unlock end-game content hooks
    unlockEndGameHooks(engine);

    // Save the final narrative state
    engine.narrativeProgression.endGame = eg;
    saveNarrativeState(engine);
  }

  /* 
   * Unlock end-game content hooks based on campaign progression.
   */
  function unlockEndGameHooks(engine) {
    const eg = engine.narrativeProgression.endGame;
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;
    const legacy = engine.narrativeProgression.legacy;

    // Hook 1: New Game+ with legacy carry-forward
    engine.gamePlusAvailable = true;

    // Hook 2: Qi transcendence mode (combat bonuses, chapter shortcuts)
    if (nbp.qiLevel >= 10) {
      engine.qiTranscendence = true;
    }

    // Hook 3: Legacy realm access (new areas, dungeons, bosses)
    engine.legacyRealmUnlocked = legacy.realmLegacy.territoriesClaimed.length >= 20;

    // Hook 4: Ancient secret research (crafting, abilities, lore)
    engine.ancientSecretsUnlocked = legacy.realmLegacy.ancientSecrets.length >= 10;

    // Hook 5: Epilogue slides/kernel (what becomes of the realm, allies, enemies)
    engine.epilogueAvailable = true;

    engine.log('narrative', 'End-game hooks unlocked:');
    engine.log('narrative', '  New Game+: ' + (engine.gamePlusAvailable ? 'YES' : 'NO'));
    engine.log('narrative', '  Qi Transcendence: ' + (engine.qiTranscendence ? 'YES' : 'NO'));
    engine.log('narrative', '  Legacy Realm: ' + (engine.legacyRealmUnlocked ? 'YES' : 'NO'));
    engine.log('narrative', '  Ancient Secrets: ' + (engine.ancientSecretsUnlocked ? 'YES' : 'NO'));
    engine.log('narrative', '  Epilogue: ' + (engine.epilogueAvailable ? 'YES' : 'NO'));
  }

  /* 
   * Save the full narrative state for persistence across sessions.
   */
  function saveNarrativeState(engine) {
    const state = {
      beltA: engine.narrativeProgression.beltA,
      beltB: engine.narrativeProgression.beltB,
      legacy: engine.narrativeProgression.legacy,
      endGame: engine.narrativeProgression.endGame,
      playerStats: engine.player ? {
        level: engine.player.level,
        hp: engine.player.hp,
        mp: engine.player.mp,
        gold: engine.player.gold,
      } : null,
      timestamp: new Date().toISOString(),
    };

    // Write to a narrative state file (implementation dependent)
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem('canvas_rpg_narrative_state', JSON.stringify(state));
        engine.log('narrative', 'Narrative state saved to localStorage.');
      } catch (e) {
        engine.log('warning', 'Could not save narrative state to localStorage: ' + e.message);
      }
    } else {
      engine.log('narrative', 'Narrative state: ' + JSON.stringify(state).slice(0, 200) + '...');
    }

    return state;
  }

  /* 
   * Load a previously saved narrative state.
   */
  function loadNarrativeState(engine, savedState) {
    if (!savedState) {
      // Try loading from localStorage
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          const raw = window.localStorage.getItem('canvas_rpg_narrative_state');
          if (raw) savedState = JSON.parse(raw);
        } catch (e) {
          // ignore
        }
      }
      if (!savedState) return null;
    }

    // Apply the saved state
    const nap = engine.narrativeProgression.beltA;
    const nbp = engine.narrativeProgression.beltB;
    const legacy = engine.narrativeProgression.legacy;
    const eg = engine.narrativeProgression.endGame;

    nap.chapter = savedState.beltA.chapter || 1;
    nap.scene = savedState.beltA.scene || 1;
    nap.chapterProgress = savedState.beltA.chapterProgress || 0;

    nbp.qiLevel = savedState.beltB.qiLevel || 1;
    nbp.qiManifestation = savedState.beltB.qiManifestation || 0;
    nbp.chapterCycle = savedState.beltB.chapterCycle || 0;

    legacy.previousChaptersCleared = savedState.legacy.previousChaptersCleared || [];
    legacy.carriedForwardXP = savedState.legacy.carriedForwardXP || 0;
    legacy.inheritedAbilities = savedState.legacy.inheritedAbilities || [];
    legacy.realmLegacy = savedState.legacy.realmLegacy || {
      territoriesClaimed: [],
      alliesGained: [],
      ancientSecrets: [],
    };

    eg.hasSeenTrueEnding = savedState.endGame ? savedState.endGame.hasSeenTrueEnding : false;
    eg.dragonBossDefeated = savedState.endGame ? savedState.endGame.dragonBossDefeated : false;
    eg.realmLiberated = savedState.endGame ? savedState.endGame.realmLiberated : false;
    eg.finalConfrontationStage = savedState.endGame ? savedState.endGame.finalConfrontationStage : 'none';
    eg.epilogueStage = savedState.endGame ? savedState.endGame.epilogueStage : 'none';

    engine.log('narrative', 'Narrative state loaded: Chapter ' + nap.chapter +
      ', Qi Level ' + nbp.qiLevel + ', Cleared Chapters: ' + legacy.previousChaptersCleared.length);

    return savedState;
  }

  /* 
   * Hook: Called by RPGEngine when player gains XP.
   * Also advances narrative progression where appropriate.
   */
  function onPlayerGainXp(amount) {
    engine.log('narrative', 'XP gained: +' + amount + '. Total XP: ' + engine.player.xp);
    // Advance chapter progress based on XP gain
    const nap = engine.narrativeProgression.beltA;
    nap.chapterProgress = Math.min(100, nap.chapterProgress + amount / 10);
    // Check for belt transition
    checkBeltTransition(engine);
  }

  /* 
   * Hook: Called when a quest objective is completed.
   * Can trigger chapter scene goal completion, belt transitions, etc.
   */
  function onQuestObjectiveCompleted(objectiveId) {
    const nap = engine.narrativeProgression.beltA;

    // Mark chapter progress when key objectives are met
    if (objectiveId.includes('key') || objectiveId.includes('dragon')) {
      markChapterProgress(engine, 25); // Key objectives advance progress 25%
    }
    if (objectiveId.includes('boss') || objectiveId.includes('defeat')) {
      markChapterProgress(engine, 10); // Boss-related objectives advance progress 10%
    }
  }

  /* 
   * Marks the current chapter's progress toward completion.
   */
  function markChapterProgress(engine, percentage) {
    const nap = engine.narrativeProgression.beltA;
    nap.chapterProgress = Math.min(100, nap.chapterProgress + percentage);
    engine.log('narrative', 'Chapter progress: ' + nap.chapterProgress + '%');
    // If progress reaches 100%, trigger chapter completion check
    if (nap.chapterProgress >= 100) {
      // Full chapter completion happens in advanceScene() wrap-around
    }
  }

  // ============================================================
  // CORE ENGINE STARTS HERE
  // ============================================================

  const TILE = 32;
  const MAP_W = 20;
  const MAP_H = 15;

  const TILE_FLOOR = 0;
  const TILE_WALL = 1;
  const TILE_WATER = 2;
  const TILE_CHEST = 3;
  const TILE_DOOR = 4;

  const STATE_EXPLORING = 'exploring';
  const STATE_COMBAT = 'combat';
  const STATE_DIALOGUE = 'dialogue';
  const STATE_VICTORY = 'victory';
  const STATE_GAME_OVER = 'game_over';

  const ENEMY_SPRITE = {
    goblin: 'Goblin',
    skeleton: 'Skeleton',
    dark_mage: 'DarkMage',
    dragon_boss: 'Dragon'
  };
// 24 SJT (Spiritual Weapon) weapon types organized into 6 weapon groups
const WEAPON_GROUPS = {
  sword: { name: 'Sword Group', types: ['longsword', 'katana', 'hand-and-a-half', 'greatsword'] },
  spear: { name: 'Spear Group', types: ['spear', 'halberd', 'pike', 'trident'] },
  axe: { name: 'Axe Group', types: ['hatchet', 'axe', 'great-axe', 'battle-axe'] },
  staff: { name: 'Staff Group', types: ['quarterstaff', 'magi-staff', 'monk-staff', 'runed-staff'] },
  blade: { name: 'Blade Group', types: ['dagger', 'kris', 'light-blade', 'falchion'] },
  special: { name: 'Special Group', types: ['fan', 'chakram', 'kusarigama', 'kusarigama-variant'] },
}

// Qi resonance types (5 elements)
const QI_RESONANCE = {
  wood: { name: 'Wood', compatibleWith: ['water', 'earth'] },
  fire: { name: 'Fire', compatibleWith: ['wood', 'metal'] },
  earth: { name: 'Earth', compatibleWith: ['water', 'fire'] },
  metal: { name: 'Metal', compatibleWith: ['fire', 'wood'] },
  water: { name: 'Water', compatibleWith: ['earth', 'metal'] },
}

// SJT weapon definitions: id -> { group, typeName, resonance, statBonus, specialEffect }
const SJT_WEAPONS = {
//  Sword Group
'sjt-longsword': { group: 'sword', typeName: 'Longsword', resonance: 'wood', statBonus: { attack: 5 }, specialEffect: 'none' },
'sjt-katana': { group: 'sword', typeName: 'Katana', resonance: 'fire', statBonus: { attack: 5, crit: 0.05 }, specialEffect: 'none' },
'sjt-hand-and-a-half': { group: 'sword', typeName: 'Hand-and-a-half', resonance: 'earth', statBonus: { attack: 4, defense: 1 }, specialEffect: 'none' },
'sjt-greatsword': { group: 'sword', typeName: 'Greatsword', resonance: 'fire', statBonus: { attack: 8, speed: -1 }, specialEffect: 'heavy-hit' },
  // Spear Group
'sjt-spear': { group: 'spear', typeName: 'Spear', resonance: 'water', statBonus: { attack: 4, speed: 1 }, specialEffect: 'pierce' },
'sjt-halberd': { group: 'spear', typeName: 'Halberd', resonance: 'earth', statBonus: { attack: 6, speed: -1 }, specialEffect: 'stagger' },
'sjt-pike': { group: 'spear', typeName: 'Pike', resonance: 'water', statBonus: { attack: 3, defense: 2 }, specialEffect: 'brace' },
'sjt-trident': { group: 'spear', typeName: 'Trident', resonance: 'water', statBonus: { attack: 5, crit: 0.03 }, specialEffect: 'none' },
  // Axe Group
'sjt-hatchet': { group: 'axe', typeName: 'Hatchet', resonance: 'fire', statBonus: { attack: 4, crit: 0.05 }, specialEffect: 'bleed' },
'sjt-axe': { group: 'axe', typeName: 'Axe', resonance: 'earth', statBonus: { attack: 5, defense: 1 }, specialEffect: 'none' },
'sjt-great-axe': { group: 'axe', typeName: 'Great Axe', resonance: 'fire', statBonus: { attack: 8, speed: -2 }, specialEffect: 'heavy-hit' },
'sjt-battle-axe': { group: 'axe', typeName: 'Battle Axe', resonance: 'earth', statBonus: { attack: 6, armorPen: 0.1 }, specialEffect: 'none' },
  // Staff Group
'sjt-quarterstaff': { group: 'staff', typeName: 'Quarterstaff', resonance: 'earth', statBonus: { attack: 3, defense: 1 }, specialEffect: 'brace' },
'sjt-magi-staff': { group: 'staff', typeName: 'Magi-Staff', resonance: 'fire', statBonus: { attack: 4, maxMp: 10 }, specialEffect: 'spell-charge' },
'sjt-monk-staff': { group: 'staff', typeName: 'Monk Staff', resonance: 'wood', statBonus: { attack: 3, speed: 1 }, specialEffect: 'flurry' },
'sjt-runed-staff': { group: 'staff', typeName: 'Runed Staff', resonance: 'metal', statBonus: { attack: 5, mpCostReduce: 0.1 }, specialEffect: 'enhance' },
  // Blade Group
'sjt-dagger': { group: 'blade', typeName: 'Dagger', resonance: 'metal', statBonus: { attack: 2, crit: 0.1 }, specialEffect: 'backstab' },
'sjt-kris': { group: 'blade', typeName: 'Kris', resonance: 'metal', statBonus: { attack: 3, poison: true }, specialEffect: 'poison' },
'sjt-light-blade': { group: 'blade', typeName: 'Light Blade', resonance: 'fire', statBonus: { attack: 3, speed: 1 }, specialEffect: 'flurry' },
'sjt-falchion': { group: 'blade', typeName: 'Falchion', resonance: 'fire', statBonus: { attack: 5, crit: 0.05 }, specialEffect: 'sweep' },
  // Special Group
'sjt-fan': { group: 'special', typeName: 'Fan', resonance: 'water', statBonus: { attack: -2, defense: 3 }, specialEffect: 'evade' },
'sjt-chakram': { group: 'special', typeName: 'Chakram', resonance: 'wind', statBonus: { attack: 4, crit: 0.03 }, specialEffect: 'return' },
'sjt-kusarigama': { group: 'special', typeName: 'Kusarigama', resonance: 'earth', statBonus: { attack: 4, speed: 1 }, specialEffect: 'dual' },
'sjt-kusari-gama-variant': { group: 'special', typeName: 'Kusari-Gama Variant', resonance: 'metal', statBonus: { attack: 5, evasion: 0.05 }, specialEffect: 'none' }
};
  const BOSS_GRID = { x: 14, y: 14 };

  class RPGEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.spec = null;
      this.player = null;
      this.enemies = [];
      this.particles = [];
      this.state = STATE_EXPLORING;
      this.playerFacing = 'down';
      this.playerFrame = 0;
      this.animTimer = 0;
      this.moveProgress = 0;
      this.moveTarget = { x: 0, y: 0 };
      this.map = [];
      this.started = false;
      this.paused = false;
      this.currentQuest = null;
      this.stats = { ticks: 0, enemiesKilled: 0, xpGained: 0, turns: 0 };
      this.turn = 0;
      this.shieldTurns = 0;
      this.evasionBonus = 0;
      this.time = 0;
      this.lastTime = 0;
      this.selectedAbilityIndex = 0;
      this.selectedItemIndex = 0;
      this.game = { gold: 0, defeatedBoss: false };
      this.boundKeys = {};
      this.pendingOnChoice = null;
      this.onGameOver = null;
      this.onVictory = null;
      // Core rules system state
      this.player.skillLevel = 1;
      this.player.skillXp = 0;
      this.player.qiLevel = 1;
      this.player.qiXp = 0;
      this.player.xiaYiBaiZe = {
        violations: [],
        observances: [],
        principleLevels: {}
      };

    if (typeof window !== 'undefined' && window.RPGUI) {

      if (typeof window !== 'undefined' && window.RPGUI) {
        window.RPGUI.init(this);
      }
    }

    async loadSpecs() {
      if (root.RPG_SPECS) {
        this.spec = root.RPG_SPECS;
        return this.spec;
      }
      try {
        const res = await fetch('rpg_specs.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        this.spec = await res.json();
      } catch (e) {
        console.warn('Could not load rpg_specs.json, using embedded defaults.', e);
      }
      if (!this.spec) this.spec = this._fallbackSpec();
      return this.spec;
    }

    _fallbackSpec() {
      return {
        gameMetadata: { title: 'RPG Canvas', tileSize: 32, mapGrid: { columns: MAP_W, rows: MAP_H } },
        player: {
          baseStats: { hp: 100, maxHp: 100, mp: 50, maxMp: 50, attack: 15, defense: 5, speed: 4 },
          xpSystem: { statGrowthPerLevel: { hp: 20, mp: 10, attack: 3, defense: 2, speed: 1 } }
        },
        heroClasses: [
          {
            id: 'warrior', name: 'Warrior',
            statModifiers: { maxHp: 30, maxMp: -20, attack: 5, defense: 5, speed: -1 },
            abilities: []
          }
        ],
        tilemap: { mapMatrix: this._buildFallbackMap() },
        enemyTypes: [],
        inventoryItems: [],
        quests: [],
        dialogue: {}
      };
    }

    getTileAt(gridX, gridY) {
      if (!this.map || !this.map[gridY]) return TILE_WALL;
      const t = this.map[gridY][gridX];
      return t === undefined ? TILE_WALL : t;
    }

    isWalkable(gridX, gridY) {
      if (gridX < 0 || gridY < 0 || gridX >= MAP_W || gridY >= MAP_H) return false;
      const t = this.getTileAt(gridX, gridY);
      if (t === TILE_WALL || t === TILE_WATER) return false;
      if (t === TILE_DOOR) {
        return this.player && this.player.hasDragonKey && !this.doorUnlocked;
      }
      return true;
    }

    playerAtTile(tx, ty) {
      if (!this.player) return null;
      if (Math.round(this.player.gridX) !== tx || Math.round(this.player.gridY) !== ty) return null;
      return this.enemies.find((e) => e.alive && Math.round(e.gridX) === tx && Math.round(e.gridY) === ty) || null;
    }

    startGame(classId) {
      if (this.started) return;
      this.started = true;

      const heroClasses = (this.spec.heroClasses || []).filter((c) => c.id === classId);
      const def = heroClasses[0] || (this.spec.heroClasses || [])[0] || {
        id: 'warrior', name: 'Warrior', statModifiers: { maxHp: 30, maxMp: -20, attack: 5, defense: 5, speed: -1 }
      };
      const base = this.spec.player.baseStats;

      const mod = def.statModifiers || {};
      const maxHp = Math.max(1, base.maxHp + (mod.maxHp || 0));
      const maxMp = Math.max(0, base.maxMp + (mod.maxMp || 0));

      this.player = {
        name: def.name,
        classId: def.id,
        classDescription: def.description,
        level: 1,
        xp: 0,
        xpToNext: 100,
        hp: maxHp,
        maxHp,
        mp: maxMp,
        maxMp,
        attack: base.attack + (mod.attack || 0),
        defense: base.defense + (mod.defense || 0),
        speed: base.speed + (mod.speed || 0),
        hasWeapon: null,
        hasArmor: null,
        inventory: [],
        gold: 0,
        hasDragonKey: false,
        xpGrowth: this.spec.player.xpSystem,
        statGrowth: this.spec.player.xpSystem.statGrowthPerLevel || {},
        abilities: (def.abilities || []).map((a) => ({ ...a, cooldown: 0 })),
        abilityCooldowns: {}
      };

      this.map = (this.spec.tilemap && this.spec.tilemap.mapMatrix ? this.spec.tilemap.mapMatrix : []).map((row) => row.slice());
      if (this.map.length !== MAP_H || !this.map[0] || this.map[0].length !== MAP_W) {
        this.map = this._buildFallbackMap();
      }

      this.doorUnlocked = false;
      this.shieldTurns = 0;
      this.evasionBonus = 0;
      this.particles = [];
      this.enemies = [];
      this.game = { gold: 0, defeatedBoss: false };

      this.player.gridX = 1;
      this.player.gridY = 1;
      this.pixelX = 1 * TILE;
      this.pixelY = 1 * TILE;
      this.moveTarget = { x: this.player.gridX, y: this.player.gridY };
      this.moveProgress = 0;

      this.itemDefs = this.spec.inventoryItems || [];
      const defMap = {};
      this.itemDefs.forEach((i) => { defMap[i.id] = i; });
      this.itemDefMap = defMap;

      this.enemyDefs = this.spec.enemyTypes || [];
      this._spawnEnemies();
      this._buildFallbackMap();

      const mainQuest = (this.spec.quests || [])[0];
      this.currentQuest = mainQuest ? JSON.parse(JSON.stringify(mainQuest)) : null;

      this.state = STATE_EXPLORING;
      this.stats = { ticks: 0, enemiesKilled: 0, xpGained: 0, turns: 0 };
      this.turn = 0;

      this.particles = [];
      this.player.inventory.push({ id: 'health_potion', count: 2 });
      this.player.inventory.push({ id: 'mana_potion', count: 1 });

      this.ui = (typeof window !== 'undefined' && window.RPGUI) ? window.RPGUI : null;
      if (this.ui) {
        this.ui.clearLog();
        this.ui.hideStartScreen();
      }

      this.log('info', 'Welcome, ' + this.player.name + '!');
      this.log('info', 'Find the Dragon Key, then open the boss chamber door at the bottom-right.');
      this.log('info', 'Press E to interact with chests/doors. Q = ability. 1-3 = item. I = inventory.');

      if (this.ui && this.ui.showDialogue) {
        const elder = this.spec.dialogue && this.spec.dialogue.village_elder;
        if (elder && elder.dialogueTree && elder.dialogueTree.start) {
          const start = elder.dialogueTree.start;
          this.state = STATE_DIALOGUE;
          this.ui.showDialogue(elder.name, start.text, start.options, (choice) => {
            const nextId = choice.next;
            const next = elder.dialogueTree[nextId];
            if (!next) { this.state = STATE_EXPLORING; return; }
            if (next.questTrigger && this.currentQuest) {
              this.currentQuest = this.spec.quests.find((q) => q.id === next.questTrigger) || this.currentQuest;
            }
            if (this.ui) this.ui.showDialogue(elder.name, next.text, next.options, null);
            if (nextId === 'accept_quest') {
              this.log('quest', 'Quest accepted: ' + (this.currentQuest ? this.currentQuest.title : 'main quest'));
            }
            if (nextId === 'end') this.state = STATE_EXPLORING;
          });
        }
      }

      this.ui && this.ui.render(this);
      this.lastTime = performance.now();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    startGameSilent(classId) {
      this.startGame(classId);
      this.state = STATE_EXPLORING;
      if (this.ui && this.ui.hideDialogue) this.ui.hideDialogue();
      if (this.ui) this.ui.setDialogueVisible(false);
      return this;
    }

    _buildFallbackMap() {
      const map = [];
      for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
          const border = x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1;
          row.push(border ? TILE_WALL : TILE_FLOOR);
        }
        map.push(row);
      }
      return map;
    }

    _spawnEnemies() {
      const picks = [
        { id: 'goblin', x: 4, y: 10 },
        { id: 'skeleton', x: 6, y: 12 },
        { id: 'dark_mage', x: 12, y: 6 },
        { id: 'dragon_boss', x: BOSS_GRID.x, y: BOSS_GRID.y }
      ];
      picks.forEach((p) => {
        const def = this.enemyDefs.find((e) => e.id === p.id);
        if (!def) return;
        this.enemies.push(this._makeEnemy(def, p.x, p.y));
      });
    }

    _makeEnemy(def, gx, gy) {
      return {
        id: def.id,
        name: def.name,
        level: def.level || 1,
        gridX: gx,
        gridY: gy,
        pixelX: gx * TILE + TILE / 2,
        pixelY: gy * TILE + TILE / 2,
        hp: def.stats.hp,
        maxHp: def.stats.hp,
        attack: def.stats.attack,
        defense: def.stats.defense,
        speed: def.stats.speed,
        xpReward: def.xpReward || 0,
        lootTable: def.lootTable || [],
        isBoss: !!def.isBoss,
        aiType: def.aiType || 'aggressive',
        alive: true,
        moveTimer: Math.random() * 0.8,
        attackTimer: 1 + Math.random() * 0.5,
        hitFlash: 0,
        target: null,
        stance: Math.floor(Math.random() * Math.PI * 2)
      };
    }

    getAbilityListHTML() {
      const p = this.player;
      if (!p) return '';
      return p.abilities.map((a, i) => {
        const cd = p.abilityCooldowns[a.id] || 0;
        return '<div class="rpg-stat-row">' + (i + 1) + '. ' + a.name + ' (' + a.mpCost + ' MP)' + (cd > 0 ? ' [CD ' + cd + ']' : '') + '</div>';
      }).join('');
    }

    log(type, text) {
      if (this.ui && this.ui.log) this.ui.log(type, text);
      if (this.onLog) this.onLog(type, text);
    }

    canAffordMp(cost) {
      return this.player && this.player.mp >= (cost || 0);
    }

    spendMp(cost) {
      if (!this.canAffordMp(cost)) return false;
      this.player.mp -= cost;
      return true;
    }

    gainXp(amount) {
      this.player.xp += amount;
      this.stats.xpGained += amount;
      let leveled = false;
      while (this.player.xp >= this.player.xpToNext) {
        this.player.xp -= this.player.xpToNext;
        this._levelUp();
        leveled = true;
      }
      // Check skill XP advancement
      if (this.player.skillXp >= this.player.xpToNext) {
        this._levelUpSkill();
      }
      return leveled;
    }

    gainSkillXp(amount) {
      // Add XP to skill pool
      this.player.skillXp += amount;
      // Check for skill advancement
      while (this.player.skillXp >= this.player.xpToNext) {
        this._levelUpSkill();
      }
      this.ui && this.ui.render(this);
    }

    gainQiXp(amount) {
      // Add XP to qi pool
      this.player.qiXp += amount;
      // Check for qi advancement (max level 7)
      while (this.player.qiXp >= this.player.xpToNext && this.player.qiLevel < 7) {
        this.player.qiLevel++;
        this.player.qiXp -= this.player.xpToNext;
        // Grant benefits at qi level milestones
        if (this.player.qiLevel === 1) this.log("info", "Qi cultivation initiated - basic qi sensitivity.");
        if (this.player.qiLevel === 3) this.log("info", "Qi cultivated to level 3 - +20% meditation regen.");
        if (this.player.qiLevel === 5) this.log("info", "Qi cultivated to level 5 - elemental attunement unlocked.");
        if (this.player.qiLevel === 7) this.log("info", "Qi at maximum level 7 - full resonance potential unlocked.");
        if (this.ui) this.ui.showToast("Qi advanced to level " + this.player.qiLevel + "!");
        this.log("qi", "QI ADVANCE! Qi level " + this.player.qiLevel + ".");
      }
          this.ui && this.ui.render(this);
    }

    gainXiaYiBaiZePrinciple(category, observe) {
      const p = this.player;
      if (!p.xiaYiBaiZe) p.xiaYiBaiZe = { violations: [], observances: [], principleLevels: {} };
      
      const cat = category;
      if (observe) {
        // Observe the principle
        if (!p.xiaYiBaiZe.observances.includes(cat)) {
          p.xiaYiBaiZe.observances.push(cat);
        }
        // Increment principle level
        p.xiaYiBaiZe.principleLevels[cat] = (p.xiaYiBaiZe.principleLevels[cat] || 0) + 1;
        // Grant benefits based on mastery level
        const level = p.xiaYiBaiZe.principleLevels[cat];
        if (level >= 3) {
          this.log('info', 'Principle '" + cat + "' mastered (level " + level + ") - minor benefit granted.');
        }
        if (level >= 7) {
          this.log('info', 'Principle '" + cat + "' mastered (level " + level + ") - major benefit granted.');
          if (cat === 'ren') p.attack = Math.round(p.attack * 1.05);
          if (cat === 'li') p.defense = Math.round(p.defense * 1.05);
          if (cat === 'zhi') this.gainXp(Math.round(this.player.xpToNext * 0.1));
        }
        if (level >= 10) {
          this.log('info', 'Principle '" + cat + "' achieved masterful observance (level " + level + ") - permanent benefit applied.');
        }
      } else {
        // Violate the principle
        if (!p.xiaYiBaiZe.violations.includes(cat)) {
          p.xiaYiBaiZe.violations.push(cat);
        }
        this.log('warning', 'Principle '" + cat + "' violated - penalty applied.');
        // Check alignment shift
        const obsCount = p.xiaYiBaiZe.observances.length;
        const violCount = p.xiaYiBaiZe.violations.length;
        if (violCount > obsCount && obsCount < 3) {
          this.log('warning', 'Alignment shift: " + violCount + " violations vs " + obsCount + " observances.');
        }
      }
      this.ui && this.ui.render(this);
    }

    _levelUp() {
      const p = this.player;
      p.level++;
      const g = p.statGrowth || {};
      const growth = {
        hp: g.hp || 15,
        mp: g.mp || 8,
        attack: g.attack || 2,
        defense: g.defense || 1,
        speed: g.speed || 1
      };
      p.maxHp += growth.hp;
      p.maxMp += growth.mp;
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      p.attack += growth.attack;
      p.defense += growth.defense;
      p.speed += growth.speed;
      // Factorial skill XP costs: 100 x n! where n = skillLevel (capped at 10)
      const fp = (n) => { for (let i = 2, r = 1; i <= n; r *= i++); return r; };
      p.xpToNext = 100 * fp(Math.min(p.skillLevel, 10));
      if (this.ui) this.ui.showToast('Level up! You are now level ' + p.level + '.');
      if (root.RPGAudio) root.RPGAudio.levelUp();
      this.log('levelUp', 'LEVEL UP! You are now level ' + p.level + '.');
    }

    
    _levelUpSkill() {
      const p = this.player;
      if (p.skillLevel >= 10) {
        this.log("info", "Skill level already at maximum (10).");
        return;
      }
      p.skillLevel++;
      p.skillXp -= this.player.xpToNext;
      p.xpToNext = 100 * fp(Math.min(p.skillLevel, 10));
      // Milestone benefits
      if (p.skillLevel === 2) this.log("info", "Skill advanced to level 2 - +5% attack.");
      if (p.skillLevel === 5) this.log("info", "Skill advanced to level 5 - +10% defense.");
      if (p.skillLevel === 10) {
        this.log("info", "Skill advanced to level 10 - maximum skill attained.");
        p.attack = Math.round(p.attack * 1.15);
        p.defense = Math.round(p.defense * 1.15);
        p.speed = Math.round(p.speed * 1.15);
      }
      if (this.ui) this.ui.showToast("Skill advanced to level " + p.skillLevel + "!");
      this.log("levelUp", "SKILL ADVANCE! You are now skill level " + p.skillLevel + ".");
    }



    moveDirection(dx, dy) {
      if (this.state !== STATE_EXPLORING || !this.player) return;
      const nx = this.player.gridX + dx;
      const ny = this.player.gridY + dy;
      if (!this.isWalkable(nx, ny)) return;
      this.playerFacing = dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right';
      this.moveTarget = { x: nx, y: ny };
      this.moveProgress = 0;
      if (root.RPGAudio) root.RPGAudio.step();
      this.animTimer = 0;

      const enemy = this.playerAtTile(nx, ny);
      if (enemy) {
        this.startCombat(enemy);
        return;
      }
      if (this.getTileAt(nx, ny) === TILE_CHEST) {
        this.openChest(nx, ny);
      }
      if (this.getTileAt(nx, ny) === TILE_DOOR) {
        this.tryUnlockDoor(nx, ny);
      }
    }

    startCombat(enemy) {
      if (!enemy || !enemy.alive) return;
      this.state = STATE_COMBAT;
      this.combatTarget = enemy;
      this.combatLog = [];
      if (this.ui) {
        if (this.ui.hideDialogue) this.ui.hideDialogue();
        this.ui.showToast('Combat with ' + enemy.name + '!');
      }
      if (root.RPGAudio) root.RPGAudio.spell();
    }

    playerAttack(target) {
      if (!target || !target.alive || this.state !== STATE_COMBAT) return;
      const p = this.player;
      const crit = Math.random() < (p.critChance || 0.08);
      const base = p.attack + (p.hasWeapon && p.hasWeapon.statBonus ? p.hasWeapon.statBonus.attack || 0 : 0);
      // Qi resonance check
      let resonanceBonus = 0;
      let resonancePenalty = 0;
      if (p.hasWeapon && p.hasWeapon.resonance && QI_RESONANCE[p.hasWeapon.resonance]) {
        const resonance = QI_RESONANCE[p.hasWeapon.resonance];
        if (resonance.compatibleWith) {
          // Check if weapon resonance is compatible with character's Qi
          if (resonance.compatibleWith.includes(p.hasWeapon.resonance)) {
            resonanceBonus = Math.floor(p.attack * 0.1); // 10% bonus
          } else {
            resonancePenalty = Math.floor(p.attack * 0.05); // 5% penalty for mismatch
          }
        }
      }
      const finalBase = base + resonanceBonus - resonancePenalty;
      let dmg = Math.max(1, finalBase - Math.floor(target.defense / 2));
      if (crit) dmg = Math.floor(dmg * 1.75);
      dmg += Math.floor(Math.random() * 4);
      target.hp -= dmg;
      target.hitFlash = 0.25;
      if (root.RPGAudio) root.RPGAudio.slash();
      this.spawnParticles(target.pixelX, target.pixelY, '#ff5555', 8, 140, 'slash');
      this.log('combat', 'You hit ' + target.name + ' for ' + dmg + ' damage' + (crit ? ' (CRITICAL)' : '.'));
      if (target.hp <= 0) {
        target.alive = false;
        this.defeatEnemy(target);
      } else {
        this.enemyTurns();
      }
      this.ui && this.ui.render(this);
    }

    defeatEnemy(enemy) {
      this.enemies = this.enemies.filter((e) => e !== enemy);
      this.stats.enemiesKilled++;
      const def = this.enemyDefs.find((e) => e.id === enemy.id);
      
      // Track quest objectives upon enemy defeat
      if (enemy.id === 'dragon_boss') {
        onQuestObjectiveCompleted(this, 'defeat_dragon');
      }
      if (def) this.gainXp(def.xpReward || 0);
      this.log('combat', enemy.name + ' defeated!');
      if (def && def.lootTable) {
        def.lootTable.forEach((l) => {
          if (Math.random() < (l.chance || 0)) {
            if (l.amount) this.player.gold += l.amount;
            this.player.inventory.push({ id: l.itemId, count: 1 });
            this.log('item', 'You picked up ' + (this.itemDefMap[l.itemId] ? this.itemDefMap[l.itemId].name : l.itemId) + (l.amount ? ' (+' + l.amount + ' gold)' : '') + '.');
          }
        });
      }
      if (enemy.id === 'dragon_boss') this.onDragonDefeated();
      this.ui && this.ui.render(this);
      if (this.state === STATE_COMBAT && this.enemies.length === 0) {
        this.state = STATE_EXPLORING;
        if (this.ui) this.ui.showToast('Victory! The way forward is clear.');
      }
    }

    enemyTurns() {
      const enemy = this.combatTarget;
      if (!enemy || !enemy.alive) return;
      if (root.RPGAudio) root.RPGAudio.hit();
      const dmg = Math.max(1, enemy.attack - Math.floor(this.player.defense / 2));
      if (this.shieldTurns > 0) {
        const blocked = Math.min(dmg, this.shieldTurns);
        this.shieldTurns -= blocked;
        this.log('combat', 'Shield blocks ' + blocked + ' damage!');
      } else {
        this.player.hp -= dmg;
      }
      this.log('combat', enemy.name + ' hits you for ' + dmg + ' damage.');
      this.player.hp = Math.max(0, this.player.hp);
      if (this.player.hp <= 0) {
        this.player.hp = 0;
        this.gameOver();
      }
      this.ui && this.ui.render(this);
    }

    enemyTick(dt) {
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        enemy.moveTimer -= dt;
        enemy.attackTimer -= dt;
        if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
        if (this.state !== STATE_COMBAT) continue;
        if (enemy.moveTimer <= 0) {
          enemy.moveTimer = 1.2;
          this._enemyMove(enemy, dt);
        }
        if (enemy.attackTimer <= 0) {
          enemy.attackTimer = 2.0;
          this._enemyAttack(enemy, dt);
        }
      }
    }

    _enemyMove(enemy, dt) {
      const tx = Math.round(this.player.gridX);
      const ty = Math.round(this.player.gridY);
      const dx = tx - Math.round(enemy.gridX);
      const dy = ty - Math.round(enemy.gridY);
      const dist = Math.abs(dx) + Math.abs(dy);
      if (dist > 10) { enemy.stance += 0.03; return; }

      if (enemy.aiType === 'ranged_caster' && dist > 3) {
        if (this._canAttackRanged(enemy, tx, ty)) {
          this.combatTarget = enemy;
          this.player.hp = Math.max(0, this.player.hp - Math.max(1, enemy.attack - Math.floor(this.player.defense / 2)));
          if (root.RPGAudio) root.RPGAudio.spell();
          this.log('combat', enemy.name + ' casts a spell for damage.');
          this.spawnParticles(enemy.pixelX, enemy.pixelY, '#a06bff', 6, 120, 'fireball');
          if (this.player.hp <= 0) { this.player.hp = 0; this.gameOver(); }
          this.ui && this.ui.render(this);
          return;
        }
      }

      const moves = [
        { x: Math.round(enemy.gridX) + (dx > 0 ? 1 : dx < 0 ? -1 : 0), y: Math.round(enemy.gridY) },
        { x: Math.round(enemy.gridX), y: Math.round(enemy.gridY) + (dy > 0 ? 1 : dy < 0 ? -1 : 0) }
      ];
      for (const m of moves) {
        if (m.x < 0 || m.y < 0 || m.x >= MAP_W || m.y >= MAP_H) continue;
        if (this.getTileAt(m.x, m.y) === TILE_WALL || this.getTileAt(m.x, m.y) === TILE_WATER) continue;
        if (this.playerAtTile(m.x, m.y)) continue;
        enemy.gridX = m.x;
        enemy.gridY = m.y;
        break;
      }
    }

    _canAttackRanged(enemy, tx, ty) {
      for (let i = 1; i < 8; i++) {
        const x = Math.round(enemy.gridX) + Math.sign(tx - Math.round(enemy.gridX)) * i;
        const y = Math.round(enemy.gridY) + Math.sign(ty - Math.round(enemy.gridY)) * i;
        if (this.getTileAt(x, y) === TILE_WALL || this.getTileAt(x, y) === TILE_WATER) return false;
        if (x === tx && y === ty) return true;
      }
      return false;
    }

    _enemyAttack(enemy, dt) {
      if (this.state !== STATE_COMBAT) return;
      const tx = Math.round(this.player.gridX);
      const ty = Math.round(this.player.gridY);
      const ex = Math.round(enemy.gridX);
      const ey = Math.round(enemy.gridY);
      const dist = Math.abs(tx - ex) + Math.abs(ty - ey);
      if (dist !== 1 && !(enemy.aiType === 'ranged_caster' && dist <= 6)) return;
      if (this.evasionBonus > 0 && Math.random() < this.evasionBonus) {
        this.log('info', 'You evaded ' + enemy.name + '\'s attack!');
        this.spawnParticles(this.player.pixelX, this.player.pixelY, '#8be9fd', 5, 100, 'heal');
        return;
      }
      const dmg = Math.max(1, enemy.attack - Math.floor(this.player.defense / 2));
      if (this.shieldTurns > 0) {
        const blocked = Math.min(dmg, this.shieldTurns);
        this.shieldTurns -= blocked;
        this.log('combat', 'Shield blocks ' + blocked + ' damage!');
      } else {
        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.log('combat', enemy.name + ' hits you for ' + dmg + ' damage.');
      }
      this.spawnParticles(this.player.pixelX, this.player.pixelY, '#ff5555', 6, 140, 'hit');
      if (root.RPGAudio) root.RPGAudio.hit();
      if (this.player.hp <= 0) {
        this.player.hp = 0;
        this.gameOver();
      }
      this.ui && this.ui.render(this);
    }

    useAbility(index) {
      if (this.state !== STATE_COMBAT && this.state !== STATE_EXPLORING) return;
      const p = this.player;
      if (!p) return;
      const ability = p.abilities[index];
      if (!ability) return;
      if (p.mp < ability.mpCost) {
        this.log('warning', 'Not enough MP for ' + ability.name + '.');
        return;
      }
      if ((p.abilityCooldowns[ability.id] || 0) > 0) {
        this.log('warning', ability.name + ' is on cooldown.');
        return;
      }
      p.mp -= ability.mpCost;
      p.abilityCooldowns[ability.id] = 2;
      this.log('info', ability.name + ' used.');

      if (ability.id === 'whirlwind') {
        this.enemies.forEach((e) => {
          if (!e.alive) return;
          const dist = Math.abs(e.gridX - p.gridX) + Math.abs(e.gridY - p.gridY);
          if (dist <= 2 && dist > 0) {
            const dmg = Math.floor((p.attack * 0.7) - e.defense);
            e.hp -= dmg;
            if (e.hp <= 0) this.defeatEnemy(e);
          }
        });
        if (this.ui) this.ui.showToast('Whirlwind strikes all nearby enemies!');
      } else if (ability.id === 'fireball') {
        const target = this.combatTarget && this.combatTarget.alive ? this.combatTarget : this.enemies.find((e) => e.alive);
        if (target) {
          const dmg = Math.floor(p.attack * ability.damageMultiplier);
          target.hp -= dmg;
          target.hitFlash = 0.3;
          this.spawnParticles(target.pixelX, target.pixelY, '#ff9f1a', 12, 220, 'fireball');
          if (root.RPGAudio) root.RPGAudio.spell();
          this.log('combat', 'Fireball hits ' + target.name + ' for ' + dmg + ' damage.');
          if (target.hp <= 0) this.defeatEnemy(target); else this.enemyTurns();
        }
      } else if (ability.id === 'arcane_shield') {
        this.shieldTurns = ability.durationTurns || 3;
        this.log('info', 'Arcane Shield raised for ' + this.shieldTurns + ' turns.');
        if (root.RPGAudio) root.RPGAudio.shield();
      } else if (ability.id === 'shield_bash') {
        const target = this.combatTarget && this.combatTarget.alive ? this.combatTarget : this.enemies.find((e) => e.alive);
        if (target) {
          const dmg = Math.floor(p.attack * ability.damageMultiplier);
          target.hp -= dmg;
          if (root.RPGAudio) root.RPGAudio.slash();
          this.log('combat', 'Shield Bash hits ' + target.name + ' for ' + dmg + ' damage.');
          if (target.hp <= 0) this.defeatEnemy(target); else this.enemyTurns();
        }
      } else if (ability.id === 'backstab') {
        const target = this.combatTarget && this.combatTarget.alive ? this.combatTarget : this.enemies.find((e) => e.alive);
        if (target) {
          const crit = Math.random() < (ability.critChanceBonus || 0.3);
          const dmg = Math.floor(p.attack * ability.damageMultiplier * (crit ? 1.5 : 1));
          target.hp -= dmg;
          if (root.RPGAudio) root.RPGAudio.slash();
          this.log('combat', 'Backstab hits ' + target.name + ' for ' + dmg + ' damage' + (crit ? ' (CRITICAL)' : '') + '.');
          if (target.hp <= 0) this.defeatEnemy(target); else this.enemyTurns();
        }
      } else if (ability.id === 'shadow_step') {
        this.evasionBonus = ability.evasionBonus || 0.5;
        this.log('info', 'Shadow Step active: +' + Math.round(this.evasionBonus * 100) + '% evasion for 2 turns.');
        if (root.RPGAudio) root.RPGAudio.shield();
      }
      if (this.state === STATE_COMBAT && this.combatTarget && !this.combatTarget.alive && this.enemies.every((e) => !e.alive)) {
        this.state = STATE_EXPLORING;
      }
      this.ui && this.ui.render(this);
    }

    useItem(itemId) {
      const p = this.player;
      if (!p) return;
      const inv = p.inventory.find((i) => i.id === itemId);
      if (!inv) return;
      const def = this.itemDefMap[itemId];
      if (!def) return;
      if (def.type === 'consumable') {
        if (def.effect && def.effect.type === 'heal_hp') {
          p.hp = Math.min(p.maxHp, p.hp + (def.effect.amount || 0));
          this.log('heal', 'Used ' + def.name + ' (+' + def.effect.amount + ' HP).');
        } else if (def.effect && def.effect.type === 'restore_mp') {
          p.mp = Math.min(p.maxMp, p.mp + (def.effect.amount || 0));
          this.log('heal', 'Used ' + def.name + ' (+' + def.effect.amount + ' MP).');
        }
        inv.count--;
        if (inv.count <= 0) p.inventory = p.inventory.filter((i) => i !== inv);
        if (root.RPGAudio) root.RPGAudio.potion();
        this.ui && this.ui.render(this);
      } else if (def.type === 'key' && def.keyTarget) {
        if (itemId === 'dragon_key') {
          p.hasDragonKey = true;
          this.log('quest', 'Dragon Key acquired! The boss chamber door can now be unlocked.');
          if (root.RPGAudio) root.RPGAudio.unlock();
          this.ui && this.ui.render(this);
        }
      } else if (def.type === 'weapon') {
        p.hasWeapon = def;
        this.log('info', 'Equipped ' + def.name + ' (+' + (def.statBonus.attack || 0) + ' ATK).');
        if (root.RPGAudio) root.RPGAudio.pickup();
        this.ui && this.ui.render(this);
      } else if (def.type === 'armor') {
        p.hasArmor = def;
        this.log('info', 'Equipped ' + def.name + ' (+' + (def.statBonus.defense || 0) + ' DEF).');
        if (root.RPGAudio) root.RPGAudio.pickup();
        this.ui && this.ui.render(this);
      }
    }

    openChest(gx, gy) {
      const idx = this.map[gy][gx];
      if (idx !== TILE_CHEST) return;
      this.map[gy][gx] = TILE_FLOOR;
      const drops = [
        { id: 'health_potion', count: 1 },
        { id: 'gold_coin', count: 10 }
      ];
      drops.forEach((d) => {
        this.player.inventory.push({ id: d.id, count: d.count });
      });
      if (this.player.gold !== undefined) this.player.gold += 10;
      this.log('item', 'You opened a chest and found gold + a health potion!');
      if (root.RPGAudio) root.RPGAudio.pickup();
      this.ui && this.ui.render(this);
    }

    tryUnlockDoor(gx, gy) {
      const idx = this.getTileAt(gx, gy);
      if (idx !== TILE_DOOR) return;
      if (this.doorUnlocked) {
        this.map[gy][gx] = TILE_FLOOR;
        this.log('info', 'The boss chamber door is open. You walk through.');
        if (root.RPGAudio) root.RPGAudio.unlock();
        return;
      }
      if (this.player.hasDragonKey) {
        this.doorUnlocked = true;
        this.map[gy][gx] = TILE_FLOOR;
        this.log('quest', 'You used the Dragon Key to unlock the boss chamber door!');
        if (root.RPGAudio) root.RPGAudio.unlock();
        this.ui && this.ui.showToast('Boss chamber unlocked!');
        this.ui && this.ui.render(this);
      } else {
        this.log('warning', 'The door is locked. You need the Dragon Key.');
        if (root.RPGAudio) root.RPGAudio.click();
      }
    }

    onDragonDefeated() {
      if (this.game.defeatedBoss) return;
      this.game.defeatedBoss = true;
      this.state = STATE_VICTORY;
      this.gainXp(500);
      this.player.gold += 200;
      this.log('quest', 'The Dragon Boss is defeated! The realm is saved.');
      if (root.RPGAudio) root.RPGAudio.victory();
      if (this.ui) {
        this.ui.showVictory();
        this.ui.log('quest', 'VICTORY! The Dragon\'s lair is free.');
      }
      if (this.onVictory) this.onVictory();
      this.ui && this.ui.render(this);
    }

    gameOver() {
      this.state = STATE_GAME_OVER;
      if (root.RPGAudio) root.RPGAudio.gameOver();
      if (this.ui) this.ui.showGameOver();
      if (this.onGameOver) this.onGameOver();
      this.ui && this.ui.render(this);
    }

    restartGame() {
      this.player = null;
      this.enemies = [];
      this.particles = [];
      this.started = false;
      this.state = STATE_EXPLORING;
      if (this.ui) this.ui.showStartScreen();
    }

    update(dt) {
      this.time += dt;
      if (this.player) {
        const tx = this.moveTarget.x * TILE + TILE / 2;
        const ty = this.moveTarget.y * TILE + TILE / 2;
        const speed = 14;
        this.pixelX += (tx - this.pixelX) * Math.min(1, dt * speed);
        this.pixelY += (ty - this.pixelY) * Math.min(1, dt * speed);
        const destX = this.moveTarget.x * TILE;
        const destY = this.moveTarget.y * TILE;
        if (Math.abs(this.pixelX - (destX + TILE / 2)) < 0.5 && Math.abs(this.pixelY - (destY + TILE / 2)) < 0.5) {
          this.player.gridX = this.moveTarget.x;
          this.player.gridY = this.moveTarget.y;
          this.pixelX = destX + TILE / 2;
          this.pixelY = destY + TILE / 2;
          this.animTimer = 0;
        }
      }
      this.animTimer += dt;
      this.playerFrame = Math.floor(this.animTimer * 8) % 4;
      this.updateParticles(dt);
      if (this.state === STATE_COMBAT) this.enemyTick(dt);
      if (this.state === STATE_EXPLORING && this.player && this.shieldTurns > 0) this.shieldTurns = Math.max(0, this.shieldTurns - dt * 0.5);
      if (this.player && this.evasionBonus > 0) this.evasionBonus = Math.max(0, this.evasionBonus - dt * 0.25);
      for (const id in this.player.abilityCooldowns) {
        if (this.player.abilityCooldowns[id] > 0) this.player.abilityCooldowns[id] = Math.max(0, this.player.abilityCooldowns[id] - dt);
      }
    }

    updateParticles(dt) {
      for (const p of this.particles) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.gravity || 0) * dt;
      }
      this.particles = this.particles.filter((p) => p.life > 0);
    }

    spawnParticles(x, y, color, count, speed, kind) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.4 + Math.random() * 0.8);
        this.particles.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 40,
          life: 0.3 + Math.random() * 0.4,
          maxLife: 0.7,
          color: color || '#ffffff',
          size: 2 + Math.random() * 4,
          kind: kind || 'spark'
        });
      }
    }

    render() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const W = this.canvas.width / (window.devicePixelRatio || 1);
      const H = this.canvas.height / (window.devicePixelRatio || 1);
      ctx.fillStyle = '#0b0910';
      ctx.fillRect(0, 0, W, H);

      const camX = Math.max(0, this.pixelX - W / 2);
      const camY = Math.max(0, this.pixelY - H / 2);

      if (this.state === STATE_EXPLORING && this.map && this.map.length) {
        const startCol = Math.max(0, Math.floor(camX / TILE) - 1);
        const endCol = Math.min(MAP_W - 1, Math.floor((camX + W) / TILE) + 1);
        const startRow = Math.max(0, Math.floor(camY / TILE) - 1);
        const endRow = Math.min(MAP_H - 1, Math.floor((camY + H) / TILE) + 1);

        for (let y = startRow; y <= endRow; y++) {
          for (let x = startCol; x <= endCol; x++) {
            if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) continue;
            const t = this.map[y][x];
            const px = x * TILE - camX;
            const py = y * TILE - camY;
            if (px < -TILE || py < -TILE || px > W || py > H) continue;
            if (t === TILE_WALL && window.RPGSprites) window.RPGSprites.drawStoneWall(ctx, px, py, TILE, TILE);
            else if (t === TILE_WATER && window.RPGSprites) window.RPGSprites.drawWater(ctx, px, py, TILE, TILE);
            else if (t === TILE_CHEST && window.RPGSprites) window.RPGSprites.drawChest(ctx, px, py, TILE, TILE, { open: false });
            else if (t === TILE_DOOR && window.RPGSprites) window.RPGSprites.drawDoor(ctx, px, py, TILE, TILE, { locked: !this.doorUnlocked, open: this.doorUnlocked });
            else if (window.RPGSprites) window.RPGSprites.drawGrass(ctx, px, py, TILE, TILE);
          }
        }
      }

      for (const e of this.enemies) {
        if (!e.alive) continue;
        const px = e.pixelX - camX - TILE / 2;
        const py = e.pixelY - camY - TILE / 2;
        if (px < -64 || py < -64 || px > W + 64 || py > H + 64) continue;
        const drawFn = window.RPGSprites && window.RPGSprites['draw' + (ENEMY_SPRITE[e.id] || 'Goblin')];
        if (drawFn) {
          const w = e.isBoss ? 64 : 32;
          const h = e.isBoss ? 64 : 32;
          drawFn.call(window.RPGSprites, ctx, px - (w - TILE) / 2, py - (h - TILE) / 2, w, h, { hitFlash: e.hitFlash });
        }
        if (e.hp < e.maxHp) {
          const barW = 28;
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(px - barW / 2, py - 34, barW, 4);
          ctx.fillStyle = '#e62e2e';
          ctx.fillRect(px - barW / 2, py - 34, barW * (e.hp / e.maxHp), 4);
        }
      }

      if (this.player) {
        const px = this.pixelX - camX - TILE / 2;
        const py = this.pixelY - camY - TILE / 2;
        if (window.RPGSprites) {
          const drawFn = window.RPGSprites['draw' + (this.player.classId === 'mage' ? 'Mage' : this.player.classId === 'rogue' ? 'Rogue' : 'Warrior')];
          if (drawFn) drawFn.call(window.RPGSprites, ctx, px, py, TILE, TILE, { facing: this.playerFacing, frame: this.playerFrame });
        }
      }

      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / 0.7);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - camX - p.size / 2, p.y - camY - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }

    loop(time) {
      const dt = Math.min(0.05, (time - this.lastTime) / 1000 || 0);
      this.lastTime = time;
      if (!this.paused) this.update(dt);
      this.render();
      if (this.ui && this.ui.render && this.started) this.ui.render(this);
      requestAnimationFrame(this.loop);
    }

    onKeyDown(e) {
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (this.state === STATE_DIALOGUE && this.ui) this.ui.hideDialogue();
        return;
      }
      if (this.state === STATE_DIALOGUE) return;

      const moveMap = {
        arrowup: [0, -1], w: [0, -1],
        arrowdown: [0, 1], s: [0, 1],
        arrowleft: [-1, 0], a: [-1, 0],
        arrowright: [1, 0], d: [1, 0]
      };
      if (moveMap[k]) {
        e.preventDefault();
        this.moveDirection(moveMap[k][0], moveMap[k][1]);
        return;
      }
      if (k === 'e') {
        e.preventDefault();
        this.interact();
      } else if (k === 'q') {
        e.preventDefault();
        this.useAbility(0);
      } else if (k >= '1' && k <= '3') {
        const idx = parseInt(k, 10) - 1;
        const item = this.player.inventory[idx];
        if (item) this.useItem(item.id);
      } else if (k === 'i') {
        if (this.ui) this.ui.toggleInventory();
      }
    }

    interact() {
      if (this.state !== STATE_EXPLORING) return;
      const tx = this.moveTarget.x;
      const ty = this.moveTarget.y;
      const facing = this.playerFacing;
      let gx = tx, gy = ty;
      if (facing === 'up') gy -= 1;
      else if (facing === 'down') gy += 1;
      else if (facing === 'left') gx -= 1;
      else gx += 1;
      const tile = this.getTileAt(gx, gy);
      if (tile === TILE_CHEST) this.openChest(gx, gy);
      else if (tile === TILE_DOOR) this.tryUnlockDoor(gx, gy);
      else if (tile === TILE_WALL || tile === TILE_WATER) {
        if (this.ui) this.ui.showToast('There is a ' + (tile === TILE_WALL ? 'wall' : 'water') + ' here.');
      }
    }
  }

  root.RPGEngine = RPGEngine;
})(typeof window !== 'undefined' ? window : globalThis);