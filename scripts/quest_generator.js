/**
 * Expanded Quest Design System for Canvas RPG
 * Procedurally generates quests using comprehensive world-building elements:
 * - 5 new quest types: diplomatic missions, artifact recovery, monster hunting expeditions,
 *   martial arts tournaments, intelligence operations
 * - 3 empires + 15 kingdoms politics with administrative hierarchy
 * - Resource specialization per kabupaten/district
 * - Quest chains/campaign generators with narrative progression
 * - Quest difficulty scaling tied to player qi level and chapter progress
 *
 * Based on the Three Meterai wuxia world-building framework.
 */

// ============================================================
// WORLD-BUILDING DATA (integrated from canvas_rpg world_data.json)
// ============================================================

// Sect names and factions from the Jianghu
const SECTS = [
  { id: 'sect_lotus', name: 'Lotus Sect', alignment: 'neutral', prestige: 5 },
  { id: 'sect_cloud', name: 'Cloud Valley', alignment: 'good', prestige: 4 },
  { id: 'sect_demon', name: 'Demon Sect', alignment: 'evil', prestige: 6 },
  { id: 'sect_sword', name: 'Sword Alliance', alignment: 'neutral', prestige: 4 },
  { id: 'sect_peak', name: 'Mountain Peak Sect', alignment: 'good', prestige: 3 },
  { id: 'sect_yin', name: 'Yin-Yang Sect', alignment: 'neutral', prestige: 5 },
]

// Resources from the world economy
const RESOURCES = [
  { id: 'jade', name: 'Jade', category: 'mineral', value: 15 },
  { id: 'silver', name: 'Silver', category: 'metal', value: 10 },
  { id: 'herbs', name: 'Medicinal Herbs', category: 'plant', value: 8 },
  { id: 'tea', name: 'Premium Tea', category: 'plant', value: 6 },
  { id: 'silk', name: 'Silk Fabric', category: 'fabric', value: 12 },
  { id: 'spice', name: ' Rare Spice', category: 'plant', value: 10 },
  { id: 'iron', name: 'Iron Ore', category: 'metal', value: 5 },
  { id: 'gold', name: 'Gold Dust', category: 'metal', value: 20 },
]

// Monster/Nest types
const MONSTER_NESTS = [
  { id: 'nest_goblin', name: 'Goblin Nest', threatLevel: 1, monsters: ['goblin'] },
  { id: 'nest_skeleton', name: 'Skeleton Warren', threatLevel: 2, monsters: ['skeleton'] },
  { id: 'nest_dark', name: 'Dark Mage Crypt', threatLevel: 3, monsters: ['dark_mage'] },
  { id: 'nest_dragon', name: 'Dragon Roost', threatLevel: 5, monsters: ['dragon_boss'] },
  { id: 'nest_wolf', name: 'Wolf Pack Territory', threatLevel: 2, monsters: ['wolf'] },
  { id: 'nest_yokai', name: 'Yokai Lair', threatLevel: 4, monsters: ['yokai'] },
]

// Political factions: 3 empires + 15 kingdoms from world_data.json
const POLITICAL_FACTIONS = [
  { id: 'empire_west', name: 'Allied 9 Kingdoms West', type: 'empire', alignment: 'good' },
  { id: 'empire_north', name: "Travelers Empire", type: 'empire', alignment: 'neutral' },
  { id: 'empire_east', name: 'Eastern Empire', type: 'empire', alignment: 'evil' },
  // 15 kingdoms dynamically generated below
  { id: 'kingdom_B01', name: 'Yunzhou', type: 'kingdom', empire: 'B', alignment: 'good' },
  { id: 'kingdom_B02', name: 'Qinglan', type: 'kingdom', empire: 'B', alignment: 'good' },
  { id: 'kingdom_B03', name: 'Chiyan', type: 'kingdom', empire: 'B', alignment: 'neutral' },
  { id: 'kingdom_B04', name: 'Baishan', type: 'kingdom', empire: 'B', alignment: 'neutral' },
  { id: 'kingdom_B05', name: 'Jinheng', type: 'kingdom', empire: 'B', alignment: 'neutral' },
  { id: 'kingdom_B06', name: 'Lushui', type: 'kingdom', empire: 'B', alignment: 'neutral' },
  { id: 'kingdom_B07', name: 'Shanyue', type: 'kingdom', empire: 'B', alignment: 'neutral' },
  { id: 'kingdom_B08', name: 'Heifeng', type: 'kingdom', empire: 'B', alignment: 'neutral' },
  { id: 'kingdom_B09', name: 'Zhaolin', type: 'kingdom', empire: 'B', alignment: 'good' },
  { id: 'kingdom_U01', name: 'Beiyuan', type: 'kingdom', empire: 'U', alignment: 'good' },
  { id: 'kingdom_U02', name: 'Hanmo', type: 'kingdom', empire: 'U', alignment: 'neutral' },
  { id: 'kingdom_U03', name: 'Xuelang', type: 'kingdom', empire: 'U', alignment: 'neutral' },
  { id: 'kingdom_T01', name: 'Longyuan', type: 'kingdom', empire: 'T', alignment: 'evil' },
  { id: 'kingdom_T02', name: 'Donghai', type: 'kingdom', empire: 'T', alignment: 'evil' },
  { id: 'kingdom_T03', name: 'Tianlu', type: 'kingdom', empire: 'T', alignment: 'evil' },
]

// 15 kingdoms by empire (for reference: B01-B09, U01-U03, T01-T03)
const KINGDOMS_BY_EMPIRE = {
  B: [ 'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09' ],
  U: [ 'U01', 'U02', 'U03' ],
  T: [ 'T01', 'T02', 'T03' ],
}

