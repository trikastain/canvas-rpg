/**
 * Narrative Progression System for Canvas RPG
 * Implements two-belt narrative structure, 12-game scene organization,
 * chapter progression across 100 chapters, belt transitions,
 * legacy/continuity mechanics, and end-game content hooks.
 *
 * Integrates with the existing RPGEngine via this.spec.narrativeProgression
 * and this.player.narrativeState.
 */

// ============================================================
// NARRATIVE PROGRESSION ENGINE INITIALIZATION
// ============================================================

/**
 * Called during RPGEngine.startGame() to initialize narrative state.
 * Must be called after this.player is set up.
 */
function initNarrativeProgression() {
  const spec = this.spec;

  // Initialize the two-belt narrative structure
  // Belt A: Primary story progression (chapter index)
  // Belt B: Thematic/qi progression (internal cultivation/state)
  this.narrativeProgression = {
    // Belt A: Chapter progression (1-100)
    beltA: {
      chapter: 1,           // Current chapter (1-100)
      scene: 1,             // Current scene within chapter (1-12)
      chapterProgress: 0,   // Progress within current chapter (0-100%)
      sceneGoals: [],       // Completed scene goals for this chapter
      chapterGoals: [],     // Completed chapter goals
    },
    // Belt B: Qi/Manifestation state (internal cultivation)
    beltB: {
      qiLevel: 1,           // Qi manifestation level (1-12, mirrors 12-section structure)
      qiManifestation: 0,   // Current qi manifestation percentage (0-100%)
      chapterCycle: 0,      // Number of complete chapter cycles completed
      spiritualScore: 0,    // Cumulative spiritual/karma score
    },
    // Shared state
    legacy: {
      // Legacy/continuity mechanics
      previousChaptersCleared: [],   // Chapters completed in previous playthroughs
      carriedForwardXP: 0,           // XP carried into new campaign
      inheritedAbilities: [],        // Abilities unlocked legacy-wise
      realmLegacy: {                 // Persistent world state
        territoriesClaimed: [],
        alliesGained: [],
        ancientSecrets: [],
      },
      // Continuity tracking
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
      finalConfrontationStage: 'none',  // none, preparing, climax, resolved
      epilogueStage: 'none',            // none, beginning, unfolding, completed
    },
    // Scene organization: 12 scenes per chapter, each with defined type
    sceneTypes: [
      'introduction',
      'exploration',
      'encounter',
      'puzzle',
      'dialogue',
      'combat_trial',
      'rest',
      'choice_point',
      'miniboss',
      'lore_reveal',
      'preparation',
      'boss_preparation',
    ],
    // Chapter metadata for all 100 chapters
    chapterMetadata: generateChapterMetadata(100),
  };

  // Initialize player narrative state if not already present
  if (!this.player.narrativeState) {
    this.player.narrativeState = {
      beltA: { ...this.narrativeProgression.beltA },
      beltB: { ...this.narrativeProgression.beltB },
      legacy: { ...this.narrativeProgression.legacy },
      endGame: { ...this.narrativeProgression.endGame },
    };
  }

  // Load legacy carry-forward if resuming
  if (this.narrativeProgression.legacy.previousChaptersCleared.length > 0) {
    applyLegacyCarryForward(this, this.narrativeProgression.legacy);
  }

  // Log narrative init
  this.log('narrative', 'Narrative progression initialized: Chapter ' +
    this.narrativeProgression.beltA.chapter + '-' + this.narrativeProgression.beltA.scene +
    ' | Qi Level ' + this.narrativeProgression.beltB.qiLevel);
}

/**
 * Generates metadata for all 100 chapters organized into 12 sections.
 * Each section contains ~8-9 chapters (100/12 ≈ 8.33).
 */
