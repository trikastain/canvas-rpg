/** 
 * RPG UI Controller — binds DOM HUD to the engine. 
 * Exports window.RPGUI. 
 * Extended with: character status screen, combat HUD enhancements, 
 * world map interface, expanded quest tracking panel, settings/options menu. 
 */
(function (root) {
  'use strict';

  let engine = null;
  const el = (id) => document.getElementById(id);

  const ui = {
    init(engineRef) {
      engine = engineRef;
      ui.cacheDom();

      const btn = el('btnAbility');
      if (btn) btn.addEventListener('click', () => ui.useAbility());

      const btnInv = el('btnInventory');
      if (btnInv) btnInv.addEventListener('click', () => ui.toggleInventory());

      const btnMenu = el('btnMenu');
      if (btnMenu) btnMenu.addEventListener('click', () => ui.toggleMenu());

      const btnChar = el('btn-character-status');
      if (btnChar) btnChar.addEventListener('click', () => ui.showCharacterStatus());

      const btnSettings = el('btn-settings');
      if (btnSettings) btnSettings.addEventListener('click', () => ui.showSettingsMenu());

      // Character screen close
      const charClose = el('rpg-char-close');
      if (charClose) charClose.addEventListener('click', () => ui.hideCharacterStatus());

      // Settings close
      const settingsClose = el('rpg-settings-close');
      if (settingsClose) settingsClose.addEventListener('click', () => ui.hideSettingsMenu());

      // Quest panel close
      const questClose = el('rpg-quest-panel-close');
      if (questClose) questClose.addEventListener('click', () => ui.hideQuestPanel());

      // Map close
      const mapClose = el('btn-close-map');
      if (mapClose) mapClose.addEventListener('click', () => ui.hideWorldMap());

      // Map navigation
      window.navigateMap = function(direction) {
        if (!engine) return;
        if (direction === 'next') {
          // Advance to next region/area
          ui.showToast('Exploring new territories...');
        } else if (direction === 'prev') {
          ui.showToast('Returning to previous area...');
        }
        ui.render(engine);
      };

      // Overlay start buttons
      const startBtns = document.querySelectorAll('[data-start-class]');
      startBtns.forEach((b) => {
        b.addEventListener('click', () => {
          if (root.RPGAudio) root.RPGAudio.click();
          engine && engine.startGame(b.getAttribute('data-start-class'));
          ui.hideStartScreen();
        });
      });

      const restart = el('btn-restart');
      if (restart) restart.addEventListener('click', () => { if (engine) engine.restartGame(); });

      const restartVictory = el('btn-restart-victory');
      if (restartVictory) restartVictory.addEventListener('click', () => { if (engine) engine.restartGame(); });

      const closeOverlay = el('btn-close-overlay');
      if (closeOverlay) closeOverlay.addEventListener('click', () => ui.hideOverlay());

      ui.bindOverlayButtons();
      ui.bindKeyHints();
      document.body.addEventListener('click', () => {
        if (root.RPGAudio) root.RPGAudio.unlock();
      }, { once: false });
    },

    cacheDom() {
      ui.uiRoot = el('game');
      ui.canvas = el('game-canvas');
      ui.ctx = ui.canvas ? ui.canvas.getContext('2d') : null;
      ui.hud = el('hud');
      ui.logEl = el('rpg-message-log-content') || el('log');
      ui.inventoryGrid = el('inventory-grid');
      ui.inventoryPanel = el('inventory-panel');
      ui.itemDetails = el('item-details');
      ui.dialogue = el('dialogue');
      ui.dialogueSpeaker = el('dialogue-speaker');
      ui.dialogueText = el('dialogue-text');
      ui.dialogueChoices = el('dialogue-choices');
      ui.overlay = el('overlay');
      ui.overlayTitle = el('overlay-title');
      ui.overlayBody = el('overlay-body');
      ui.startScreen = el('start-screen');
      ui.gameOverScreen = el('game-over-screen');
      ui.victoryScreen = el('victory-screen');
      ui.canvasWrap = el('canvas-wrap');

      // New DOM elements
      ui.charScreen = el('rpg-character-screen');
      ui.combatTurn = el('rpg-combat-turn');
      ui.combatTarget = el('rpg-combat-target');
      ui.mapInterface = el('rpg-map-interface');
      ui.questPanel = el('rpg-quest-panel');
      ui.settingsMenu = el('rpg-settings-menu');

      // HUD elements (extended)
      ui.goldLabel = el('gold-label');

      if (ui.canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const size = Math.max(320, Math.floor(window.innerWidth * 0.58));
        const w = size, h = Math.floor(w * (15 / 20));
        ui.canvas.width = w * dpr;
        ui.canvas.style.width = w + 'px';
        ui.canvas.style.height = h + 'px';
        if (ui.ctx) ui.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ui.viewW = w;
        ui.viewH = h;
      }
    },

    bindOverlayButtons() {
      const startBtns = document.querySelectorAll('[data-start-class]');
      startBtns.forEach((b) => {
        b.addEventListener('click', () => {
          if (root.RPGAudio) root.RPGAudio.click();
          engine && engine.startGame(b.getAttribute('data-start-class'));
          ui.hideStartScreen();
        });
      });

      const restart = el('btn-restart');
      if (restart) restart.addEventListener('click', () => { if (engine) engine.restartGame(); });

      const restartVictory = el('btn-restart-victory');
      if (restartVictory) restartVictory.addEventListener('click', () => { if (engine) engine.restartGame(); });

      const closeOverlay = el('btn-close-overlay');
      if (closeOverlay) closeOverlay.addEventListener('click', () => ui.hideOverlay());
    },

    bindKeyHints() {
      const hint = el('controls-hint');
      if (hint) {
        hint.innerHTML = 'WASD/Arrows: Move · E: Interact · Q: Ability · 1-3: Item · I: Inventory · C: Character · S: Menu · Esc: Menu';
      }
    },

    log(type, text) {
      if (!ui.logEl) return;
      const entry = document.createElement('div');
      entry.className = 'rpg-log-entry rpg-log-' + type;
      entry.textContent = text;
      ui.logEl.appendChild(entry);
      while (ui.logEl.children.length > 120) ui.logEl.removeChild(ui.logEl.firstChild);
      ui.logEl.scrollTop = ui.logEl.scrollHeight;
    },

    clearLog() {
      if (ui.logEl) ui.logEl.innerHTML = '';
    },

    setLog(html) {
      if (ui.logEl) {
        ui.logEl.innerHTML = html;
        ui.logEl.scrollTop = ui.logEl.scrollHeight;
      }
    },

    setDialogueVisible(v) {
      if (ui.dialogue) ui.dialogue.classList.toggle('hidden', !v);
    },

    showDialogue(speaker, text, choices, onChoice) {
      if (!ui.dialogue) return;
      ui.setDialogueVisible(true);
      if (ui.dialogueSpeaker) ui.dialogueSpeaker.textContent = speaker || 'NPC';
      if (ui.dialogueText) ui.dialogueText.textContent = text;
      if (ui.dialogueChoices) {
        ui.dialogueChoices.innerHTML = '';
        (choices || []).forEach((c, i) => {
          const btn = document.createElement('button');
          btn.className = 'rpg-choice-btn';
          btn.textContent = (i + 1) + '. ' + c.text;
          btn.addEventListener('click', () => {
            if (root.RPGAudio) root.RPGAudio.click();
            if (ui.dialogueChoices) ui.dialogueChoices.innerHTML = '';
            ui.setDialogueVisible(false);
            if (onChoice) onChoice(c, i);
          });
          ui.dialogueChoices.appendChild(btn);
        });
      }
    },

    hideDialogue() {
      ui.setDialogueVisible(false);
      if (ui.dialogueChoices) ui.dialogueChoices.innerHTML = '';
    },

    showOverlay(title, body, buttons) {
      if (ui.overlay) ui.overlay.classList.remove('hidden');
      if (ui.overlayTitle) ui.overlayTitle.textContent = title;
      if (ui.overlayBody) ui.overlayBody.innerHTML = body;
      const container = el('overlay-buttons');
      if (container) {
        container.innerHTML = '';
        (buttons || []).forEach((b) => {
          const btn = document.createElement('button');
          btn.className = 'rpg-btn';
          btn.textContent = b.label;
          btn.addEventListener('click', () => {
            if (root.RPGAudio) root.RPGAudio.click();
            if (b.onClick) b.onClick();
          });
          container.appendChild(btn);
        });
      }
    },

    hideOverlay() {
      if (ui.overlay) ui.overlay.classList.add('hidden');
    },

    showStartScreen() {
      if (ui.startScreen) ui.startScreen.classList.remove('hidden');
    },

    hideStartScreen() {
      if (ui.startScreen) ui.startScreen.classList.add('hidden');
    },

    showGameOver() {
      if (ui.gameOverScreen) ui.gameOverScreen.classList.remove('hidden');
      if (ui.dialogue) ui.dialogue.classList.add('hidden');
      if (ui.overlay) ui.overlay.classList.add('hidden');
    },

    showVictory() {
      if (ui.victoryScreen) ui.victoryScreen.classList.remove('hidden');
      if (ui.dialogue) ui.dialogue.classList.add('hidden');
      if (ui.overlay) ui.overlay.classList.add('hidden');
    },

    hideInventory() {
      if (ui.inventoryPanel) ui.inventoryPanel.classList.remove('open');
    },

    toggleInventory() {
      if (ui.inventoryPanel) ui.inventoryPanel.classList.toggle('open');
    },

    updateInventory(engine) {
      const p = engine.player;
      if (!p) return;
      if (!ui.inventoryGrid) return;

      const counts = {};
      p.inventory.forEach((i) => { counts[i.id] = (counts[i.id] || 0) + 1; });

      const itemDefs = {};
      engine.itemDefs.forEach((i) => { itemDefs[i.id] = i; });

      ui.inventoryGrid.innerHTML = '';
      p.inventory.forEach((item) => {
        const def = itemDefs[item.id] || { name: item.id, id: item.id, type: 'misc' };
        const slot = document.createElement('div');
        slot.className = 'rpg-slot';
        slot.dataset.itemId = item.id;
        const icon = document.createElement('div');
        icon.className = 'rpg-item-icon';
        icon.textContent = ui.itemEmoji(def);
        const label = document.createElement('div');
        label.className = 'rpg-item-name';
        label.textContent = def.name;
        const count = document.createElement('div');
        count.className = 'rpg-item-count';
        count.textContent = item.count > 1 ? 'x' + item.count : '';
        slot.appendChild(icon);
        slot.appendChild(label);
        slot.appendChild(count);
        slot.addEventListener('click', () => {
          if (root.RPGAudio) root.RPGAudio.click();
          ui.showItemDetails(def, item, engine);
        });
        ui.inventoryGrid.appendChild(slot);
      });
    },

    itemEmoji(def) {
      const map = {
        health_potion: '🧪', mana_potion: '💧', iron_sword: '⚔️', magic_staff: '🪄',
        leather_armor: '🛡️', dragon_key: '🗝️', gold_coin: '🪙'
      };
      return map[def.id] || '📦';
    },

    showItemDetails(def, item, engine) {
      if (!ui.itemDetails) return;
      const lines = [];
      lines.push('<div class="rpg-item-details-title">' + def.name + '</div>');
      lines.push('<div class="rpg-item-details">' + (def.description || '') + '</div>');
      if (item && item.count > 1) lines.push('<div class="rpg-item-details">Count: ' + item.count + '</div>');
      if (def.statBonus) {
        Object.keys(def.statBonus).forEach((k) => lines.push('Stat bonus: +' + def.statBonus[k] + ' ' + k));
      }
      if (def.effect) lines.push('Effect: ' + def.effect.type + ' ' + (def.effect.amount || ''));
      const canUse = def.type === 'consumable' || def.type === 'key';
      if (canUse && engine && engine.player) {
        lines.push('<button class="rpg-btn" id="use-item-btn">Use</button>');
      }
      ui.itemDetails.innerHTML = lines.join('');
      const useBtn = document.getElementById('use-item-btn');
      if (useBtn && engine) {
        useBtn.addEventListener('click', () => {
          if (root.RPGAudio) root.RPGAudio.click();
          engine.useItem(def.id);
        });
      }
    },

    updateHUD(engine) {
      const p = engine.player;
      if (!p) return;
      const set = (id, val) => { const n = el(id); if (n) n.textContent = val; };

      // Basic stats
      set('hp-fill', p.hp + '/' + p.maxHp);
      set('mp-fill', p.mp + '/' + p.maxMp);
      set('xp-fill', p.xp + '/' + p.xpToNext);
      set('level-label', 'Lv ' + p.level);
      set('player-name', p.name);
      set('gold-label', 'Gold ' + p.gold);
      set('stats-hp', p.maxHp);
      set('stats-mp', p.maxMp);
      set('stats-atk', p.attack);
      set('stats-def', p.defense);
      set('stats-spd', p.speed);
      set('abilities-list', engine.getAbilityListHTML());

      // Progress bars
      const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
      const mpPct = Math.max(0, Math.min(100, (p.mp / p.maxMp) * 100));
      const xpPct = Math.max(0, Math.min(100, (p.xp / p.xpToNext) * 100));
      const hpFill = el('hp-fill-bar');
      const mpFill = el('mp-fill-bar');
      const xpFill = el('xp-fill-bar');
      if (hpFill) hpFill.style.width = hpPct + '%';
      if (mpFill) mpFill.style.width = mpPct + '%';
      if (xpFill) xpFill.style.width = xpPct + '%';

      // Update inventory
      if (ui.inventoryGrid) ui.updateInventory(engine);

      // **NEW: Update character status screen**
      ui.updateCharacterStatus(engine);

      // **NEW: Update combat turn indicator**
      ui.updateCombatTurn(engine);

      // **NEW: Update combat target info**
      ui.updateCombatTarget(engine);

      // **NEW: Update quest tracking panel**
      ui.updateQuestTracking(engine);
    },

    /* --- CHARACTER STATUS SCREEN --- */

    updateCharacterStatus(engine) {
      const p = engine.player;
      const nap = engine.narrativeProgression ? engine.narrativeProgression.beltA : null;
      const nbp = engine.narrativeProgression ? engine.narrativeProgression.beltB : null;
      if (!p) return;

      // Update character screen if visible
      if (ui.charScreen) {
        const avatar = el('rpg-char-avatar') || ui.charScreen.querySelector('#rpg-char-avatar');
        if (avatar) {
          // Set avatar based on class
          const classIcons = {
            warrior: '⚔️', mage: '🔮', rogue: '🗡️'
          };
          avatar.textContent = classIcons[p.classId] || '⚗️';
        }

        // Name and level
        const nameEl = el('rpg-char-name') || ui.charScreen.querySelector('#rpg-char-name');
        if (nameEl) nameEl.textContent = p.name;

        const lvlEl = el('rpg-char-lvl') || ui.charScreen.querySelector('#rpg-char-lvl');
        if (lvlEl) lvlEl.textContent = 'Lv ' + p.level;

        // Chapter progress
        const chapterEl = el('rpg-char-chapter') || ui.charScreen.querySelector('#rpg-char-chapter');
        if (chapterEl) {
          chapterEl.textContent = nap ? nap.chapter : '1';
        }

        const qiEl = el('rpg-char-qi-level') || ui.charScreen.querySelector('#rpg-char-qi-level');
        if (qiEl) {
          qiEl.textContent = nbp ? nbp.qiLevel : '1';
        }

        // Progress bar
        const progressFill = el('rpg-char-progress-fill');
        if (progressFill) {
          // Use chapter progress if available, otherwise use XP%
          const progress = nap ? nap.chapterProgress || (p.xp / p.xpToNext * 100) : (p.xp / p.xpToNext * 100);
          progressFill.style.width = Math.max(0, Math.min(100, progress)) + '%';
        }

        // Element display (wuxia-specific)
        const elementEl = el('rpg-char-element') || ui.charScreen.querySelector('#rpg-char-element');
        if (elementEl) {
          // Determine element based on qi level or class
          let elementName = 'neutral';
          let elementColor = '';
          if (nbp) {
            // Map qi level to element
            const elementCycle = (nbp.qiLevel - 1) % 5;
            const elements = ['fire', 'water', 'wood', 'metal', 'earth'];
            elementName = elements[elementCycle] || 'neutral';
            const elementColors = {
              fire: '--rpg-element-fire',
              water: '--rpg-element-water',
              wood: '--rpg-element-wood',
              metal: '--rpg-element-metal',
              earth: '--rpg-element-earth'
            };
            elementEl.style.borderColor = '#c9a050'; // gold border
            elementEl.innerHTML = '<span style="background: ' + (elementColors[elementName] || 'transparent') + ';"></span>' + elementName;
          } else {
            elementEl.textContent = 'Element: Neutral';
          }
        }

        // Status details
        const statusDetails = el('rpg-char-status-details') || ui.charScreen.querySelector('#rpg-char-status-details');
        if (statusDetails) {
          statusDetails.innerHTML = [
            'Max HP: <span id="rpg-char-max-hp">' + p.maxHp + '</span>',
            'Max MP: <span id="rpg-char-max-mp">' + p.maxMp + '</span>',
            'Attack: <span id="rpg-char-attack">' + p.attack + '</span>',
            'Defense: <span id="rpg-char-defense">' + p.defense + '</span>',
            'Speed: <span id="rpg-char-speed">' + p.speed + '</span>',
            'XP: <span id="rpg-char-xp">' + p.xp + '</span> / <span id="rpg-char-xp-to-next">' + p.xpToNext + '</span>'
          ].join('<br/>');
        }
      }
    },

    showCharacterStatus() {
      if (ui.charScreen) ui.charScreen.classList.add('visible');
      if (engine) ui.updateCharacterStatus(engine);
      // Prevent scrolling
      document.body.style.overflow = 'hidden';
    },

    hideCharacterStatus() {
      if (ui.charScreen) ui.charScreen.classList.remove('visible');
      document.body.style.overflow = '';
    },

    /* --- COMBAT HUD ENHANCEMENTS --- */

    updateCombatTurn(engine) {
      if (!ui.combatTurn || !engine) return;
      
      if (engine.state === 'combat') {
        ui.combatTurn.textContent = 'Turn ' + engine.turn;
        ui.combatTurn.classList.remove('player', 'enemy');
        
        // Determine whose turn it is
        const combatTarget = engine.combatTarget;
        if (combatTarget && combatTarget.id === 'dragon_boss') {
          ui.combatTurn.textContent = 'Boss Turn';
          ui.combatTurn.classList.add('enemy');
        } else if (engine.state === 'combat' && engine.turn % 2 === 0) {
          ui.combatTurn.classList.add('player');
        } else {
          ui.combatTurn.classList.add('enemy');
        }
        ui.combatTurn.classList.remove('hidden');
      } else {
        ui.combatTurn.classList.add('hidden');
      }
    },

    updateCombatTarget(engine) {
      if (!ui.combatTarget || !engine) return;
      
      if (engine.state === 'combat' && engine.combatTarget) {
        const target = engine.combatTarget;
        const nameEl = el('rpg-combat-target-name') || ui.combatTarget.querySelector('#rpg-combat-target-name');
        const hpEl = el('rpg-combat-target-hp') || ui.combatTarget.querySelector('#rpg-combat-target-hp');
        const maxHpEl = el('rpg-combat-target-max-hp') || ui.combatTarget.querySelector('#rpg-combat-target-max-hp');
        
        if (nameEl) nameEl.textContent = target.name || 'Enemy';
        if (hpEl) hpEl.textContent = target.hp || '0';
        if (maxHpEl) maxHpEl.textContent = target.maxHp || '0';
        
        ui.combatTarget.classList.add('visible');
      } else {
        ui.combatTarget.classList.remove('visible');
      }
    },

    /* --- WORLD MAP INTERFACE --- */

    showWorldMap(engine) {
      if (ui.mapInterface) ui.mapInterface.classList.add('visible');
      // Prevent scrolling
      document.body.style.overflow = 'hidden';
    },

    hideWorldMap() {
      if (ui.mapInterface) ui.mapInterface.classList.remove('visible');
      document.body.style.overflow = '';
    },

    /* --- EXPANDED QUEST TRACKING PANEL --- */

    updateQuestTracking(engine) {
      const q = engine.currentQuest;
      if (!q) return;

      const titleEl = el('rpg-quest-panel-title');
      if (titleEl) titleEl.textContent = q.title || 'Quest';

      const descEl = el('rpg-quest-steps');
      if (descEl) {
        // Build quest steps from objectives
        const objectives = q.objectives || [];
        descEl.innerHTML = objectives.map((o, i) => {
          const completed = o.completed || false;
          return '<div class="rpg-stat-row ' + (completed ? 'done' : 'pending') + '">' +
            '<span class="rpg-quest-step-dot ' + (completed ? 'done' : 'pending') + '" title="' + (completed ? 'Completed' : 'Not started') + '"></span>' +
            '<span>' + o.description + '</span>' +
          '</div>';
        }).join('');
      }
    },

    showQuestPanel() {
      if (ui.questPanel) ui.questPanel.classList.add('visible');
      document.body.style.overflow = 'hidden';
    },

    hideQuestPanel() {
      if (ui.questPanel) ui.questPanel.classList.remove('visible');
      document.body.style.overflow = '';
    },

    /* --- SETTINGS / OPTIONS MENU --- */

    showSettingsMenu() {
      if (ui.settingsMenu) ui.settingsMenu.classList.add('visible');
      document.body.style.overflow = 'hidden';
      
      // Pre-populate settings from engine state
      if (engine) {
        // Audio settings
        const audioVolume = el('audio-volume');
        if (audioVolume) {
          // Set based on current audio state
          audioVolume.value = '0.6'; // default
        }
        const fontFamily = el('font-family');
        if (fontFamily) {
          fontFamily.value = 'Georgia'; // default
        }
        const fontSize = el('font-size');
        if (fontSize) {
          fontSize.value = '14px'; // default
        }
      }
    },

    hideSettingsMenu() {
      if (ui.settingsMenu) ui.settingsMenu.classList.remove('visible');
      document.body.style.overflow = '';
    },

    /* --- TOAST --- */

    showToast(msg) {
      let toast = el('toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
      }
      toast.textContent = msg;
      toast.style.display = 'block';
      clearTimeout(toast._t);
      toast._t = setTimeout(() => { toast.style.display = 'none'; }, 2200);
    },

    render(engine) {
      ui.updateHUD(engine);
      ui.updateQuestTracking(engine);
    }
  };

  root.RPGUI = ui;
})(typeof window !== 'undefined' ? window : globalThis);