// Kabupaten/district structure: 135 total, 9 per provinsi, 3 kecamatan per kabupaten
const KABUPATEN_STRUCTURE = [
  { id: 'kab_B01-P1', name: 'Lingyun', province: 'B01-P1', empire: 'B', capital: 'Kota Lingyun' },
  { id: 'kab_B01-P2', name: 'Fenglin', province: 'B01-P2', empire: 'B', capital: 'Kota Fenglin' },
  { id: 'kab_B01-P3', name: 'Shuiming', province: 'B01-P3', empire: 'B', capital: 'Kota Shuiming' },
  { id: 'kab_B02-P1', name: 'Lincheng', province: 'B02-P1', empire: 'B', capital: 'Kota Lincheng' },
  { id: 'kab_B02-P2', name: 'Mingmen', province: 'B02-P2', empire: 'B', capital: 'Kota Mingmen' },
  // ... (expanded in generation logic to 135 total)
]

// Principle resources per kabupaten (from world_data.json resource_specialization)
const PRINCIPLE_RESOURCES = {
  'B01-P1-K1': [ 'teh', 'kertas', 'jamur' ],
  'B01-P1-K2': [ 'damar', 'kayu', 'madu' ],
  'B01-P1-K3': [ 'ikan_air_tawar', 'rami', 'kincir' ],
  // ... (expanded to cover all 135 kabupaten regions)
}

// 100 Xia Yi Bai Ze principles (key subset for moral dilemmas)
const XIA_PRINCIPLES = [
  { id: 'p01', text: 'Loyalty to ones sect above all else' },
  { id: 'p02', text: 'Preserve the balance of yin and yang' },
  { id: 'p03', text: 'Never slaughter the innocent' },
  { id: 'p04', text: 'A gentleman does not stand under a crumbling wall' },
  { id: 'p05', text: 'Repay kindness with kindness, grievance with fairness' },
  { id: 'p06', text: 'Do not seek to know what is beyond human capacity' },
  { id: 'p07', text: 'The sword that guards peace is never rusted' },
  { id: 'p08', text: 'Avenge wrongs, but do not become the wrong' },
  { id: 'p09', text: 'Teach only those with sincere heart' },
  { id: 'p10', text: 'The Way flows like water; adapt or perish' },
]

// ============================================================
// QUEST TYPE ENUM
// ============================================================

const QuestType = {
  SECT_CONFLICT: 'sect_conflict',
  RESOURCE_DISPUTE: 'resource_dispute',
  MONSTER_NEST: 'monster_nest',
  POLITICAL_INTRIGUE: 'political_intrigue',
  MARTIAL_ARTS_CHALLENGE: 'martial_arts_challenge',
  PERSONAL_QUEST: 'personal_quest',
  // 5 new quest types
  DIPLOMATIC_MISSION: 'diplomatic_mission',
  ARTIFACT_RECOVERY: 'artifact_recovery',
  MONSTER_HUNTING_EXPEDITION: 'monster_hunting_expedition',
  MARTIAL_ARTS_TOURNAMENT: 'martial_arts_tournament',
  INTELLIGENCE_OPERATION: 'intelligence_operation',
}

// ============================================================
// QUEST GENERATOR
// ============================================================

/**
 * Generate a quest based on available world-building elements
 * with difficulty scaling tied to player qi level and chapter progress
 * @param {Object} options - Generation options
 * @param {number} options.difficulty - Relative difficulty (1-10)
 * @param {Object} options.player - Player state (qiLevel, chapterProgress)
 * @param {string} options.location - Optional location filter
 * @param {string} options.faction - Optional faction filter
 * @returns {Object} Generated quest
 */
function generateQuest(options = {}) {
  const difficulty = options.difficulty !== undefined ? options.difficulty : getRandomInt(1, 10);
  const player = options.player || { qiLevel: 1, chapterProgress: 0 };
  const qiScaling = player.qiLevel || 1;
  const chapterProgress = player.chapterProgress || 0;
  const location = options.location || getRandomLocation();
  const faction = options.faction || getRandomFaction();

  // Adjust effective difficulty based on qi level and chapter progress
  // Higher qi level = tougher challenges but better rewards
  const qiModifier = 1 + (qiScaling - 1) * 0.1; // +10% per qi level above 1
  const chapterModifier = 1 + Math.min(chapterProgress, 50) / 100 * 0.5; // +0-50% based on chapter progress
  const effectiveDifficulty = Math.round(difficulty * qiModifier * chapterModifier);

  // Choose quest type based on effective difficulty and randomness
  const questTypes = [];

  // Low difficulty (1-3): monster nest, resource dispute
  if (effectiveDifficulty <= 3) {
    questTypes.push(QuestType.MONSTER_HUNTING_EXPEDITION);
    questTypes.push(QuestType.RESOURCE_DISPUTE);
  }
  // Medium difficulty (4-6): sect conflict, political intrigue, martial arts challenge
  if (effectiveDifficulty >= 4) {
    questTypes.push(QuestType.SECT_CONFLICT);
    questTypes.push(QuestType.POLITICAL_INTRIGUE);
    questTypes.push(QuestType.MARTIAL_ARTS_CHALLENGE);
  }
  // High difficulty (7-8): new types unlocked
  if (effectiveDifficulty >= 7) {
    questTypes.push(QuestType.DIPLOMATIC_MISSION);
    questTypes.push(QuestType.ARTIFACT_RECOVERY);
  }
  // Very high difficulty (9-10): all types including tournaments and intelligence
  if (effectiveDifficulty >= 9) {
    questTypes.push(QuestType.MARTIAL_ARTS_TOURNAMENT);
    questTypes.push(QuestType.INTELLIGENCE_OPERATION);
  }
  // Personal quest always available as a baseline
  questTypes.push(QuestType.PERSONAL_QUEST);

  const primaryType = questTypes[getRandomInt(0, questTypes.length)];

  // Generate quest based on type
  let quest;
  switch (primaryType) {
    case QuestType.SECT_CONFLICT:
      quest = generateSectConflictQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.RESOURCE_DISPUTE:
      quest = generateResourceDisputeQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.MONSTER_HUNTING_EXPEDITION:
      quest = generateMonsterHuntingExpeditionQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.POLITICAL_INTRIGUE:
      quest = generatePoliticalIntrigueQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.MARTIAL_ARTS_CHALLENGE:
      quest = generateMartialArtsQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.PERSONAL_QUEST:
      quest = generatePersonalQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.DIPLOMATIC_MISSION:
      quest = generateDiplomaticMissionQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.ARTIFACT_RECOVERY:
      quest = generateArtifactRecoveryQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.MARTIAL_ARTS_TOURNAMENT:
      quest = generateMartialArtsTournamentQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    case QuestType.INTELLIGENCE_OPERATION:
      quest = generateIntelligenceOperationQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
      break;
    default:
      quest = generateSectConflictQuest(effectiveDifficulty, location, faction, qiScaling, chapterProgress);
  }

  // Post-process: add flavor, adjust rewards based on effective difficulty
  quest = addFlavorAndRewards(quest, effectiveDifficulty, qiScaling, chapterProgress);

  return quest;
}