function generateChapterMetadata(totalChapters) {
  const metadata = [];
  const scenesPerChapter = 12;
  const sections = 12; // Also 12, mirroring the 12-game scene organization

  for (let c = 1; c <= totalChapters; c++) {
    // Determine section (1-12) based on chapter number
    // Section = ceil(chapter / chapterPerSection)
    const chapterPerSection = Math.ceil(totalChapters / sections);
    const section = Math.min(Math.ceil(c / chapterPerSection), sections);

    // Determine scene types for this chapter's 12 scenes
    // Each chapter has a progression of scene types, rotated based on chapter
    const rotatedSceneTypes = [...this.narrativeProgression.sceneTypes];
    // Rotate based on chapter for variety
    const rotateAmount = (c - 1) % 12;
    for (let i = 0; i < rotateAmount; i++) {
      const first = rotatedSceneTypes.shift();
      rotatedSceneTypes.push(first);
    }

    // Each chapter has a primary theme/tag
    const themeTags = getChapterThemeTags(c);

    // Chapter-specific goals
    const chapterGoals = generateChapterGoals(c);

    metadata.push({
      chapter: c,
      section,
      sceneTypes: rotatedSceneTypes, // 12 scene types in order
      themeTags,
      chapterGoals,
      // Completion triggers
      unlocks: [], // Items, areas, lore unlocks
      prerequisites: [], // Required belt B level, etc.
    });
  }

  return metadata;
}

/**
 * Returns theme tags for a given chapter number.
 */
function getChapterThemeTags(chapter) {
  const tagsMap = {
    1: [' Beginnings', 'Tutorial', 'Introduction'],
    2: ['Underground', 'Stealth', 'Escape'],
    3: ['Factions', 'Politics', 'Alliances'],
    4: ['Monastery', 'Training', 'Qi Cultivation'],
    5: ['Ruins', 'Lore', 'Ancient Secrets'],
    6: ['Conflict', 'Combat Trial', 'Proving Grounds'],
    7: ['Market', 'Commerce', 'Resources'],
    8: ['Siege', 'Assault', 'Breaking Point'],
    9: ['Tournament', 'Competition', 'Skill Test'],
    10: ['Descent', 'Deeper Levels', 'Escalation'],
    11: ['Climax', 'Final Confrontation', 'Resolution'],
    12: ['Epiphany', 'Transcendence', 'Ascension'],
    13: ['New Cycle', 'Refinement', 'Integration'],
    14: ['Scouting', 'Reconnaissance', 'Intelligence'],
    15: ['Negotiation', 'Diplomacy', 'Deals'],
    16: ['Temple', 'Sacred', 'Ritual'],
    17: ['Betrayal', 'Intrigue', 'Conspiracy'],
    18: ['Catacombs', 'Undead', 'Ancient Horror'],
    19: ['Transformation', 'Metamorphosis', 'Change'],
    20: ['Awakening', 'Power Surge', 'Qi Manifestation'],
    21: ['Convergence', 'All Forces', 'Climax Build'],
    22: ['Showdown', 'Ultimate Battle', 'Verdict'],
    23: ['Redemption', 'Forgiveness', 'Resolution'],
    24: ['Ascension', 'Transcendence', 'Beyond'],
    // ... continue pattern for 100 chapters
  };

  // Default/fallback tags
  if (tagsMap[chapter]) return tagsMap[chapter];
  // Generate recurring pattern
  const baseIndex = (chapter - 1) % 24;
  return [['Discovery', 'Challenge', 'Growth'][baseIndex % 3],
    ['Physical', 'Mental', 'Spiritual'][((baseIndex + 1) % 3)],
    ['Minor', 'Moderate', 'Major'][((baseIndex + 2) % 3)]];
}

/**
 * Generates chapter-specific goals for chapter c.
 */
function generateChapterGoals(c) {
  const baseGoals = [
    'Survive the scene',
    'Defeat or bypass enemies',
    'Find the key or path forward',
    'Make a meaningful choice',
    'Gain qi manifestation or lore insight',
    'Prepare for the next trial',
  ];
  // Return 3-4 goals specific to this chapter
  const goals = [];
  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    let goal;
    do {
      goal = baseGoals[i % baseGoals.length] + ' (' + c + ')';
    } while (seen.has(goal));
    seen.add(goal);
    goals.push(goal);
  }
  return goals;
}

// ============================================================
// BELT TRANSITION MECHANICS
// ============================================================

/**
 * Advances the narrative to the next scene.
 * Returns true if transition succeeded, false if chapter completed.
 */
