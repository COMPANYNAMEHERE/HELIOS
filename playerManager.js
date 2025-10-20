const fs = require('node:fs');
const path = require('node:path');

class PlayerManager {
  constructor(options = {}) {
    const configuredDir = options.dataDir || process.env.HELIOS_DATA_DIR;
    this.dataDir = path.resolve(configuredDir || path.join(__dirname, 'gameData'));
    this.ensureDataDir();
  }

  ensureDataDir() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  getPlayerFilePath(userId) {
    const safeId = String(userId).replace(/[^0-9a-zA-Z_-]/g, '');
    const fileName = safeId.length > 0 ? safeId : 'player';
    return path.join(this.dataDir, `${fileName}.json`);
  }

  createNewPlayer(userId, username) {
    return {
      userId,
      username,
      stats: {
        health: 100,
        maxHealth: 100,
        techSkill: 5,
        stealth: 5,
        combat: 5,
        experience: 0,
        level: 1,
        credits: 100
      },
      inventory: {
        items: [],
        augmentations: []
      },
      progress: {
        currentNode: 'start',
        completedNodes: [],
        flags: {}
      },
      createdAt: new Date().toISOString(),
      lastPlayed: new Date().toISOString()
    };
  }

  loadPlayer(userId) {
    const filePath = this.getPlayerFilePath(userId);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error loading player ${userId}:`, error);
      return null;
    }
  }

  savePlayer(playerData) {
    this.ensureDataDir();
    const filePath = this.getPlayerFilePath(playerData.userId);
    playerData.lastPlayed = new Date().toISOString();
    try {
      fs.writeFileSync(filePath, JSON.stringify(playerData, null, 2));
      return true;
    } catch (error) {
      console.error(`Error saving player ${playerData.userId}:`, error);
      return false;
    }
  }

  getOrCreatePlayer(userId, username) {
    let player = this.loadPlayer(userId);
    if (!player) {
      player = this.createNewPlayer(userId, username);
      this.savePlayer(player);
    }
    return player;
  }

  addItem(player, item) {
    player.inventory.items.push(item);
    this.savePlayer(player);
  }

  addAugmentation(player, aug) {
    player.inventory.augmentations.push(aug);
    this.applyAugmentationEffects(player, aug);
    this.savePlayer(player);
  }

  applyAugmentationEffects(player, aug) {
    if (aug.effects) {
      if (aug.effects.techSkill) player.stats.techSkill += aug.effects.techSkill;
      if (aug.effects.stealth) player.stats.stealth += aug.effects.stealth;
      if (aug.effects.combat) player.stats.combat += aug.effects.combat;
      if (aug.effects.maxHealth) {
        player.stats.maxHealth += aug.effects.maxHealth;
        player.stats.health = Math.min(player.stats.health, player.stats.maxHealth);
      }
    }
  }

  addExperience(player, amount) {
    player.stats.experience += amount;
    let levelsGained = 0;
    let xpNeeded = player.stats.level * 100;

    while (player.stats.experience >= xpNeeded) {
      player.stats.experience -= xpNeeded;
      player.stats.level++;
      player.stats.maxHealth += 20;
      player.stats.health = player.stats.maxHealth;
      levelsGained++;
      xpNeeded = player.stats.level * 100;
    }

    this.savePlayer(player);
    return levelsGained;
  }

  modifyHealth(player, amount) {
    player.stats.health = Math.max(0, Math.min(player.stats.maxHealth, player.stats.health + amount));
    this.savePlayer(player);
  }

  setProgress(player, nodeId) {
    if (!player.progress.completedNodes.includes(player.progress.currentNode)) {
      player.progress.completedNodes.push(player.progress.currentNode);
    }
    player.progress.currentNode = nodeId;
    this.savePlayer(player);
  }

  setFlag(player, flag, value) {
    player.progress.flags[flag] = value;
    this.savePlayer(player);
  }
}

const defaultManager = new PlayerManager();
module.exports = defaultManager;
module.exports.PlayerManager = PlayerManager;
