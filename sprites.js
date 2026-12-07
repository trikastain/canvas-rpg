/**
 * RPG Canvas 2D Procedural Visual Renderer
 * Attached to window.RPGSprites (or globalThis.RPGSprites)
 * 
 * Provides detailed, retro pixel-style procedural sprite & tile rendering.
 * No external images required.
 */

(function(root) {
  'use strict';

  const RPGSprites = {
    // --- UTILITY DRAWING HELPERS ---

    // Draw pixel-aligned rectangle
    _pxRect(ctx, x, y, w, h, fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    },

    // Draw pixel arc/circle
    _pxCircle(ctx, cx, cy, r, fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.arc(Math.floor(cx), Math.floor(cy), r, 0, Math.PI * 2);
      ctx.fill();
    },

    // Render a grid of pixel colors (for micro pixel-art details)
    // palette: object map of char -> color string
    // grid: array of strings
    _drawPixelGrid(ctx, startX, startY, pixelSize, grid, palette) {
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        for (let c = 0; c < row.length; c++) {
          const char = row[c];
          if (char !== ' ' && palette[char]) {
            this._pxRect(
              ctx,
              startX + c * pixelSize,
              startY + r * pixelSize,
              pixelSize,
              pixelSize,
              palette[char]
            );
          }
        }
      }
    },

    // --- PLAYER CLASSES ---

    /**
     * Draw Warrior Sprite
     * Features heavy steel plate armor, horned/visored helmet, broadsword, heater shield, and crimson cape.
     */
    drawWarrior(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16; // 16x16 pixel grid scale
      const palette = {
        'C': '#c0392b', // Cloak dark red
        'c': '#e74c3c', // Cloak bright red
        'S': '#2c3e50', // Dark steel / armor shadow
        'A': '#7f8c8d', // Armor steel main
        'H': '#bdc3c7', // Armor highlight
        'W': '#ecf0f1', // Shiny steel / blade core
        'G': '#f1c40f', // Gold trim / pommel
        'g': '#d35400', // Gold shadow
        'F': '#ffcd94', // Skin tone
        'f': '#e0a96d', // Skin shadow
        'B': '#1e272e', // Leather boots/gloves
        'E': '#0984e3', // Shield field blue
        'e': '#74b9ff', // Shield highlight
        'K': '#000000'  // Outline / shadow
      };

      const spriteGrid = [
        "     GGGG       ", // Horns / Gold Crest
        "    GHAAHG      ", // Helmet Top
        "    AAAAAA      ", // Helmet Dome
        "    ASF shadow  ", // Fixed below
      ];

      // Custom detailed warrior drawing using vector paths + pixel precision
      // 1. Cape / Shadow
      this._pxRect(ctx, 4 * p, 8 * p, 8 * p, 7 * p, palette.C);
      this._pxRect(ctx, 3 * p, 9 * p, 10 * p, 5 * p, palette.c);

      // 2. Legs & Leather Boots
      this._pxRect(ctx, 5 * p, 12 * p, 2.5 * p, 4 * p, palette.B);
      this._pxRect(ctx, 8.5 * p, 12 * p, 2.5 * p, 4 * p, palette.B);
      this._pxRect(ctx, 4.5 * p, 15 * p, 3 * p, 1 * p, palette.K);
      this._pxRect(ctx, 8.5 * p, 15 * p, 3 * p, 1 * p, palette.K);

      // 3. Breastplate & Belt
      this._pxRect(ctx, 4.5 * p, 6 * p, 7 * p, 6 * p, palette.A);
      this._pxRect(ctx, 5.5 * p, 6 * p, 2 * p, 5 * p, palette.H); // chest shine
      this._pxRect(ctx, 4.5 * p, 9.5 * p, 7 * p, 1.5 * p, palette.g); // belt
      this._pxRect(ctx, 7 * p, 9.5 * p, 2 * p, 1.5 * p, palette.G); // belt buckle

      // 4. Helmet & Face Visor
      this._pxRect(ctx, 5 * p, 1 * p, 6 * p, 5 * p, palette.A);
      this._pxRect(ctx, 6 * p, 1 * p, 2 * p, 2 * p, palette.H);
      // Visor slit
      this._pxRect(ctx, 5.5 * p, 3.5 * p, 5 * p, 1.5 * p, palette.K);
      this._pxRect(ctx, 6.5 * p, 4 * p, 1.5 * p, 0.8 * p, palette.c); // glowing visor eye
      // Horns
      this._pxRect(ctx, 3.5 * p, 0.5 * p, 2 * p, 2 * p, palette.G);
      this._pxRect(ctx, 10.5 * p, 0.5 * p, 2 * p, 2 * p, palette.G);
      this._pxRect(ctx, 3 * p, 0 * p, 1 * p, 1 * p, palette.W);
      this._pxRect(ctx, 12 * p, 0 * p, 1 * p, 1 * p, palette.W);

      // 5. Shield (Left Hand)
      this._pxRect(ctx, 1.5 * p, 6 * p, 3.5 * p, 6 * p, palette.E);
      this._pxRect(ctx, 2 * p, 6.5 * p, 2.5 * p, 5 * p, palette.e);
      this._pxRect(ctx, 1.5 * p, 6 * p, 3.5 * p, 0.8 * p, palette.G);
      this._pxRect(ctx, 3 * p, 6 * p, 0.8 * p, 6 * p, palette.G);

      // 6. Broadsword (Right Hand)
      // Guard & Hilt
      this._pxRect(ctx, 11 * p, 8 * p, 4 * p, 1 * p, palette.G);
      this._pxRect(ctx, 12.5 * p, 9 * p, 1 * p, 2 * p, palette.B);
      this._pxRect(ctx, 12 * p, 11 * p, 2 * p, 1 * p, palette.G);
      // Blade
      this._pxRect(ctx, 12.5 * p, 1 * p, 1 * p, 7 * p, palette.W);
      this._pxRect(ctx, 12 * p, 2 * p, 0.6 * p, 6 * p, palette.H);
      this._pxRect(ctx, 13 * p, 0.5 * p, 0.5 * p, 1 * p, palette.W);

      // Shoulder Pauldrons
      this._pxRect(ctx, 3.5 * p, 5.5 * p, 2 * p, 2 * p, palette.H);
      this._pxRect(ctx, 10.5 * p, 5.5 * p, 2 * p, 2 * p, palette.H);

      ctx.restore();
    },

    /**
     * Draw Mage Sprite
     * Features blue/purple hooded robe with gold trim, wizard hat, wooden staff with glowing cyan crystal.
     */
    drawMage(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const palette = {
        'R': '#3c40c6', // Robe main indigo/blue
        'r': '#575fcf', // Robe highlight
        'D': '#1e272e', // Robe deep shadow / cowl depth
        'G': '#ffd32a', // Gold trim
        'S': '#805600', // Staff wood
        's': '#b8e994', // Staff wood highlight
        'C': '#00d8d6', // Crystal magic core
        'c': '#7efff5', // Crystal glow light
        'F': '#ffcd94', // Skin
        'E': '#00d8d6'  // Glowing magical eyes
      };

      // 1. Robe Base & Flowing skirt
      this._pxRect(ctx, 4 * p, 6 * p, 8 * p, 9 * p, palette.R);
      this._pxRect(ctx, 3.5 * p, 9 * p, 9 * p, 6 * p, palette.R);
      this._pxRect(ctx, 5 * p, 6 * p, 2 * p, 8 * p, palette.r);
      // Gold trim along robe front & hem
      this._pxRect(ctx, 7.5 * p, 6 * p, 1 * p, 9 * p, palette.G);
      this._pxRect(ctx, 3.5 * p, 14.5 * p, 9 * p, 1 * p, palette.G);

      // 2. Feet / Shoes under robe
      this._pxRect(ctx, 5.5 * p, 15 * p, 2 * p, 1 * p, palette.D);
      this._pxRect(ctx, 8.5 * p, 15 * p, 2 * p, 1 * p, palette.D);

      // 3. Head & Cowl Shadow
      this._pxRect(ctx, 4.5 * p, 2.5 * p, 7 * p, 4 * p, palette.R);
      this._pxRect(ctx, 5 * p, 3.5 * p, 6 * p, 3 * p, palette.D);
      // Glowing magical eyes inside hood shadow
      this._pxRect(ctx, 6 * p, 4.5 * p, 1.2 * p, 1 * p, palette.E);
      this._pxRect(ctx, 8.8 * p, 4.5 * p, 1.2 * p, 1 * p, palette.E);

      // 4. Pointed Wizard Hat
      this._pxRect(ctx, 3 * p, 2.5 * p, 10 * p, 1.2 * p, palette.R); // Hat brim
      this._pxRect(ctx, 3 * p, 3.2 * p, 10 * p, 0.5 * p, palette.G); // Brim trim
      this._pxRect(ctx, 5 * p, 0.8 * p, 6 * p, 1.8 * p, palette.R);
      this._pxRect(ctx, 6 * p, -0.5 * p, 3.5 * p, 1.5 * p, palette.R);
      this._pxRect(ctx, 7 * p, -1.8 * p, 2 * p, 1.5 * p, palette.r);
      // Star on hat
      this._pxRect(ctx, 7.5 * p, 1 * p, 1 * p, 1 * p, palette.G);

      // 5. Magic Staff (Left side)
      this._pxRect(ctx, 2 * p, 1 * p, 1 * p, 14 * p, palette.S);
      this._pxRect(ctx, 2.3 * p, 2 * p, 0.4 * p, 12 * p, palette.s);
      // Crystal Orb top
      this._pxCircle(ctx, 2.5 * p, 0.5 * p, 1.8 * p, palette.C);
      this._pxCircle(ctx, 2.2 * p, 0.2 * p, 0.8 * p, palette.c);

      // Magic aura particles around orb
      this._pxRect(ctx, 0.5 * p, -0.5 * p, 0.8 * p, 0.8 * p, palette.c);
      this._pxRect(ctx, 4.2 * p, 0.8 * p, 0.8 * p, 0.8 * p, palette.c);
      this._pxRect(ctx, 1.8 * p, -1.8 * p, 0.8 * p, 0.8 * p, palette.c);

      // Sleeves & Hands
      this._pxRect(ctx, 2.5 * p, 6.5 * p, 2.5 * p, 3 * p, palette.R);
      this._pxRect(ctx, 11 * p, 6.5 * p, 2.5 * p, 3 * p, palette.R);
      this._pxRect(ctx, 2 * p, 8 * p, 1 * p, 1.2 * p, palette.F);
      this._pxRect(ctx, 13 * p, 8 * p, 1 * p, 1.2 * p, palette.F);

      ctx.restore();
    },

    /**
     * Draw Rogue Sprite
     * Features dark emerald hooded cloak, leather armor, dual venom-dipped daggers, glowing sharp eyes.
     */
    drawRogue(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const palette = {
        'C': '#1e272e', // Cloak dark charcoal
        'c': '#05c46b', // Cloak emerald accent
        'L': '#3d3d3d', // Leather armor
        'l': '#57606f', // Leather highlight
        'B': '#1e272e', // Belts / Boots
        'F': '#ffcd94', // Skin tone
        'E': '#00e871', // Keen green eyes
        'S': '#d2dae2', // Dagger steel
        'P': '#05c46b', // Poison glow
        'G': '#f1c40f'  // Buckle / rivets
      };

      // 1. Cloak & Shadows
      this._pxRect(ctx, 4 * p, 5 * p, 8 * p, 10 * p, palette.C);

      // 2. Legs & Boots (stealth posture)
      this._pxRect(ctx, 5 * p, 11 * p, 2 * p, 4.5 * p, palette.B);
      this._pxRect(ctx, 9 * p, 11 * p, 2 * p, 4.5 * p, palette.B);

      // 3. Studded Leather Vest & Belt
      this._pxRect(ctx, 5 * p, 6 * p, 6 * p, 5.5 * p, palette.L);
      this._pxRect(ctx, 5.5 * p, 6.5 * p, 1.5 * p, 4.5 * p, palette.l);
      // Rivets
      this._pxRect(ctx, 5.5 * p, 7 * p, 0.8 * p, 0.8 * p, palette.G);
      this._pxRect(ctx, 9.5 * p, 7 * p, 0.8 * p, 0.8 * p, palette.G);
      this._pxRect(ctx, 5.5 * p, 9 * p, 0.8 * p, 0.8 * p, palette.G);
      this._pxRect(ctx, 9.5 * p, 9 * p, 0.8 * p, 0.8 * p, palette.G);
      // Belt & Pouch
      this._pxRect(ctx, 4.5 * p, 10 * p, 7 * p, 1 * p, palette.B);
      this._pxRect(ctx, 7 * p, 10 * p, 1.5 * p, 1 * p, palette.G);
      this._pxRect(ctx, 9.5 * p, 9.8 * p, 1.5 * p, 1.5 * p, palette.L);

      // 4. Hooded Head & Face Mask
      this._pxRect(ctx, 4.5 * p, 1.5 * p, 7 * p, 5 * p, palette.C);
      this._pxRect(ctx, 5 * p, 2 * p, 6 * p, 1 * p, palette.c); // Hood trim
      // Masked face area
      this._pxRect(ctx, 5.5 * p, 3 * p, 5 * p, 2.5 * p, palette.C);
      this._pxRect(ctx, 6 * p, 3.2 * p, 1.5 * p, 0.8 * p, palette.E); // Left eye
      this._pxRect(ctx, 8.5 * p, 3.2 * p, 1.5 * p, 0.8 * p, palette.E); // Right eye

      // 5. Dual Daggers
      // Left Dagger
      this._pxRect(ctx, 1.5 * p, 6 * p, 1.2 * p, 5 * p, palette.S);
      this._pxRect(ctx, 1.5 * p, 5 * p, 1.2 * p, 1.5 * p, palette.P); // Poison tip
      this._pxRect(ctx, 1 * p, 11 * p, 2.2 * p, 0.8 * p, palette.G); // Hilt
      this._pxRect(ctx, 1.8 * p, 11.8 * p, 0.6 * p, 1.5 * p, palette.B);

      // Right Dagger
      this._pxRect(ctx, 13.3 * p, 6 * p, 1.2 * p, 5 * p, palette.S);
      this._pxRect(ctx, 13.3 * p, 5 * p, 1.2 * p, 1.5 * p, palette.P);
      this._pxRect(ctx, 12.8 * p, 11 * p, 2.2 * p, 0.8 * p, palette.G);
      this._pxRect(ctx, 13.6 * p, 11.8 * p, 0.6 * p, 1.5 * p, palette.B);

      // Arms / Bracers
      this._pxRect(ctx, 3 * p, 6.5 * p, 2 * p, 4 * p, palette.L);
      this._pxRect(ctx, 11 * p, 6.5 * p, 2 * p, 4 * p, palette.L);

      ctx.restore();
    },

    // --- ENEMIES ---

    /**
     * Draw Goblin Sprite
     * Features olive-green skin, pointed ears, sharp yellow fangs, red eyes, spiked wooden club.
     */
    drawGoblin(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const palette = {
        'G': '#44bd32', // Goblin skin olive green
        'g': '#27ae60', // Skin shadow
        'H': '#7bed9f', // Skin highlight
        'E': '#e74c3c', // Red eyes
        'e': '#f1c40f', // Yellow iris
        'T': '#ffffff', // Fangs
        'L': '#784e2d', // Leather loincloth
        'l': '#4a301a', // Loincloth shadow
        'W': '#5c3d1e', // Spiked club wood
        'S': '#7f8c8d'  // Club spikes
      };

      // Loincloth / Legs (crouched posture)
      this._pxRect(ctx, 5 * p, 11 * p, 2.5 * p, 4 * p, palette.g);
      this._pxRect(ctx, 8.5 * p, 11 * p, 2.5 * p, 4 * p, palette.g);
      this._pxRect(ctx, 4 * p, 9 * p, 8 * p, 3 * p, palette.L);
      this._pxRect(ctx, 6 * p, 10 * p, 4 * p, 3 * p, palette.l);

      // Goblin Torso & Arms
      this._pxRect(ctx, 4.5 * p, 5.5 * p, 7 * p, 4.5 * p, palette.G);
      this._pxRect(ctx, 5.5 * p, 5.5 * p, 2 * p, 3 * p, palette.H);

      // Pointed Goblin Ears (Large)
      this._pxRect(ctx, 1 * p, 2.5 * p, 4 * p, 2 * p, palette.G);
      this._pxRect(ctx, 0.5 * p, 2 * p, 1.5 * p, 1.5 * p, palette.g);
      this._pxRect(ctx, 11 * p, 2.5 * p, 4 * p, 2 * p, palette.G);
      this._pxRect(ctx, 14 * p, 2 * p, 1.5 * p, 1.5 * p, palette.g);

      // Head & Face
      this._pxRect(ctx, 4 * p, 1.5 * p, 8 * p, 5 * p, palette.G);
      this._pxRect(ctx, 5 * p, 1 * p, 6 * p, 1 * p, palette.H);

      // Menacing Eyes
      this._pxRect(ctx, 5 * p, 3 * p, 2 * p, 1.5 * p, palette.E);
      this._pxRect(ctx, 5.5 * p, 3.2 * p, 0.8 * p, 1 * p, palette.e);
      this._pxRect(ctx, 9 * p, 3 * p, 2 * p, 1.5 * p, palette.E);
      this._pxRect(ctx, 9.5 * p, 3.2 * p, 0.8 * p, 1 * p, palette.e);

      // Mouth & Underbite Fangs
      this._pxRect(ctx, 5.5 * p, 5 * p, 5 * p, 1 * p, palette.l);
      this._pxRect(ctx, 6 * p, 4.6 * p, 0.8 * p, 1 * p, palette.T);
      this._pxRect(ctx, 9.2 * p, 4.6 * p, 0.8 * p, 1 * p, palette.T);

      // Spiked Wooden Club (Right Arm)
      this._pxRect(ctx, 12 * p, 4 * p, 3 * p, 7 * p, palette.W);
      this._pxRect(ctx, 12.5 * p, 11 * p, 2 * p, 3 * p, palette.W);
      // Spikes on club
      this._pxRect(ctx, 11 * p, 5 * p, 1 * p, 1 * p, palette.S);
      this._pxRect(ctx, 15 * p, 6 * p, 1 * p, 1 * p, palette.S);
      this._pxRect(ctx, 11.5 * p, 8 * p, 1 * p, 1 * p, palette.S);

      ctx.restore();
    },

    /**
     * Draw Skeleton Sprite
     * Features ivory bone ribcage & skull, glowing red eye sockets, rusted sword and cracked shield.
     */
    drawSkeleton(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const palette = {
        'B': '#dcdde1', // Bone main white/ivory
        'b': '#f5f6fa', // Bone highlight
        'S': '#718093', // Bone shadow / metal gray
        'K': '#1e272e', // Hollow dark socket
        'E': '#e74c3c', // Glowing eye pinprick
        'R': '#c0392b', // Tattered red loincloth
        'I': '#e67e22', // Rust on sword
        'W': '#2f3640'  // Dark outline
      };

      // Tattered loincloth
      this._pxRect(ctx, 5 * p, 9.5 * p, 6 * p, 3 * p, palette.R);
      this._pxRect(ctx, 5.5 * p, 12 * p, 1.5 * p, 1.5 * p, palette.R);

      // Legs (Bony limbs)
      this._pxRect(ctx, 5.5 * p, 11 * p, 1 * p, 4 * p, palette.B);
      this._pxRect(ctx, 9.5 * p, 11 * p, 1 * p, 4 * p, palette.B);
      this._pxRect(ctx, 5 * p, 14.5 * p, 2 * p, 0.8 * p, palette.B);
      this._pxRect(ctx, 9 * p, 14.5 * p, 2 * p, 0.8 * p, palette.B);

      // Spine & Ribcage
      this._pxRect(ctx, 7.5 * p, 5.5 * p, 1 * p, 5 * p, palette.B); // Spine
      this._pxRect(ctx, 5 * p, 6 * p, 6 * p, 0.8 * p, palette.B);   // Rib 1
      this._pxRect(ctx, 5.2 * p, 7.2 * p, 5.6 * p, 0.8 * p, palette.B); // Rib 2
      this._pxRect(ctx, 5.5 * p, 8.4 * p, 5 * p, 0.8 * p, palette.B);   // Rib 3

      // Skull
      this._pxRect(ctx, 4.5 * p, 1 * p, 7 * p, 4.5 * p, palette.B);
      this._pxRect(ctx, 5 * p, 0.6 * p, 6 * p, 0.8 * p, palette.b);
      // Eye Sockets
      this._pxRect(ctx, 5.2 * p, 2.2 * p, 2 * p, 1.8 * p, palette.K);
      this._pxRect(ctx, 8.8 * p, 2.2 * p, 2 * p, 1.8 * p, palette.K);
      this._pxRect(ctx, 6 * p, 2.8 * p, 0.6 * p, 0.6 * p, palette.E); // Red pupil dot
      this._pxRect(ctx, 9.5 * p, 2.8 * p, 0.6 * p, 0.6 * p, palette.E);
      // Nose hole & Jaw teeth
      this._pxRect(ctx, 7.3 * p, 3.5 * p, 1.4 * p, 1 * p, palette.K);
      this._pxRect(ctx, 5.5 * p, 4.5 * p, 5 * p, 1 * p, palette.S);
      this._pxRect(ctx, 6 * p, 4.5 * p, 0.8 * p, 1 * p, palette.b);
      this._pxRect(ctx, 7.5 * p, 4.5 * p, 0.8 * p, 1 * p, palette.b);
      this._pxRect(ctx, 9 * p, 4.5 * p, 0.8 * p, 1 * p, palette.b);

      // Broken Shield (Left Arm)
      this._pxCircle(ctx, 3 * p, 8 * p, 2.5 * p, palette.S);
      this._pxCircle(ctx, 3 * p, 8 * p, 1.8 * p, palette.W);
      this._pxRect(ctx, 2.5 * p, 6 * p, 1 * p, 4 * p, palette.K); // Crack line

      // Rusted Sword (Right Arm)
      this._pxRect(ctx, 13 * p, 3 * p, 1 * p, 8 * p, palette.S);
      this._pxRect(ctx, 12.8 * p, 4 * p, 1 * p, 3 * p, palette.I); // Rust patch
      this._pxRect(ctx, 11.5 * p, 10 * p, 4 * p, 0.8 * p, palette.W);

      ctx.restore();
    },

    /**
     * Draw Dark Mage Enemy Sprite
     * Features obsidian hooded robes, skeletal skull face, dark purple magic staff, floating shadow aura.
     */
    drawDarkMage(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const palette = {
        'R': '#0d0d1a', // Obsidian dark robe
        'r': '#1b1425', // Robe highlight purple-black
        'V': '#8c7ae6', // Violet magic accents
        'v': '#9c88ff', // Bright purple glow
        'K': '#000000', // Pitch black void
        'S': '#c8d6e5', // Skull white face
        'E': '#e84118'  // Fiery crimson magic eyes
      };

      // 1. Dark Shadow Aura at base
      this._pxCircle(ctx, 8 * p, 14.5 * p, 5 * p, 'rgba(140, 122, 230, 0.25)');

      // 2. Obsidian Flowing Robe
      this._pxRect(ctx, 4 * p, 5 * p, 8 * p, 10 * p, palette.R);
      this._pxRect(ctx, 3 * p, 10 * p, 10 * p, 5 * p, palette.R);
      // Violet rune seams
      this._pxRect(ctx, 7.5 * p, 5 * p, 1 * p, 10 * p, palette.V);
      this._pxRect(ctx, 3 * p, 14.2 * p, 10 * p, 0.8 * p, palette.V);

      // 3. Shadowed Cowl & Skull Face
      this._pxRect(ctx, 4 * p, 1 * p, 8 * p, 5 * p, palette.R);
      this._pxRect(ctx, 4.5 * p, 1.8 * p, 7 * p, 3.8 * p, palette.K); // Cowl void inside
      // Skeletal Skull floating in darkness
      this._pxRect(ctx, 5.5 * p, 2.2 * p, 5 * p, 3 * p, palette.S);
      // Eye sockets with crimson flame
      this._pxRect(ctx, 6 * p, 2.8 * p, 1.5 * p, 1.2 * p, palette.K);
      this._pxRect(ctx, 8.5 * p, 2.8 * p, 1.5 * p, 1.2 * p, palette.K);
      this._pxRect(ctx, 6.3 * p, 3 * p, 0.8 * p, 0.8 * p, palette.E);
      this._pxRect(ctx, 8.8 * p, 3 * p, 0.8 * p, 0.8 * p, palette.E);

      // 4. Dark Bone Staff & Swirling Orb
      this._pxRect(ctx, 13 * p, 0 * p, 1 * p, 15 * p, palette.K);
      this._pxCircle(ctx, 13.5 * p, 0.5 * p, 2.2 * p, palette.V);
      this._pxCircle(ctx, 13.5 * p, 0.5 * p, 1.2 * p, palette.v);
      this._pxCircle(ctx, 13.2 * p, 0.2 * p, 0.5 * p, '#ffffff');

      // Floating dark energy particles
      this._pxRect(ctx, 11 * p, -1 * p, 0.8 * p, 0.8 * p, palette.v);
      this._pxRect(ctx, 15 * p, 2 * p, 0.8 * p, 0.8 * p, palette.v);

      ctx.restore();
    },

    /**
     * Draw Dragon Boss Sprite
     * Large scaly dragon with horns, wings, golden belly, razor claws, glowing throat flame.
     */
    drawDragon(ctx, x = 0, y = 0, width = 64, height = 64, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 32; // 32x32 resolution scale for detailed dragon
      const palette = {
        'R': '#c0392b', // Main dragon crimson scale
        'r': '#e74c3c', // Scale highlight
        'D': '#78281f', // Scale shadow
        'Y': '#f1c40f', // Golden belly / horn
        'y': '#f39c12', // Golden belly shadow
        'W': '#78281f', // Wing membrane dark
        'w': '#962d22', // Wing membrane light
        'E': '#f1c40f', // Slit glowing eye
        'F': '#e67e22', // Throat flame core
        'K': '#1e272e'  // Claws / horns dark shadow
      };

      // 1. Spanning Wings (Behind Body)
      // Left Wing
      this._pxRect(ctx, 2 * p, 6 * p, 10 * p, 12 * p, palette.W);
      this._pxRect(ctx, 4 * p, 8 * p, 7 * p, 8 * p, palette.w);
      // Wing struts
      this._pxRect(ctx, 2 * p, 5 * p, 10 * p, 2 * p, palette.D);
      this._pxRect(ctx, 1 * p, 4 * p, 2 * p, 2 * p, palette.Y); // Wing claw tip

      // Right Wing
      this._pxRect(ctx, 20 * p, 6 * p, 10 * p, 12 * p, palette.W);
      this._pxRect(ctx, 21 * p, 8 * p, 7 * p, 8 * p, palette.w);
      this._pxRect(ctx, 20 * p, 5 * p, 10 * p, 2 * p, palette.D);
      this._pxRect(ctx, 29 * p, 4 * p, 2 * p, 2 * p, palette.Y);

      // 2. Tail
      this._pxRect(ctx, 22 * p, 24 * p, 7 * p, 4 * p, palette.R);
      this._pxRect(ctx, 26 * p, 20 * p, 4 * p, 5 * p, palette.D);
      this._pxRect(ctx, 28 * p, 17 * p, 3 * p, 4 * p, palette.Y); // Spiked tail end

      // 3. Main Body & Golden Belly
      this._pxRect(ctx, 8 * p, 12 * p, 16 * p, 15 * p, palette.R);
      this._pxRect(ctx, 10 * p, 14 * p, 12 * p, 12 * p, palette.r);
      // Belly scales
      this._pxRect(ctx, 12 * p, 16 * p, 8 * p, 10 * p, palette.Y);
      this._pxRect(ctx, 13 * p, 17 * p, 6 * p, 8 * p, palette.y);

      // Horizontal belly ridges
      for (let ry = 18; ry < 26; ry += 3) {
        this._pxRect(ctx, 12 * p, ry * p, 8 * p, 0.8 * p, palette.y);
      }

      // 4. Legs & Razor Claws
      this._pxRect(ctx, 7 * p, 24 * p, 5 * p, 6 * p, palette.D);
      this._pxRect(ctx, 20 * p, 24 * p, 5 * p, 6 * p, palette.D);
      // Claws
      this._pxRect(ctx, 6 * p, 29 * p, 2 * p, 2 * p, palette.K);
      this._pxRect(ctx, 9 * p, 29 * p, 2 * p, 2 * p, palette.K);
      this._pxRect(ctx, 19 * p, 29 * p, 2 * p, 2 * p, palette.K);
      this._pxRect(ctx, 22 * p, 29 * p, 2 * p, 2 * p, palette.K);

      // 5. Neck & Fierce Head
      this._pxRect(ctx, 11 * p, 6 * p, 10 * p, 8 * p, palette.R);
      this._pxRect(ctx, 10 * p, 3 * p, 12 * p, 6 * p, palette.r);
      // Horns
      this._pxRect(ctx, 8 * p, 0 * p, 3 * p, 4 * p, palette.Y);
      this._pxRect(ctx, 21 * p, 0 * p, 3 * p, 4 * p, palette.Y);

      // Snout & Mouth
      this._pxRect(ctx, 9 * p, 6 * p, 14 * p, 3.5 * p, palette.D);
      this._pxRect(ctx, 10 * p, 7.5 * p, 12 * p, 1 * p, palette.K); // Mouth slit
      // Fangs
      this._pxRect(ctx, 12 * p, 7.5 * p, 1 * p, 1.5 * p, '#ffffff');
      this._pxRect(ctx, 19 * p, 7.5 * p, 1 * p, 1.5 * p, '#ffffff');

      // Slit Reptilian Eye
      this._pxRect(ctx, 12 * p, 3.5 * p, 3 * p, 2 * p, palette.E);
      this._pxRect(ctx, 13 * p, 3.5 * p, 1 * p, 2 * p, palette.K); // Vertical slit pupil
      this._pxRect(ctx, 17 * p, 3.5 * p, 3 * p, 2 * p, palette.E);
      this._pxRect(ctx, 18 * p, 3.5 * p, 1 * p, 2 * p, palette.K);

      // Glowing Fire throat breath effect
      this._pxCircle(ctx, 16 * p, 9 * p, 2.5 * p, palette.F);
      this._pxCircle(ctx, 16 * p, 9 * p, 1.2 * p, palette.Y);

      ctx.restore();
    },

    // --- MAP TILES ---

    /**
     * Draw Grass Tile
     * Rich multi-toned green base, soil patches, grass blade tufts, wildflowers and pebbles.
     */
    drawGrass(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      // Base grass gradient
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#2ed573');
      grad.addColorStop(1, '#26af5f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Texture color palette
      const darkGreen = '#10ac84';
      const lightGreen = '#7bed9f';
      const soil = '#1e8449';
      const flowerRed = '#ff4757';
      const flowerYellow = '#ffa502';
      const pebble = '#a4b0be';

      // 1. Soil patches
      this._pxRect(ctx, 2 * p, 3 * p, 3 * p, 2 * p, soil);
      this._pxRect(ctx, 10 * p, 11 * p, 4 * p, 2 * p, soil);

      // 2. Grass blade tufts (procedural pixel tufts)
      const tufts = [
        {tx: 1, ty: 1}, {tx: 7, ty: 2}, {tx: 12, ty: 4},
        {tx: 4, ty: 7}, {tx: 9, ty: 8}, {tx: 14, ty: 10},
        {tx: 2, ty: 12}, {tx: 6, ty: 13}, {tx: 11, ty: 14}
      ];

      tufts.forEach(t => {
        const MathX = t.tx * p;
        const MathY = t.ty * p;
        this._pxRect(ctx, MathX, MathY, p, 2 * p, darkGreen);
        this._pxRect(ctx, MathX + p, MathY - p, p, 2 * p, lightGreen);
      });

      // 3. Wildflowers
      this._pxRect(ctx, 3 * p, 8 * p, p, p, flowerRed);
      this._pxRect(ctx, 13 * p, 2 * p, p, p, flowerYellow);
      this._pxRect(ctx, 8 * p, 12 * p, p, p, flowerRed);

      // 4. Tiny Pebbles
      this._pxRect(ctx, 6 * p, 4 * p, p, p, pebble);
      this._pxRect(ctx, 1 * p, 14 * p, p, p, pebble);

      ctx.restore();
    },

    /**
     * Draw Stone Wall Tile
     * Masonry slate grey brick pattern, mortar joints, highlights, cracks, creeping moss.
     */
    drawStoneWall(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      ctx.fillStyle = '#2f3542'; // Dark mortar base
      ctx.fillRect(0, 0, width, height);

      const brickBase = '#57606f';
      const brickHigh = '#747d8c';
      const brickShadow = '#353b48';
      const moss = '#2ed573';

      // Brick rows layout (4 rows of bricks)
      const rows = [
        { y: 0, height: 3.5, offsets: [0, 8] },
        { y: 4, height: 3.5, offsets: [4, 12] },
        { y: 8, height: 3.5, offsets: [0, 8] },
        { y: 12, height: 3.5, offsets: [4, 12] }
      ];

      rows.forEach(row => {
        const ry = row.y * p;
        const rh = row.height * p;
        for (let bx = 0; bx < 16; bx += 8) {
          const bxOffset = (bx + row.offsets[0]) % 16;
          const bw = 7.2 * p;

          // Main brick body
          this._pxRect(ctx, bxOffset * p, ry, bw, rh, brickBase);
          // Highlight on top & left
          this._pxRect(ctx, bxOffset * p, ry, bw, 0.8 * p, brickHigh);
          this._pxRect(ctx, bxOffset * p, ry, 0.8 * p, rh, brickHigh);
          // Shadow on bottom & right
          this._pxRect(ctx, bxOffset * p, ry + rh - 0.8 * p, bw, 0.8 * p, brickShadow);
        }
      });

      // Moss highlights in corners/cracks
      this._pxRect(ctx, 0, 14 * p, 3 * p, 2 * p, moss);
      this._pxRect(ctx, 7 * p, 7.5 * p, 2 * p, 1 * p, moss);
      this._pxRect(ctx, 13 * p, 0, 3 * p, 1.5 * p, moss);

      ctx.restore();
    },

    /**
     * Draw Water Tile
     * Wavy water surface with ripples, light highlights, and depth gradient. Supports time animation frame.
     */
    drawWater(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const animOffset = options.time ? (options.time * 0.003) % (Math.PI * 2) : 0;
      
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#1e3799');
      grad.addColorStop(1, '#0c2461');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rippleLight = '#82ccdd';
      const rippleMid = '#6a89cc';

      const p = width / 16;

      // Draw wave ripple lines
      for (let r = 0; r < 4; r++) {
        const waveY = (r * 4 + 2) * p;
        ctx.fillStyle = (r % 2 === 0) ? rippleLight : rippleMid;

        ctx.beginPath();
        for (let wx = 0; wx <= width; wx += p) {
          const shift = Math.sin(wx * 0.2 + animOffset + r) * (1.5 * p);
          if (wx === 0) ctx.moveTo(wx, waveY + shift);
          else ctx.lineTo(wx, waveY + shift);
        }
        ctx.lineTo(width, waveY + 1.2 * p);
        ctx.lineTo(0, waveY + 1.2 * p);
        ctx.closePath();
        ctx.fill();
      }

      // Specular foam dots
      this._pxRect(ctx, 3 * p, 4 * p, 2 * p, p, '#ffffff');
      this._pxRect(ctx, 11 * p, 10 * p, 3 * p, p, '#ffffff');
      this._pxRect(ctx, 6 * p, 14 * p, 2 * p, p, '#ffffff');

      ctx.restore();
    },

    /**
     * Draw Chest Tile
     * Oak wood body, gold/brass reinforcement bands, lock keyhole. Supports options.open.
     */
    drawChest(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const isOpen = options.open || false;

      const palette = {
        'W': '#784e2d', // Wood main
        'w': '#4a301a', // Wood shadow/grain
        'G': '#e1b12c', // Gold band
        'g': '#fbc531', // Gold highlight
        'B': '#1e272e', // Lock black
        'T': '#f1c40f'  // Treasure glow inside
      };

      // Background ground cutout if needed
      ctx.clearRect(0, 0, width, height);

      if (!isOpen) {
        // Closed Chest
        // Main box body
        this._pxRect(ctx, 2 * p, 4 * p, 12 * p, 10 * p, palette.W);
        this._pxRect(ctx, 2 * p, 7 * p, 12 * p, 1 * p, palette.w); // Lid seam

        // Curved Lid top
        this._pxRect(ctx, 2.5 * p, 3 * p, 11 * p, 1.5 * p, palette.W);

        // Gold Metal Straps / Bands
        this._pxRect(ctx, 3.5 * p, 3 * p, 2 * p, 11 * p, palette.G);
        this._pxRect(ctx, 4 * p, 3 * p, 0.8 * p, 11 * p, palette.g);
        this._pxRect(ctx, 10.5 * p, 3 * p, 2 * p, 11 * p, palette.G);
        this._pxRect(ctx, 11 * p, 3 * p, 0.8 * p, 11 * p, palette.g);

        // Lock Plate & Keyhole
        this._pxRect(ctx, 7 * p, 6.5 * p, 2 * p, 2.5 * p, palette.G);
        this._pxRect(ctx, 7.6 * p, 7.2 * p, 0.8 * p, 1.2 * p, palette.B);

        // Bottom shadow
        this._pxRect(ctx, 2 * p, 13.5 * p, 12 * p, 1 * p, palette.w);
      } else {
        // Open Chest with Glowing Treasure
        // Chest Base
        this._pxRect(ctx, 2 * p, 7 * p, 12 * p, 7 * p, palette.W);

        // Open Lid propped up behind
        this._pxRect(ctx, 2 * p, 1 * p, 12 * p, 5 * p, palette.w);
        this._pxRect(ctx, 3.5 * p, 1 * p, 2 * p, 5 * p, palette.G);
        this._pxRect(ctx, 10.5 * p, 1 * p, 2 * p, 5 * p, palette.G);

        // Glowing Treasure Inside Core
        this._pxRect(ctx, 3 * p, 5.5 * p, 10 * p, 3 * p, palette.T);
        this._pxRect(ctx, 4 * p, 5 * p, 8 * p, 2 * p, '#ffffff');

        // Gold Bands on Base
        this._pxRect(ctx, 3.5 * p, 7 * p, 2 * p, 7 * p, palette.G);
        this._pxRect(ctx, 10.5 * p, 7 * p, 2 * p, 7 * p, palette.G);

        // Lock Plate
        this._pxRect(ctx, 7 * p, 7.5 * p, 2 * p, 2 * p, palette.G);
        this._pxRect(ctx, 7.6 * p, 8 * p, 0.8 * p, 1 * p, palette.B);
      }

      ctx.restore();
    },

    /**
     * Draw Door Tile
     * Arched stone surround, wooden door with iron hinges & ring handle. Supports options.open.
     */
    drawDoor(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const isOpen = options.open || false;

      // Stone Frame Arch
      this._pxRect(ctx, 0, 0, 16 * p, 16 * p, '#57606f');
      this._pxRect(ctx, 1 * p, 1 * p, 14 * p, 15 * p, '#747d8c');

      // Inner Door Cutout / Background
      this._pxRect(ctx, 2.5 * p, 2.5 * p, 11 * p, 13.5 * p, '#1e272e');

      if (!isOpen) {
        // Closed Wood Door
        this._pxRect(ctx, 2.5 * p, 2.5 * p, 11 * p, 13.5 * p, '#4a301a');

        // Wood Plank Lines
        this._pxRect(ctx, 5.5 * p, 2.5 * p, 0.8 * p, 13.5 * p, '#2f1e10');
        this._pxRect(ctx, 8.5 * p, 2.5 * p, 0.8 * p, 13.5 * p, '#2f1e10');
        this._pxRect(ctx, 11.5 * p, 2.5 * p, 0.8 * p, 13.5 * p, '#2f1e10');

        // Iron Hinges
        this._pxRect(ctx, 2.5 * p, 4 * p, 4 * p, 1.2 * p, '#2f3640');
        this._pxRect(ctx, 2.5 * p, 11 * p, 4 * p, 1.2 * p, '#2f3640');

        // Iron Ring Handle
        this._pxCircle(ctx, 11 * p, 8.5 * p, 1.2 * p, '#2f3640');
        this._pxCircle(ctx, 11 * p, 8.5 * p, 0.6 * p, '#4a301a');
      } else {
        // Open Door (Ajar revealing dark doorway)
        this._pxRect(ctx, 2.5 * p, 2.5 * p, 4 * p, 13.5 * p, '#2f1e10'); // Door edge swung open
      }

      ctx.restore();
    },

    /**
     * Draw Staircase Tile
     * Stone steps in perspective (down or up). Supports options.direction ('down' | 'up').
     */
    drawStaircase(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const p = width / 16;
      const direction = options.direction || 'down';

      ctx.fillStyle = '#1e272e';
      ctx.fillRect(0, 0, width, height);

      const stepsCount = 5;
      const stepHeight = 16 / stepsCount;

      for (let i = 0; i < stepsCount; i++) {
        const stepY = i * stepHeight * p;
        const inset = (direction === 'down' ? i : (stepsCount - 1 - i)) * 1.2 * p;
        const stepW = 16 * p - inset * 2;

        // Step Riser (Shadow)
        this._pxRect(ctx, inset, stepY, stepW, stepHeight * p, '#353b48');
        // Step Tread (Highlight surface)
        this._pxRect(ctx, inset, stepY, stepW, stepHeight * 0.5 * p, '#747d8c');
        this._pxRect(ctx, inset, stepY, stepW, 0.8 * p, '#a4b0be'); // Edge highlight
      }

      ctx.restore();
    },

    // --- PARTICLE EFFECTS ---

    /**
     * Draw Sword Slash Effect
     * Dynamic arc wave with bright core, cyan glow, and motion spark lines.
     */
    drawSwordSlash(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const cx = width / 2;
      const cy = height / 2;
      const r = width * 0.4;

      // Outer Cyan Arc Glow
      ctx.strokeStyle = 'rgba(0, 216, 214, 0.8)';
      ctx.lineWidth = width * 0.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 1.85);
      ctx.stroke();

      // Inner White Core Blade Wave
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = width * 0.1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.9, Math.PI * 1.8);
      ctx.stroke();

      // Flying sparks
      const p = width / 16;
      this._pxRect(ctx, 13 * p, 2 * p, 2 * p, 0.8 * p, '#7efff5');
      this._pxRect(ctx, 14 * p, 5 * p, 1.5 * p, 0.8 * p, '#ffffff');
      this._pxRect(ctx, 2 * p, 13 * p, 2 * p, 0.8 * p, '#7efff5');

      ctx.restore();
    },

    /**
     * Draw Fireball Glow Effect
     * Concentric fiery radial explosion (white core -> yellow -> orange -> crimson translucent corona).
     */
    drawFireballGlow(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const cx = width / 2;
      const cy = height / 2;

      // Radial Flame Gradient
      const grad = ctx.createRadialGradient(cx, cy, width * 0.05, cx, cy, width * 0.48);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#f1c40f');
      grad.addColorStop(0.6, '#e67e22');
      grad.addColorStop(0.85, '#e74c3c');
      grad.addColorStop(1, 'rgba(231, 76, 60, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, width * 0.48, 0, Math.PI * 2);
      ctx.fill();

      // Ember Particles
      const p = width / 16;
      this._pxRect(ctx, 3 * p, 3 * p, 1.5 * p, 1.5 * p, '#ffbe76');
      this._pxRect(ctx, 12 * p, 2 * p, 1.2 * p, 1.2 * p, '#ff7979');
      this._pxRect(ctx, 14 * p, 12 * p, 1.5 * p, 1.5 * p, '#badc58');

      ctx.restore();
    },

    /**
     * Draw Heal Sparkle Effect
     * Emerald/gold luminous beam aura with 4-point glowing sparkle stars.
     */
    drawHealSparkle(ctx, x = 0, y = 0, width = 32, height = 32, options = {}) {
      ctx.save();
      ctx.translate(x, y);

      const cx = width / 2;
      const cy = height / 2;

      // Soft green radial aura
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.45);
      grad.addColorStop(0, 'rgba(85, 239, 196, 0.8)');
      grad.addColorStop(0.6, 'rgba(46, 213, 115, 0.4)');
      grad.addColorStop(1, 'rgba(46, 213, 115, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, width * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // 4-Point Sparkle Star helper
      const drawStar = (sx, sy, sz, color) => {
        ctx.fillStyle = color;
        this._pxRect(ctx, sx - sz, sy - sz * 0.3, sz * 2, sz * 0.6, color);
        this._pxRect(ctx, sx - sz * 0.3, sy - sz, sz * 0.6, sz * 2, color);
        this._pxRect(ctx, sx - sz * 0.4, sy - sz * 0.4, sz * 0.8, sz * 0.8, '#ffffff');
      };

      drawStar(cx, cy - height * 0.15, width * 0.2, '#55efc4');
      drawStar(cx - width * 0.25, cy + height * 0.1, width * 0.14, '#7bed9f');
      drawStar(cx + width * 0.22, cy + height * 0.15, width * 0.16, '#2ed573');

      ctx.restore();
    },

    // --- HELPER FUNCTION FOR CREATING OFFSCREEN CANVAS SPRITES ---
    createCanvasSprite(spriteName, width = 32, height = 32, options = {}) {
      if (typeof document !== 'undefined') {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        const methodName = 'draw' + spriteName.charAt(0).toUpperCase() + spriteName.slice(1);
        if (typeof this[methodName] === 'function') {
          this[methodName](ctx, 0, 0, width, height, options);
          return canvas;
        } else {
          console.warn(`RPGSprites: Unknown sprite type '${spriteName}'`);
        }
      }
      return null;
    }
  };

  root.RPGSprites = RPGSprites;

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