function advanceScene() {
  const nap = this.narrativeProgression.beltA;
  const nbp = this.narrativeProgression.beltB;

  // Mark current scene goal as checked/completed based on player actions
  // (Goal completion is tracked via engine events)

  // Advance scene index
  nap.scene++;
  if (nap.scene > 12) {
    // Current chapter complete - advance to next chapter
    nap.scene = 1;
    nap.chapter++;
    nap.chapterProgress = 0;

    // Check for chapter completion (all 12 scenes goals met)
    if (chapterIsFullyCompleted(this)) {
      completeChapter(this);
    }
  }

  // Update belt B qi manifestation based on chapter progress
  updateQiManifestation(this);

  // Log transition
  this.log('narrative', 'Scene advanced to Chapter ' + nap.chapter + '-Scene ' + nap.scene);

  // Return whether chapter is still ongoing
  return nap.chapter <= 100;
}

/**
 * Checks if the current chapter has all scene goals completed.
 */
function chapterIsFullyCompleted(engine) {
  const nap = engine.narrativeProgression.beltA;
  // Check if all 12 scene goals have been met
  // In practice, this tracks objectives completed via engine.log('quest', ...)
  // For now, assume chapter complete when scene wraps past 12
  // Real implementation would check each scene's specific goals
  return nap.scene > 12 && nap.chapterProgress >= 100;
}

/**
 * Marks the current chapter's progress toward completion.
 * Called when chapter-scene objectives are met.
 */
function markChapterProgress(engine, percentage) {
  const nap = engine.narrativeProgression.beltA;
  nap.chapterProgress = Math.min(100, nap.chapterProgress + percentage);
  engine.log('narrative', 'Chapter progress: ' + nap.chapterProgress + '%');

  // If progress reaches 100%, trigger chapter completion check
  if (nap.chapterProgress >= 100) {
    // Full chapter completion check happens in advanceScene() wrap-around
  }
}

/**
 * Updates belt B qi manifestation based on chapter progress.
 * Belt B mirrors the 12-section structure, cycling qi levels 1-12
 * as chapters progress through the 12 scenes of each section.
 */
function updateQiManifestation(engine) {
  const nap = engine.narrativeProgression.beltA;
  const nbp = engine.narrativeProgression.beltB;

  // Calculate qi manifestation based on chapter/scene position
  // Total "position" = (chapter-1)*12 + (scene-1), ranging 0-1199 for 100 chapters x 12 scenes
  const totalScenes = (nap.chapter - 1) * 12 + (nap.scene - 1);
  const totalChapterScenes = 100 * 12; // 1200 total

  // Qi level advances at key milestones (every 100 scenes = ~8.33 chapters)
  const qiCycle = Math.floor(totalScenes / 100); // 0-11, maps to qiLevel 1-12
  nbp.qiLevel = Math.min(12, qiCycle + 1);

  // qiManifestation is the percentage within the current qi cycle
  const positionInCycle = totalScenes % 100;
  nbp.qiManifestation = Math.round((positionInCycle / 100) * 100);

  // Additional qi gain from combat, choices, etc. modifies the manifestation %
  // This is where legacy/carry-forward XP can boost qi

  engine.log('narrative', 'Qi Level ' + nbp.qiLevel + ' Manifestation ' + nbp.qiManifestation + '%');
}

/**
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

/**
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
    // Store the benefit for UI display
    if (!player.qiBenefits) player.qiBenefits = [];
    player.qiBenefits.push(benefit);
  });
}

// ============================================================
// LEGACCY/CONTINUITY MECHANICS
// ============================================================

/**
 * Apply legacy carry-forward when starting a new campaign or resuming.
 * Transfers progress from previous playthroughs.
 */
