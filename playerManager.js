const fs = require('fs');
const path = require('path');

const DATA_DIR = './gameData';

class PlayerManager {
  constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  getPlayerFilePath(userId) {
    return path.join(DATA_DIR, `${userId}.json`);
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
    const xpNeeded = player.stats.level * 100;
    if (player.stats.experience >= xpNeeded) {
      player.stats.level++;
      player.stats.experience -= xpNeeded;
      player.stats.maxHealth += 20;
      player.stats.health = player.stats.maxHealth;
      this.savePlayer(player);
      return true;
    }
    this.savePlayer(player);
    return false;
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

module.exports = new PlayerManager();