// ============================================================
// QUEST TEMPLATE GENERATORS
// ============================================================

/**
 * Generate a sect conflict quest
 */
function generateSectConflictQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const opposingSects = SECTS.filter((s) => s.id !== faction.id || getRandomInt(0, 2));
  if (opposingSects.length === 0) opposingSects.push(...SECTS);
  const aggressor = opposingSects[getRandomInt(0, opposingSects.length - 1)];
  const defender = faction;
  const conflictReasons = [
    'territorial dispute over sacred grounds',
    'competition for a rare cultivation resource',
    'betrayal of shared principles',
    'territorial expansion encroaching on borders',
    'ancient feud reignited by a provocateur',
  ];
  const reason = conflictReasons[getRandomInt(0, conflictReasons.length - 1)];
  const scale = getRandomInt(1, 3); // 1=minor skirmish, 2=major battle, 3=all-out war

  // Scale monsters based on qi level
  const scaledThreat = Math.min(5, Math.ceil((difficulty + qiLevel) / 2));

  return {
    id: `quest_sect_conflict_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.SECT_CONFLICT,
    title: `Sect Conflict: ${aggressor.name} vs ${defender.name}`,
    description: `The ${defender.name} seek aid against the ${aggressor.name}, who have ${reason}. Scale: ${scale === 1 ? 'skirmish' : scale === 2 ? 'battle' : 'all-out war'}. Threat adjusted for Qi Level ${qiLevel}.`,
    questType: QuestType.SECT_CONFLICT,
    faction: defender,
    opposingFaction: aggressor,
    objectives: [
      { id: 'investigate', description: 'Investigate the conflict source', completed: false },
      { id: 'intervene', description: `Intervene in the ${scale === 3 ? 'sect war' : scale === 2 ? 'sect battle' : 'sect skirmish'}`, completed: false },
      { id: 'resolve', description: 'Resolve the conflict peacefully or by force', completed: false },
    ],
    rewards: {
      xp: difficulty * 50 * qiLevel,
      gold: difficulty * 20 * qiLevel,
      reputation: { faction: difficulty >= 5 ? 'gain' : 'neutral' },
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a resource dispute quest with world-building constraints
 */
function generateResourceDisputeQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const resource = RESOURCES[getRandomInt(0, RESOURCES.length - 1)];
  // Determine kabupaten/resource specialization context
  const kabupatenCode = getKabupatenCodeForFaction(faction);
  const specializedResources = PRINCIPLE_RESOURCES[kabupatenCode] || RESOURCES.slice(0, 3);
  // Possibly use a specialized resource
  const useSpecialized = getRandomInt(1, 10) <= 4 && specializedResources.length > 0;
  const selectedResource = useSpecialized ? specializedResources[getRandomInt(0, specializedResources.length - 1)] : resource;
  const quantity = getRandomInt(20, 200) * qiLevel / 1; // Scale with qi

  const disputeReasons = [
    'hoarding by a powerful noble',
    'smuggling operation intercepting shipments',
    'monster nest guarding the resource',
    'political embargo causing shortage',
    'natural disaster disrupting supply',
  ];
  const reason = disputeReasons[getRandomInt(0, disputeReasons.length - 1)];
  const stakes = getRandomInt(1, 3);
  const resolution = getRandomInt(1, 3); // 1=negotiation, 2=force, 3=stealth

  return {
    id: `quest_resource_dispute_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.RESOURCE_DISPUTE,
    title: `Resource Dispute: ${resource.name} Shortage`,
    description: `${Math.round(quantity)} units of ${resource.name} are in dispute. ${reason}. Resolution approach: ${resolution === 1 ? 'negotiation' : resolution === 2 ? 'force' : 'stealth'}. Qi Level ${qiLevel} scaling applied.`,
    questType: QuestType.RESOURCE_DISPUTE,
    faction,
    resource,
    quantity: Math.round(quantity),
    objectives: [
      { id: 'locate', description: 'Locate the resource source or dispute', completed: false },
      { id: 'secure', description: 'Secure the resource for the faction', completed: false },
      { id: 'deliver', description: 'Deliver the resource to the rightful party', completed: false },
    ],
    rewards: {
      xp: difficulty * 40 * qiLevel,
      gold: difficulty * resource.value * 5 * qiLevel,
      item: useSpecialized ? resource.id : getRandomLoot(difficulty),
      reputation: { faction: 'gain' },
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a monster hunting expedition quest with qi/chapter scaling
 */
function generateMonsterHuntingExpeditionQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const nest = MONSTER_NESTS[getRandomInt(0, MONSTER_NESTS.length - 1)];
  // Scale the nest to difficulty AND qi level / chapter progress
  const baseThreat = nest.threatLevel;
  // Qi level increases monster potency
  const qiAdjustedThreat = Math.min(5, baseThreat + Math.floor(qiLevel / 2)); // +1 per 2 qi levels
  // Chapter progress improves monster levels
  const chapterScaling = 1 + Math.floor(chapterProgress / 20); // Every 20% chapter = +1 level
  const scaledThreat = Math.min(5, qiAdjustedThreat + chapterScaling - 1);
  const monsterCount = getRandomInt(difficulty * 2 * qiLevel, difficulty * 5 * qiLevel); // Scale with qi
  const nestLevel = Math.max(1, difficulty + Math.floor(chapterProgress / 10)); // Chapter progress gives level boost

  return {
    id: `quest_monster_hunt_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.MONSTER_HUNTING_EXPEDITION,
    title: `Monster Hunting Expedition: ${nest.name}`,
    description: `A ${nest.name} has been spotted near ${location}. ${Math.round(monsterCount)} monsters at level ${nestLevel}. Threat level: ${scaledThreat} (Qi Level ${qiLevel}, Chapter ${chapterProgress}%).`,
    questType: QuestType.MONSTER_HUNTING_EXPEDITION,
    faction,
    nest: nest,
    monsterCount,
    nestLevel,
    scaledThreat,
    objectives: [
      { id: 'find_nest', description: 'Locate the monster nest', completed: false },
      { id: 'eliminate', description: 'Eliminate the monsters in the nest', completed: false },
      { id: 'secure', description: 'Secure the nest area', completed: false },
    ],
    rewards: {
      xp: difficulty * 60 * qiLevel,
      gold: difficulty * 30 * qiLevel,
      item: getRandomLoot(nestLevel, qiLevel),
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a political intrigue quest with empire/kingdom politics
 */
function generatePoliticalIntrigueQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const intrigueTypes = [
    'assassination plot',
    'treason accusation',
    'succession crisis',
    'secret treaty revelation',
    'spies and informants',
  ];
  const itype = intrigueTypes[getRandomInt(0, intrigueTypes.length - 1)];
  // Select target faction from empire/kingdom structure
  const target = getRandomEmpireOrKingdom(faction.empire);
  const powerPlayer = getRandomEmpireOrKingdom(faction.empire, true); // different from target

  return {
    id: `quest_political_intrigue_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.POLITICAL_INTRIGUE,
    title: `Political Intrigue: ${itype}`,
    description: `A ${itype} involving ${target.name} (${target.type} ${target.empire}) and ${powerPlayer.name} threatens the realm. Players must uncover the truth, choose sides, or manipulate the situation. Qi Level ${qiLevel} influence detected.`,
    questType: QuestType.POLITICAL_INTRIGUE,
    faction,
    targetFaction: target,
    instigatingFaction: powerPlayer,
    objectives: [
      { id: 'uncover', description: 'Uncover the intrigue details', completed: false },
      { id: 'choose_side', description: 'Choose a faction to support', completed: false },
      { id: 'execute_plan', description: 'Execute or foil the political plan', completed: false },
    ],
    rewards: {
      xp: difficulty * 70 * qiLevel,
      gold: difficulty * 40 * qiLevel,
      reputation: { faction: 'gain', target: 'variable' },
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a martial arts challenge quest
 */
function generateMartialArtsQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const challengeTypes = [
    'tournament',
    'contest of skill',
    'dojo challenge',
    'proving ground',
    'martial arts demonstration',
  ];
  const ctype = challengeTypes[getRandomInt(0, challengeTypes.length - 1)];
  const opponentStyle = SECTS[getRandomInt(0, SECTS.length - 1)];
  // Opponent level scaled to qi and chapter
  const opponentLevel = Math.max(1, difficulty - 1 + Math.floor(qiLevel / 2) + Math.floor(chapterProgress / 15));

  return {
    id: `quest_martial_arts_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.MARTIAL_ARTS_CHALLENGE,
    title: `Martial Arts Challenge: ${ctype}`,
    description: `${faction.name} representative must compete in ${ctype} against ${opponentStyle.name} stylist (level ${opponentLevel}). Honor and reputation at stake. Qi Level ${qiLevel} modifier active.`,
    questType: QuestType.MARTIAL_ARTS_CHALLENGE,
    faction,
    opponentStyle,
    opponentLevel,
    objectives: [
      { id: 'prepare', description: 'Prepare for the challenge', completed: false },
      { id: 'compete', description: 'Compete in the martial arts challenge', completed: false },
      { id: 'honor', description: 'Uphold faction honor in victory/defeat', completed: false },
    ],
    rewards: {
      xp: difficulty * 50 * qiLevel,
      gold: difficulty * 25 * qiLevel,
      reputation: { faction: 'gain' },
      ability: `martial_technique_tier_${getRandomInt(1, 3)}_q${qiLevel}`,
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a personal quest (character-specific) with qi/chapter scaling
 */
function generatePersonalQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const personalHooks = [
    ' lost cultivation technique',
    'family honor restoration',
    'personal vow or oath',
    'mentor in need',
    'rivalry to settle',
  ];
  const hook = personalHooks[getRandomInt(0, personalHooks.length - 1)];
  const principle = XIA_PRINCIPLES[getRandomInt(0, XIA_PRINCIPLES.length - 1)];

  return {
    id: `quest_personal_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.PERSONAL_QUEST,
    title: `Personal Quest:${hook.substring(2)}`,
    description: `${faction.name} affiliate${hook}. Guiding principle: \"${principle.text}\". Qi Level ${qiLevel} spiritual sensitivity active.`,
    questType: QuestType.PERSONAL_QUEST,
    faction,
    principle,
    objectives: [
      { id: 'accept', description: 'Accept the personal quest', completed: false },
      { id: 'fulfill', description: 'Fulfill the personal goal', completed: false },
      { id: 'reflect', description: 'Reflect on the principle learned', completed: false },
    ],
    rewards: {
      xp: difficulty * 80 * qiLevel,
      gold: difficulty * 15 * qiLevel,
      principleUnlock: principle.id,
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a diplomatic mission quest involving empire/kingdom relations
 */
function generateDiplomaticMissionQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  // Select target empire/kingdom different from faction's empire
  const targetEmpire = getRandomEmpire();
  const targetKingdom = getRandomKingdom(targetEmpire);
  const diplomaticType = getRandomInt(1, 5);
  const missionTypes = [
    'peace delegation escort',
    'trade agreement negotiation',
    'territorial dispute resolution',
    'cultural exchange mediation',
    'border incident investigation',
  ];
  const missionType = missionTypes[diplomaticType - 1];
  // Faction involvement: defending embassy, delivering message, etc.
  const missionRole = getRandomInt(1, 3);
  const roleTypes = [
    'protect the embassy en route',
    'deliver urgent treaty document',
    'negotiate prisoner exchange',
  ];
  const role = roleTypes[missionRole - 1];

  // Qi level affects the political sensitivity
  const sensitivity = qiLevel >= 5 ? 'high-stakes' : qiLevel >= 3 ? 'significant' : 'standard';

  return {
    id: `quest_diplomatic_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.DIPLOMATIC_MISSION,
    title: `Diplomatic Mission: ${missionType}`,
    description: `Faction ${faction.name} assigned ${role} for: ${missionType}. Target: ${targetKingdom.name} (${targetKingdom.code}, ${targetEmpire} Empire). Sensitivity: ${sensitivity}. Chapter ${chapterProgress}% progress applies.`,
    questType: QuestType.DIPLOMATIC_MISSION,
    faction,
    targetEmpire,
    targetKingdom,
    missionType,
    role,
    sensitivity,
    objectives: [
      { id: 'initiate', description: 'Initiate the diplomatic mission', completed: false },
      { id: 'safeguard', description: '${role} safely', completed: false },
      { id: 'conclude', description: 'Conclude mission and report outcomes', completed: false },
    ],
    rewards: {
      xp: difficulty * 55 * qiLevel,
      gold: difficulty * 35 * qiLevel,
      reputation: { faction: 'gain', targetKingdom: 'variable' },
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate an artifact recovery quest with world-building context
 */
function generateArtifactRecoveryQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  // Artifacts tied to specific empires/kingdoms/sects
  const artifactCategories = [
    { name: 'Ancient Sect Relic', empire: 'any', minQi: 3 },
    { name: 'Imperial Regalia', empire: getRandomEmpire(), minQi: 4 },
    { name: 'Lost Kingdom Treasure', kingdom: getRandomKingdomCode(), minQi: 3 },
    { name: 'Mystical Cultivation Manual', empire: 'any', minQi: 2 },
    { name: 'Enchanted Weapon', empire: 'any', minQi: 4 },
  ];
  const artifactInfo = artifactCategories[getRandomInt(0, artifactCategories.length - 1)];
  // Ensure qi level is sufficient
  const effectiveMinQi = Math.max(artifactInfo.minQi, qiLevel);
  const artifactLevel = Math.max(effectiveMinQi, Math.floor(chapterProgress / 15) + 1);

  const artifactNames = {
    'Ancient Sect Relic': 'Ancient Sect Relic of ' + (faction.alignment === 'good' ? 'Lotus' : 'Demon'),
    'Imperial Regalia': 'Imperial Regalia of the ' + (getRandomEmpire() === 'B' ? 'West' : getRandomEmpire() === 'U' ? 'North' : 'East') + ' Empire',
    'Lost Kingdom Treasure': 'Lost Treasure of ' + getRandomKingdomName(),
    'Mystical Cultivation Manual': 'Mystical Cultivation Manual - ' + ['Yin-Yang', 'Qi Circulation', 'Elemental Mastery'][getRandomInt(0, 3)],
    'Enchanted Weapon': 'Enchanted ' + ['Staff', 'Sword', 'Blade', 'Spear'][getRandomInt(0, 4)],
  };
  const artifactName = artifactNames[artifactInfo.name];

  // Location context based on artifact type
  const artifactLocations = {
    'Ancient Sect Relic': 'hidden sect monastery',
    'Imperial Regalia': 'imperial palace vault',
    'Lost Kingdom Treasure': 'ruined kingdom outpost',
    'Mystical Cultivation Manual': 'ancient cultivation cave',
    'Enchanted Weapon': 'dark mage crypt',
  };
  const artifactLocation = artifactLocations[artifactInfo.name];

  return {
    id: `quest_artifact_recovery_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.ARTIFACT_RECOVERY,
    title: `Artifact Recovery: ${artifactName}`,
    description: `Recover the ${artifactName} from the ${artifactLocation}. Required Qi Level: ${artifactInfo.minQi}, Current: ${qiLevel}. Chapter ${chapterProgress}% progress.`,
    questType: QuestType.ARTIFACT_RECOVERY,
    faction,
    artifact: artifactInfo.name,
    artifactName,
    artifactLevel,
    objectives: [
      { id: 'locate', description: 'Locate the artifact hiding place', completed: false },
      { id: 'recover', description: 'Recover the artifact from its guardian', completed: false },
      { id: 'escape', description: 'Escape with the artifact', completed: false },
    ],
    rewards: {
      xp: difficulty * 85 * qiLevel,
      gold: difficulty * 60 * qiLevel,
      item: artifactInfo.name + '_fragment',
      reputation: { faction: 'significant_gain' },
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate a martial arts tournament quest (structured competition)
 */
function generateMartialArtsTournamentQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const tournamentTypes = [
    'open weight-class tournament',
    'invitation-only champion\'s challenge',
    'empire-versus-empire team competition',
    'monk vs warrior exhibition',
    'royal family martial demonstration',
  ];
  const tournamentType = tournamentTypes[getRandomInt(0, tournamentTypes.length - 1)];
  // Number of rounds scaled to qi level
  const totalRounds = Math.max(3, 5 + Math.floor(qiLevel / 2)); // More rounds at higher qi
  const qualifyingPhase = getRandomInt(1, 3);
  // Opponents drawn from sectors and kingdom knights
  const opponentCount = Math.max(1, 3 + Math.floor(chapterProgress / 10)); // More opponents as chapter progresses

  return {
    id: `quest_tournament_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.MARTIAL_ARTS_TOURNAMENT,
    title: `Martial Arts Tournament: ${tournamentType}`,
    description: `${faction.name} sends representative to ${tournamentType}. ${totalRounds} rounds of competition against ${opponentCount} opponents. Qi Level ${qiLevel} advantage: +${Math.floor(qiLevel * 0.5)}% attack and evasion.`,
    questType: QuestType.MARTIAL_ARTS_TOURNAMENT,
    faction,
    tournamentType,
    totalRounds,
    opponentCount,
    objectives: [
      { id: 'register', description: 'Register for the tournament', completed: false },
      { id: 'compete_round1', description: 'Win first tournament round', completed: false },
      { id: 'compete_final', description: 'Win the tournament final', completed: false },
      { id: 'award', description: 'Accept tournament award and honors', completed: false },
    ],
    rewards: {
      xp: difficulty * 75 * qiLevel,
      gold: difficulty * 50 * qiLevel,
      reputation: { faction: 'gain' },
      ability: `tournament_technique_tier_${getRandomInt(1, 3)}`,
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

/**
 * Generate an intelligence operation quest (spy/espionage focused)
 */
function generateIntelligenceOperationQuest(difficulty, location, faction, qiLevel, chapterProgress) {
  const opTypes = [
    'infiltrate enemy headquarters',
    'extract double agent',
    'steal secret documents',
    'assassinate key target',
    'plant false evidence',
  ];
  const opType = opTypes[getRandomInt(0, opTypes.length - 1)];
  // Target is an empire/kingdom opposite to faction alignment
  const targetEmpire = getOpposingEmpire(faction.alignment);
  const targetKingdom = getRandomKingdom(targetEmpire);
  // Op complexity scaled to qi level and chapter progress
  const complexity = Math.max(1, 2 + Math.floor(qiLevel / 3) + Math.floor(chapterProgress / 25)); // 2-5+ complexity levels
  const opDuration = getRandomInt(1, 3); // 1=quick, 2=medium, 3=extended

  return {
    id: `quest_intelligence_${Date.now()}_q${qiLevel}_c${chapterProgress}`,
    type: QuestType.INTELLIGENCE_OPERATION,
    title: `Intelligence Operation: ${opType}`,
    description: `${faction.name} intelligence operative: ${opType} targeting ${targetKingdom.name} (${targetEmpire} Empire). Complexity level: ${complexity}. Duration: ${opDuration}-phase operation. Qi Level ${qiLevel} ESP active.`,
    questType: QuestType.INTELLIGENCE_OPERATION,
    faction,
    targetEmpire,
    targetKingdom,
    opType,
    complexity,
    opDuration,
    objectives: [
      { id: 'prepare_op', description: 'Prepare intelligence operation', completed: false },
      { id: 'execute_op', description: 'Execute the intelligence operation', completed: false },
      { id: 'extract_evidence', description: 'Extract evidence or target', completed: false },
      { id: 'exfiltrate', description: 'Extract and return safely', completed: false },
    ],
    rewards: {
      xp: difficulty * 90 * qiLevel,
      gold: difficulty * 45 * qiLevel,
      reputation: { faction: 'gain', target: 'significant_loss' },
      item: 'secret_documents',
    },
    difficulty,
    location,
    qiLevel,
    chapterProgress,
  };
}

// ============================================================
// HELPER FUNCTIONS FOR WORLD-BUILDING CONSTRAINTS
// ============================================================

/**
 * Get a kabupaten code for a given faction
 */
function getKabupatenCodeForFaction(faction) {
  // Map faction to its empire and generate kabupaten code
  const empireCode = faction.empire || 'B';
  const provinces = KINGDOMS_BY_EMPIRE[empireCode] || ['B01', 'B02', 'B03'];
  const provinceCode = provinces[getRandomInt(0, provinces.length - 1)];
  const kabupatenNum = getRandomInt(1, 9);
  return empireCode + provinceCode + '-' + kabupatenNum;
}

/**
 * Get random empire code
 */
function getRandomEmpire() {
  const empires = ['B', 'U', 'T'];
  return empires[getRandomInt(0, empires.length - 1)];
}

/**
 * Get random kingdom code for a given empire
 */
function getRandomKingdom(empireCode) {
  const kingdoms = KINGDOMS_BY_EMPIRE[empireCode] || ['B01'];
  const code = kingdoms[getRandomInt(0, kingdoms.length - 1)];
  const kingdomNames = {
    'B01': 'Yunzhou', 'B02': 'Qinglan', 'B03': 'Chiyan', 'B04': 'Baishan',
    'B05': 'Jinheng', 'B06': 'Lushui', 'B07': 'Shanyue', 'B08': 'Heifeng', 'B09': 'Zhaolin',
    'U01': 'Beiyuan', 'U02': 'Hanmo', 'U03': 'Xuelang',
    'T01': 'Longyuan', 'T02': 'Donghai', 'T03': 'Tianlu',
  };
  return { code, name: kingdomNames[code] || 'Unknown', empire: empireCode };
}

/**
 * Get random kingdom name
 */
function getRandomKingdomCode() {
  const codes = Object.keys(KINGDOMS_BY_EMPIRE).flatMap(e => KINGDOMS_BY_EMPIRE[e]);
  return codes[getRandomInt(0, codes.length - 1)];
}

/**
 * Get random kingdom name
 */
function getRandomKingdomName() {
  const names = [ 'Yunzhou', 'Qinglan', 'Chiyan', 'Baishan', 'Jinheng', 'Lushui', 'Shanyue', 'Heifeng', 'Zhaolin', 'Beiyuan', 'Hanmo', 'Xuelang', 'Longyuan', 'Donghai', 'Tianlu' ];
  return names[getRandomInt(0, names.length - 1)];
}

/**
 * Get opposing empire based on faction alignment
 */
function getOpposingEmpire(alignment) {
  if (alignment === 'good') return 'T'; // Good aligns with West, opposes East
  if (alignment === 'evil') return 'B'; // Evil opposes West's good alignment
  return 'U'; // Neutral
}

/**
 * Get random faction from all available (sects + political factions)
 */
function getRandomFaction() {
  const factions = [...POLITICAL_FACTIONS, ...SECTS];
  return factions[getRandomInt(0, factions.length - 1)];
}

/**
 * Get random location string
 */
function getRandomLocation() {
  const locations = [
    'the Eastern Mountains',
    'the Western River delta',
    'the Capital city streets',
    'the Ancient Bamboo Forest',
    'the Caves of Forgotten Kings',
    'the Neutral Ground crossroads',
    'a remote Monastery',
    'the Imperial Palace grounds',
    'a Frontier kabupaten outpost',
    'the Trade route waystation',
  ];
  return locations[getRandomInt(0, locations.length - 1)];
}

/**
 * Get random integer in range [min, max]
 */
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ============================================================
// REWARD FLAVOR & SCALING
// ============================================================

/**
 * Add flavor text and adjust rewards based on effective difficulty, qi level, and chapter progress
 */
function addFlavorAndRewards(quest, effectiveDifficulty, qiLevel, chapterProgress) {
  // Add location-specific flavor with world-building context
  const locationFlavors = {
    mountain: 'Hidden high in the cliffs, accessible only by flight, near kingdom ' + getRandomKingdomCode(),
    river: 'Along the riverbank where the water spirits dwell, near ' + getRandomKingdomName() + ' kingdom',
    city: 'In the bustling district of ' + getRandomKingdomName() + ', capital of the ' + getRandomEmpire() + ' Empire',
    forest: 'Deep within ancient woods near ' + getRandomKingdomName() + ' territory, guarded by ' + SECTS[getRandomInt(0, SECTS.length - 1)].name + ' affiliates',
    cave: 'Inside a labyrinthine cave system near ' + getRandomKingdomName() + ' lands',
    frontier: 'At the frontier outpost of ' + getRandomKingdomName() + ', border region of the ' + getRandomEmpire() + ' Empire',
  };

  const locationKeywords = ['mountain', 'river', 'city', 'forest', 'cave', 'frontier'];
  const locKey = locationKeywords[getRandomInt(0, locationKeywords.length - 1)];
  quest.flavor = locationFlavors[locKey] || 'Unknown location in contested territory.';

  // Scale rewards based on effective difficulty
  if (effectiveDifficulty >= 8) {
    quest.rewards.xp *= 1.5;
    quest.rewards.gold *= 1.5;
  }
  if (effectiveDifficulty >= 6) {
    // Add a chance for rare item
    if (getRandomInt(1, 10) <= 3 + Math.floor(qiLevel / 2)) { // Higher qi = more rare items
      quest.rewards.rareItem = getRandomRareItem();
    }
  }

  // Qi level bonus to rewards
  if (qiLevel >= 5) {
    quest.rewards.xp *= 1.2; // 20% bonus at Qi Level 5+
    quest.rewards.gold *= 1.2;
  }
  if (qiLevel >= 8) {
    quest.rewards.xp *= 1.5; // 50% bonus at Qi Level 8+
    quest.rewards.gold *= 1.5;
  }

  // Chapter progress bonus
  if (chapterProgress >= 50) {
    quest.rewards.xp *= 1.1; // 10% bonus at 50% chapter progress
    quest.rewards.gold *= 1.1;
  }
  if (chapterProgress >= 80) {
    quest.rewards.xp *= 1.2; // 12% bonus at 80% chapter progress
    quest.rewards.gold *= 1.2;
  }

  return quest;
}

/**
 * Get random item loot based on level and qi level
 */
function getRandomLoot(level, qiLevel) {
  const lootTable = [
    { id: 'health_potion', chance: 0.6 },
    { id: 'mana_potion', chance: 0.4 },
    { id: 'iron_sword', chance: level >= 3 ? 0.3 : 0 },
    { id: 'magic_staff', chance: level >= 5 ? 0.15 : 0 },
    { id: 'dragon_key', chance: qiLevel >= 5 ? 0.05 : 0 }, // High qi chance
  ];
  const roll = getRandomInt(1, 100);
  let cumulative = 0;
  for (const item of lootTable) {
    cumulative += item.chance * 100;
    if (roll <= cumulative) return item.id;
  }
  return 'health_potion';
}

/**
 * Get a rare item for high-difficulty quests
 */
function getRandomRareItem() {
  const rareItems = ['dragon_key', 'leather_armor', 'magic_staff', 'iron_sword', 'ancient_relic'];
  return rareItems[getRandomInt(0, rareItems.length - 1)];
}

// ============================================================
// QUEST GENERATION EXPORT
// ============================================================

/**
 * Generate a complete quest batch for a given difficulty range
 * @param {number} minDifficulty - Minimum difficulty
 * @param {number} maxDifficulty - Maximum difficulty
 * @param {number} count - Number of quests to generate
 * @param {Object} options - Player state for qi/chapter scaling
 * @returns {Array} Array of generated quests
 */
function generateQuestBatch(minDifficulty = 1, maxDifficulty = 10, count = 5, options = {}) {
  const quests = [];
  for (let i = 0; i < count; i++) {
    const difficulty = getRandomInt(minDifficulty, maxDifficulty);
    const quest = generateQuest({ difficulty, player: options.player });
    quests.push(quest);
  }
  // Sort by effective difficulty (ascending)
  quests.sort((a, b) => (a.difficulty || 1) - (b.difficulty || 1));
  return quests;
}

/**
 * Generate a quest chain/campaign - linked quests that advance narrative progression
 * @param {number} chainLength - Number of quests in the chain
 * @param {Object} player - Player state (qiLevel, chapterProgress, narrativeState)
 * @returns {Array} Array of linked quests
 */
function generateQuestChain(chainLength = 5, player) {
  const qiLevel = player.qiLevel || 1;
  const chapterProgress = player.chapterProgress || 0;
  const narrativeState = player.narrativeState || { beltA: { chapter: 1, scene: 1 }, beltB: { qiLevel: 1 } };
  const empire = narrativeState.legacy ? narrativeState.legacy.realmLegacy : { empire: getRandomEmpire() };
  const chain = [];
  let currentFaction = { name: 'Player Faction', empire: qiLevel >= 5 ? getRandomEmpire() : 'B' };
  let currentLocation = getRandomLocation();

  for (let i = 0; i < chainLength; i++) {
    // Each quest in the chain builds on the previous
    const chainDifficulty = getRandomInt(qiLevel, Math.min(10, qiLevel + 2));
    const quest = generateQuest({ difficulty: chainDifficulty, player: { qiLevel, chapterProgress, narrativeState } });

    // Link quests: location evolves based on quest type
    if (i > 0) {
      // Modify location based on previous quest type
      const prevQuest = chain[i - 1];
      if (prevQuest.type === QuestType.MONSTER_HUNTING_EXPEDITION) {
        currentLocation = 'cleared monster nest area, now ' + getRandomLocation();
      } else if (prevQuest.type === QuestType.DIPLOMATIC_MISSION) {
        currentLocation = 'diplomatic waystation, ' + getRandomLocation();
      } else if (prevQuest.type === QuestType.ARTIFACT_RECOVERY) {
        currentLocation = 'artifact recovery site, ' + getRandomLocation();
      }
    }

    // Add chain tracking
    quest.chainIndex = i + 1;
    quest.chainTotal = chainLength;
    quest.previousQuests = chain.slice(0, i);

    currentFaction.empire = quest.faction.empire || currentFaction.empire;
    currentLocation = quest.location || currentLocation;

    chain.push(quest);
  }

  // Set chain narrative title
  chain.chainTitle = 'Campaign: ' + (empire.empire ? empire.empire + ' Empire ' + (empire.empire === 'B' ? 'West' : empire.empire === 'U' ? 'North' : 'East') : 'Unknown') + ' Narrative Progression';
  chain.currentChapter = narrativeState.beltA.chapter || 1;
  chain.currentQiLevel = qiLevel;

  return chain;
}

// Get random empire or kingdom
function getRandomEmpireOrKingdom(empireCode, different) {
  const kingdoms = {
    B: ['B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09'],
    U: ['U01', 'U02', 'U03'],
    T: ['T01', 'T02', 'T03']
  };
  const codes = kingdoms[empireCode] || ['B01'];
  // If different is true, pick from all except the first
  const availableCodes = different ? codes.slice(1) : codes;
  const code = availableCodes[getRandomInt(0, availableCodes.length - 1)] || codes[0];
  const kingdomNames = {
    'B01': 'Yunzhou', 'B02': 'Qinglan', 'B03': 'Chiyan', 'B04': 'Baishan',
    'B05': 'Jinheng', 'B06': 'Lushui', 'B07': 'Shanyue', 'B08': 'Heifeng', 'B09': 'Zhaolin',
    'U01': 'Beiyuan', 'U02': 'Hanmo', 'U03': 'Xuelang',
    'T01': 'Longyuan', 'T02': 'Donghai', 'T03': 'Tianlu'
  };
  return { code, name: kingdomNames[code] || 'Unknown', empire: empireCode };
}

// End of helper functions

// Export for use by the RPG engine
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    QuestType,
    generateQuest,
    generateQuestBatch,
    generateQuestChain,
    SECTS,
    RESOURCES,
    MONSTER_NESTS,
    POLITICAL_FACTIONS,
    XIA_PRINCIPLES,
    KINGDOMS_BY_EMPIRE,
    PRINCIPLE_RESOURCES,
  };
} else {
  // Global export for browser
  window.QuestGenerator = {
    QuestType,
    generateQuest,
    generateQuestBatch,
    generateQuestChain,
  };
}
// End of expanded quest_generator.js