function applyLegacyCarryForward(engine, legacyState) {
  const nap = engine.narrativeProgression.beltA;
  const nbp = engine.narrativeProgression.beltB;

  // If resuming from a saved point, restore from legacy state
  if (legacyState.lastSavedChapter > 0) {
    nap.chapter = legacyState.lastSavedChapter;
    nap.scene = legacyState.lastSavedScene;
    nap.chapterProgress = legacyState.chapterProgressSaved || 0;
    nbp.qiLevel = legacyState.qiLevelSaved || 1;
    nbp.qiManifestation = legacyState.qiManifestationSaved || 0;
    nbp.chapterCycle = legacyState.chapterCycleSaved || 0;

    // Restore carried-forward XP - boost starting qi manifestation
    nap.chapterProgress = Math.min(100, nap.chapterProgress + legacyState.carriedForwardXP / 5);
    nbp.qiManifestation = Math.min(100, nbp.qiManifestation + legacyState.carriedForwardXP / 2);

    engine.log('narrative', 'Legacy carry-forward applied: Chapter ' + nap.chapter +
      ', Qi Level ' + nbp.qiLevel);
    return;
  }

  // New campaign with legacy unlocks from previous completions
    const previouslyCleared = legacyState.previousChaptersCleared || [];

    // Grant inherited abilities based on chapters cleared
    if (previouslyCleared.length > 0) {
      const abilityUnlocks = calculateInheritedAbilities(previouslyCleared);
      engine.log('narrative', 'Inherited abilities from ' + previouslyCleared.length + ' cleared chapters:');
      abilityUnlocks.forEach((a) => engine.log('narrative', '  - ' + a));

      // Apply inherited abilities as mechanical bonuses
      applyInheritedAbilities(engine, abilityUnlocks);
      player.inheritedAbilities = abilityUnlocks;
      legacyState.inheritedAbilities = abilityUnlocks;
    }

    // Grant territory/ally bonuses and apply realm legacy effects
    const territories = legacyState.realmLegacy ? legacyState.realmLegacy.territoriesClaimed : [];
    const allies = legacyState.realmLegacy ? legacyState.realmLegacy.alliesGained : [];
    const secrets = legacyState.realmLegacy ? legacyState.realmLegacy.ancientSecrets : [];
    if (territories.length > 0 || allies.length > 0 || secrets.length > 0) {
      engine.log('narrative', 'Legacy carry-forward: ' + territories.length + ' territories, ' + allies.length + ' allies, ' + secrets.length + ' secrets');
      // Apply territory benefits (increased gold, starting items, etc.)
      engine.game.legacyTerritories = territories;
      // Apply ally bonuses (starting gold, reputation, etc.)
      if (allies.length > 0) {
        engine.game.legacyAllies = allies;
        // Grant starting gold for each legacy ally
        if (engine.player) {
          engine.player.gold = (engine.player.gold || 0) + allies.length * 50;
        }
      }
      // Apply ancient secrets unlocks
      engine.game.ancientSecrets = secrets;
      // Unlock corresponding abilities in the ability pool
      unlockLegacyAbilities(secrets);
    }
  }

/**
 * Calculates inherited abilities based on which chapters were cleared.
 * Chapters in later sections/qi levels grant more powerful abilities.
 */
