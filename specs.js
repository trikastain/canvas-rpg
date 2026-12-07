/**
 * Embedded game specification.
 *
 * Loaded synchronously so the game also works when the folder is opened
 * directly from disk (file://), where fetch()/XHR are blocked by CORS.
 * The authoritative copy lives in rpg_specs.json; this file is generated from it.
 */
window.RPG_SPECS = {
  "gameMetadata": {
    "title": "HTML5 Canvas RPG - The Dragon's Lair",
    "version": "1.0.0",
    "author": "Game Designer & Systems Architect",
    "tileSize": 32,
    "mapGrid": { "columns": 20, "rows": 15 }
  },
  "player": {
    "baseStats": { "hp": 100, "maxHp": 100, "mp": 50, "maxMp": 50, "attack": 15, "defense": 5, "speed": 4 },
    "xpSystem": {
      "startingLevel": 1,
      "maxLevel": 20,
      "currentXp": 0,
      "baseXpToNextLevel": 100,
      "xpExponent": 1.5,
      "statGrowthPerLevel": { "hp": 20, "mp": 10, "attack": 3, "defense": 2, "speed": 1 }
    }
  },
  "heroClasses": [
    {
      "id": "warrior",
      "name": "Warrior",
      "description": "A fierce melee fighter with high endurance and physical attack.",
      "statModifiers": { "maxHp": 30, "maxMp": -20, "attack": 5, "defense": 5, "speed": -1 },
      "abilities": [
        { "id": "shield_bash", "name": "Shield Bash", "mpCost": 10, "damageMultiplier": 1.2, "effect": "stun", "durationTurns": 1, "description": "Stuns the target for 1 turn while dealing physical damage." },
        { "id": "whirlwind", "name": "Whirlwind", "mpCost": 20, "damageMultiplier": 1.5, "targetType": "area_of_effect", "description": "Swings weapon in a full circle, hitting surrounding enemies." }
      ]
    },
    {
      "id": "mage",
      "name": "Mage",
      "description": "A master of arcane magic dealing destructive elemental damage.",
      "statModifiers": { "maxHp": -20, "maxMp": 50, "attack": 8, "defense": -2, "speed": 0 },
      "abilities": [
        { "id": "fireball", "name": "Fireball", "mpCost": 15, "damageMultiplier": 2.0, "element": "fire", "description": "Launches a blazing fireball that deals heavy elemental damage." },
        { "id": "arcane_shield", "name": "Arcane Shield", "mpCost": 25, "shieldValue": 40, "durationTurns": 3, "description": "Creates a magical barrier absorbing damage for 3 turns." }
      ]
    },
    {
      "id": "rogue",
      "name": "Rogue",
      "description": "A swift and deadly strike specialist relying on critical hits and high speed.",
      "statModifiers": { "maxHp": 0, "maxMp": 0, "attack": 3, "defense": 1, "speed": 3 },
      "abilities": [
        { "id": "backstab", "name": "Backstab", "mpCost": 12, "damageMultiplier": 2.5, "critChanceBonus": 0.3, "description": "Strikes weak points for massive critical damage." },
        { "id": "shadow_step", "name": "Shadow Step", "mpCost": 15, "evasionBonus": 0.5, "durationTurns": 2, "description": "Blends into shadows, granting +50% evasion for 2 turns." }
      ]
    }
  ],
  "tilemap": {
    "layers": [
      { "id": "floor_layer", "name": "Floor", "description": "Walkable ground tiles." },
      { "id": "wall_layer", "name": "Wall", "description": "Impassable stone boundary walls." },
      { "id": "water_layer", "name": "Water", "description": "Water obstacles requiring flight or bridge." },
      { "id": "chest_layer", "name": "Chest", "description": "Interactive treasure chests containing loot." },
      { "id": "door_layer", "name": "Door", "description": "Locked or unlocked portals between map zones." }
    ],
    "tileDefinitions": {
      "0": { "name": "Floor", "walkable": true, "spriteId": "tile_floor" },
      "1": { "name": "Wall", "walkable": false, "spriteId": "tile_wall" },
      "2": { "name": "Water", "walkable": false, "spriteId": "tile_water" },
      "3": { "name": "Chest", "walkable": false, "interactable": true, "spriteId": "tile_chest" },
      "4": { "name": "Door", "walkable": false, "interactable": true, "locked": true, "spriteId": "tile_door" }
    },
    "mapMatrix": [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 3, 0, 1],
      [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 4, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 2, 2, 2, 0, 0, 0, 1, 1, 4, 1, 1, 1, 0, 0, 0, 0, 1],
      [1, 0, 0, 2, 2, 2, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 1, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ]
  },
  "enemyTypes": [
    {
      "id": "goblin", "name": "Goblin", "level": 1,
      "stats": { "hp": 30, "maxHp": 30, "mp": 0, "maxMp": 0, "attack": 8, "defense": 2, "speed": 3 },
      "xpReward": 25,
      "lootTable": [
        { "itemId": "health_potion", "chance": 0.5 },
        { "itemId": "gold_coin", "chance": 0.8, "amount": 10 }
      ],
      "spriteId": "enemy_goblin",
      "aiType": "aggressive"
    },
    {
      "id": "skeleton", "name": "Skeleton", "level": 3,
      "stats": { "hp": 50, "maxHp": 50, "mp": 0, "maxMp": 0, "attack": 14, "defense": 5, "speed": 2 },
      "xpReward": 45,
      "lootTable": [
        { "itemId": "iron_sword", "chance": 0.3 },
        { "itemId": "health_potion", "chance": 0.4 }
      ],
      "spriteId": "enemy_skeleton",
      "aiType": "patrol"
    },
    {
      "id": "dark_mage", "name": "Dark Mage", "level": 5,
      "stats": { "hp": 70, "maxHp": 70, "mp": 60, "maxMp": 60, "attack": 20, "defense": 4, "speed": 4 },
      "xpReward": 80,
      "lootTable": [
        { "itemId": "mana_potion", "chance": 0.6 },
        { "itemId": "magic_staff", "chance": 0.25 }
      ],
      "spriteId": "enemy_dark_mage",
      "aiType": "ranged_caster"
    },
    {
      "id": "dragon_boss", "name": "Dragon Boss", "level": 10, "isBoss": true,
      "stats": { "hp": 250, "maxHp": 250, "mp": 100, "maxMp": 100, "attack": 35, "defense": 15, "speed": 5 },
      "xpReward": 300,
      "lootTable": [
        { "itemId": "dragon_key", "chance": 1.0 },
        { "itemId": "leather_armor", "chance": 0.8 }
      ],
      "spriteId": "enemy_dragon_boss",
      "aiType": "boss_phase_ai"
    }
  ],
  "inventoryItems": [
    {
      "id": "health_potion", "name": "Health Potion", "type": "consumable",
      "description": "Restores 50 HP upon consumption.", "value": 25, "stackable": true,
      "effect": { "type": "heal_hp", "amount": 50 }
    },
    {
      "id": "mana_potion", "name": "Mana Potion", "type": "consumable",
      "description": "Restores 30 MP upon consumption.", "value": 25, "stackable": true,
      "effect": { "type": "restore_mp", "amount": 30 }
    },
    {
      "id": "iron_sword", "name": "Iron Sword", "type": "weapon",
      "description": "A sturdy iron blade that increases attack power.",
      "value": 100, "stackable": false, "statBonus": { "attack": 10 }
    },
    {
      "id": "magic_staff", "name": "Magic Staff", "type": "weapon",
      "description": "Imbued with arcane energy; increases attack and max MP.",
      "value": 150, "stackable": false, "statBonus": { "attack": 6, "maxMp": 20 }
    },
    {
      "id": "leather_armor", "name": "Leather Armor", "type": "armor",
      "description": "Lightweight protective gear enhancing defense and speed.",
      "value": 120, "stackable": false, "statBonus": { "defense": 8, "speed": 2 }
    },
    {
      "id": "dragon_key", "name": "Dragon Key", "type": "key",
      "description": "An ornate golden key engraved with a dragon emblem. Unlocks the boss chamber door.",
      "value": 0, "stackable": false, "keyTarget": "boss_chamber_door"
    }
  ],
  "quests": [
    {
      "id": "main_quest_01",
      "title": "Slay the Dragon Boss",
      "description": "Locate the Dragon Key, unlock the inner chamber, and defeat the Dragon Boss to liberate the realm.",
      "giverNpc": "village_elder",
      "rewards": { "xp": 500, "gold": 200 },
      "objectives": [
        { "id": "find_key", "description": "Find the Dragon Key in the dungeon.", "completed": false },
        { "id": "defeat_dragon", "description": "Defeat the Dragon Boss.", "completed": false }
      ]
    }
  ],
  "dialogue": {
    "village_elder": {
      "name": "Village Elder",
      "portrait": "npc_elder_portrait",
      "dialogueTree": {
        "start": {
          "text": "Brave hero, our lands are terrorized by the Dragon Boss lurking in the deep dungeon. Will you aid us?",
          "options": [
            { "text": "I will slay the dragon!", "next": "accept_quest" },
            { "text": "I am not ready yet.", "next": "decline_quest" }
          ]
        },
        "accept_quest": {
          "text": "May the stars guide your blade! Search the lower chambers for the Dragon Key to breach its lair.",
          "questTrigger": "main_quest_01",
          "options": [{ "text": "Farewell.", "next": "end" }]
        },
        "decline_quest": {
          "text": "Return when you have gathered your courage, warrior.",
          "options": [{ "text": "Goodbye.", "next": "end" }]
        }
      }
    },
    "dragon_boss": {
      "name": "Dragon Boss",
      "portrait": "boss_dragon_portrait",
      "dialogueTree": {
        "start": {
          "text": "Foolish mortal! You dare enter my realm? Prepare to burn!",
          "options": [{ "text": "Draw sword and engage!", "next": "battle_start" }]
        }
      }
    },
    "interactiveText": {
      "chest_open": "You opened a treasure chest and found items!",
      "door_locked": "The door is firmly locked. You need a key to open it.",
      "door_unlocked": "You used the Dragon Key to unlock the door."
    }
  }
};