function calculateInheritedAbilities(clearedChapters) {
  const inherited = [];

  clearedChapters.forEach((c) => {
    // Later chapters grant more powerful abilities
    const powerScale = Math.min(3, Math.ceil(c / 25)); // 1-3 based on chapter tier
    const abilityTier = powerScale;

    // Grant abilities themed to the chapter's section
    const sectionAbilities = getSectionAbilities(c);
    if (sectionAbilities) {
      // Grant 1 ability per 25 chapters cleared, scaled by tier
      const count = Math.min(abilityTier, 1);
      for (let i = 0; i < count; i++) {
        inherited.push({
          chapter: c,
          ability: sectionAbilities[i % sectionAbilities.length],
          tier: abilityTier,
        });
      }
    }
  });

  // Deduplicate while preserving order
  const seen = new Set();
  return inherited.filter((a) => {
    const key = a.ability + ':' + a.tier;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
;// Apply inherited abilities as mechanical bonuses to the player engine
function applyInheritedAbilities(engine, abilityUnlocks) {
  const player = engine.player;
  if (!player) return;
  for (const unlock of abilityUnlocks) {
    const { ability, tier } = unlock;
    // Grant passive bonuses based on ability tier
    switch (tier) {
      case 1:
        // Basic bonus - +5% to relevant stat
        if (!player.legacyBonuses) player.legacyBonuses = {};
        player.legacyBonuses.basic = (player.legacyBonuses.basic || 0) + 5;
        break;
      case 2:
        // Medium bonus - +10% to relevant stat
        if (!player.legacyBonuses) player.legacyBonuses = {};
        player.legacyBonuses.medium = (player.legacyBonuses.medium || 0) + 10;
        break;
      case 3:
        // Major bonus - +20% to relevant stat or special ability
        if (!player.legacyBonuses) player.legacyBonuses = {};
        player.legacyBonuses.major = (player.legacyBonuses.major || 0) + 20;
        break;
    }
    engine.log('narrative', 'Inherited ability unlocked: ' + ability + ' (Tier ' + tier + ')');
  }
}

function unlockLegacyAbilities(secrets) {
  // Map ancient secrets to ability unlocks
  const secretAbilityMap = {
    'Basic Faction Lore': 'Basic Meditation',
    'Map Section A': 'Map Awareness',
    'Fire Rune': 'Fireball',
    'Qi Circuit Diagram': 'Qi Shield',
    'Ancient Language Phrase': 'Ancient Lore',
    'Combat Pattern': 'Combat Focus',
    'Merchant Circuit': 'Gold Finding',
    'Siege Engraving': 'Siegebreaker',
    'Tournament Trophy': 'Tournament Skill',
    'Descent Map': 'Descent Navigation',
    'Final Blow Technique': 'Final Strike',
    'Transcendent Code': 'Transcendent Power',
  };

  // Grant abilities based on unlocked secrets
  if (typeof window !== 'undefined' && window.RPGEngine) {
    const game = window.RPGEngine.game;
    if (game) {
      if (!game.legacyAbilities) game.legacyAbilities = [];
      secrets.forEach((secret) => {
        const ability = secretAbilityMap[secret];
        if (ability && !game.legacyAbilities.includes(ability)) {
          game.legacyAbilities.push(ability);
          engine.log('narrative', 'Legacy ability unlocked from secret: ' + ability);
        }
      });
    }
  }
}

/** Returns abilities themed to the chapter's section (1-12). */
function applyInheritedAbilities(engine, abilityUnlocks) {
  const player = engine.player;
  if (!player) return;

  for (const unlock of abilityUnlocks) {
    const { ability, tier } = unlock;
    // Grant passive bonuses based on ability tier
    switch (tier) {
      case 1:
        // Basic bonus - +5% to relevant stat
        if (!player.legacyBonuses) player.legacyBonuses = {};
        player.legacyBonuses.basic = (player.legacyBonuses.basic || 0) + 5;
        break;
      case 2:
        // Medium bonus - +10% to relevant stat
        if (!player.legacyBonuses) player.legacyBonuses = {};
        player.legacyBonuses.medium = (player.legacyBonuses.medium || 0) + 10;
        break;
      case 3:
        // Major bonus - +20% to relevant stat or special ability
        if (!player.legacyBonuses) player.legacyBonuses = {};
        player.legacyBonuses.major = (player.legacyBonuses.major || 0) + 20;
        break;
    }
    engine.log('narrative', 'Inherited ability unlocked: ' + ability + ' (Tier ' + tier + ')');
  }
}

// Unlock legacy abilities from ancient secrets
function unlockLegacyAbilities(secrets) {
  // Map ancient secrets to ability unlocks
  const secretAbilityMap = {
    'Basic Faction Lore': 'Basic Meditation',
    'Map Section A': 'Map Awareness',
    'Fire Rune': 'Fireball',
    'Qi Circuit Diagram': 'Qi Shield',
    'Ancient Language Phrase': 'Ancient Lore',
    'Combat Pattern': 'Combat Focus',
    'Merchant Circuit': 'Gold Finding',
    'Siege Engraving': 'Siegebreaker',
    'Tournament Trophy': 'Tournament Skill',
    'Descent Map': 'Descent Navigation',
    'Final Blow Technique': 'Final Strike',
    'Transcendent Code': 'Transcendent Power',
  };

  // Grant abilities based on unlocked secrets
  if (typeof window !== 'undefined' && window.RPGEngine) {
    const game = window.RPGEngine.game;
    if (game) {
      if (!game.legacyAbilities) game.legacyAbilities = [];
      secrets.forEach((secret) => {
        const ability = secretAbilityMap[secret];
        if (ability && !game.legacyAbilities.includes(ability)) {
          game.legacyAbilities.push(ability);
          engine.log('narrative', 'Legacy ability unlocked from secret: ' + ability);
        }
      });
    }
  }
}

/** Returns abilities themed to the chapter's section (1-12).
*/

/**
 * Returns abilities themed to the chapter's section (1-12).
 */
function getSectionAbilities(chapter) {
  const section = Math.min(Math.ceil(chapter / 25), 12); // chapters 1-25 → section 1, etc.

  const sectionAbilitiesMap = {
    1: ['Basic Meditation', 'Map Awareness'],
    2: ['Stealth Movement', 'Shadow Walk'],
    3: ['Fireball', 'Elemental Ward'],
    4: ['Qi Shield', 'Damage Absorption'],
    5: ['Ancient Lore', 'Secret Discovery'],
    6: ['Combat Focus', 'Critical Hits'],
    7: ['Gold Finding', 'Treasure Sense'],
    8: ['Siegebreaker', 'Door Breach'],
    9: ['Tournament Skill', 'Ranked Combat'],
    10: ['Descent Navigation', 'Deep Mapping'],
    11: ['Final Strike', 'Finishing Move'],
    12: ['Transcendent Power', 'Ultimate Ability'],
  };

  return sectionAbilitiesMap[section] || ['Legacy Boost'];
}

// ============================================================
// CHAPTER PROGRESSION & END-GAME HOOKS
// ============================================================

/**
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
  // Each chapter completion advances qi by half a step (round up at even chapters)
  if (nap.chapter % 2 === 0) {
    // Even chapters grant a qi level advance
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
  if (nap.chapter >= 101) {
    triggerEndGame(engine);
  }
}

/**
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

/**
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
  if (nbp.qiLevel >= 12 && nap.chapter >= 101) {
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

/**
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

  engine.log('narrative', 'End-game hooks unlocked:' );
    engine.log('narrative', '  New Game+: ' + (engine.gamePlusAvailable ? 'YES' : 'NO'));
  engine.log('narrative', '  Qi Transcendence: ' + (engine.qiTranscendence ? 'YES' : 'NO'));
  engine.log('narrative', '  Legacy Realm: ' + (engine.legacyRealmUnlocked ? 'YES' : 'NO'));
  engine.log('narrative', '  Ancient Secrets: ' + (engine.ancientSecretsUnlocked ? 'YES' : 'NO'));
  engine.log('narrative', '  Epilogue: ' + (engine.epilogueAvailable ? 'YES' : 'NO'));
}

/**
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
  // For now, store in engine's internal state and/or localStorage if browser-based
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

/**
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

// ============================================================
// INTEGRATION WITH RPGENGINE
// ============================================================

/**
 * Hook: Called by RPGEngine when player gains XP.
 * Also advances narrative progression where appropriate.
 */
function onPlayerGainXp(amount) {
  // Could advance chapter progress or qi manifestation based on XP gain
  // For now, just log
  this.log('narrative', 'XP gained: +' + amount + '. Total XP: ' + this.player.xp);
}

/**
 * Hook: Called when a quest objective is completed.
 * Can trigger chapter scene goal completion, belt transitions, etc.
 */
function onQuestObjectiveCompleted(objectiveId) {
  // Map quest objectives to chapter scene goals
  // This bridges the existing quest system with the narrative progression
  const nap = this.narrativeProgression.beltA;

  // Mark chapter progress based on objective type
  if (objectiveId.includes('key') || objectiveId.includes('dragon')) {
    markChapterProgress(this, 25); // Key objectives advance progress 25%
  }
  if (objectiveId.includes('boss') || objectiveId.includes('defeat') || objectiveId.includes('monster')) {
    markChapterProgress(this, 10); // Boss/monster-related objectives advance progress 10%
  }
  if (objectiveId.includes('puzzle') || objectiveId.includes('riddle')) {
    markChapterProgress(this, 15); // Puzzle objectives advance progress 15%
  }
  if (objectiveId.includes('explore') || objectiveId.includes('discover')) {
    markChapterProgress(this, 10); // Exploration objectives advance progress 10%
  }
  if (objectiveId.includes('talk') || objectiveId.includes('dialogue') || objectiveId.includes('converse')) {
    markChapterProgress(this, 5); // Dialogue objectives advance progress 5%
  }
}

// Export integration functions for the engine to consume
// These are called from RPGEngine at appropriate points

// End of narrative_progression.js