const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { dialogueNodes } = require('./encounters');
const playerManager = require('./playerManager');

class DialogueTree {
  getNode(nodeId) {
    return dialogueNodes[nodeId] || dialogueNodes.start;
  }

  rollDice(max = 20) {
    return Math.floor(Math.random() * max) + 1;
  }

  checkSkill(player, skill, difficulty) {
    const skillValue = player.stats[skill] || 0;
    const roll = this.rollDice(20);
    const total = skillValue + roll;
    return {
      success: total >= difficulty,
      roll,
      skillValue,
      total,
      difficulty
    };
  }

  canAfford(player, cost) {
    return !cost || player.stats.credits >= cost;
  }

  processReward(player, reward) {
    const messages = [];
    
    if (reward.credits) {
      player.stats.credits += reward.credits;
      messages.push(`💰 +${reward.credits} credits`);
    }
    
    if (reward.experience) {
      const leveledUp = playerManager.addExperience(player, reward.experience);
      messages.push(`⭐ +${reward.experience} XP`);
      if (leveledUp) {
        messages.push(`🎉 **LEVEL UP!** You are now level ${player.stats.level}!`);
      }
    }
    
    if (reward.health) {
      playerManager.modifyHealth(player, reward.health);
      messages.push(`❤️ +${reward.health} HP`);
    }
    
    if (reward.item) {
      if (reward.item.type === 'augmentation') {
        playerManager.addAugmentation(player, reward.item);
        messages.push(`🔧 Augmentation installed: **${reward.item.name}**`);
      } else {
        playerManager.addItem(player, reward.item);
        messages.push(`📦 Acquired: **${reward.item.name}**`);
      }
    }

    playerManager.savePlayer(player);
    return messages;
  }

  createEmbed(node, player, additionalInfo = '') {
    const embed = new EmbedBuilder()
      .setColor(0x00D9FF)
      .setTitle(node.title || 'HELIOS')
      .setDescription(node.text + (additionalInfo ? '\n\n' + additionalInfo : ''))
      .setFooter({ text: `Level ${player.stats.level} | HP: ${player.stats.health}/${player.stats.maxHealth} | Credits: ${player.stats.credits}` })
      .setTimestamp();

    return embed;
  }

  createButtons(choices, player, nodeId) {
    const rows = [];
    const buttonsPerRow = 5;
    
    for (let i = 0; i < choices.length; i += buttonsPerRow) {
      const row = new ActionRowBuilder();
      const rowChoices = choices.slice(i, i + buttonsPerRow);
      
      for (let j = 0; j < rowChoices.length; j++) {
        const choice = rowChoices[j];
        const customId = `${nodeId}_${i + j}`;
        
        let label = choice.text;
        if (label.length > 80) {
          label = label.substring(0, 77) + '...';
        }
        
        let disabled = false;
        if (choice.cost && !this.canAfford(player, choice.cost)) {
          disabled = true;
          label += ` (${choice.cost} credits)`;
        }
        
        const button = new ButtonBuilder()
          .setCustomId(customId)
          .setLabel(label)
          .setStyle(choice.skillCheck ? ButtonStyle.Primary : ButtonStyle.Secondary)
          .setDisabled(disabled);
        
        row.addComponents(button);
      }
      
      rows.push(row);
    }
    
    return rows;
  }

  async handleChoice(player, node, choiceIndex) {
    const choice = node.choices[choiceIndex];
    if (!choice) return null;

    let nextNodeId = choice.nextNode;
    let resultMessages = [];

    if (choice.cost) {
      if (!this.canAfford(player, choice.cost)) {
        return {
          error: true,
          message: `❌ Not enough credits! You need ${choice.cost} credits but only have ${player.stats.credits}.`
        };
      }
      player.stats.credits -= choice.cost;
      resultMessages.push(`💸 Paid ${choice.cost} credits`);
      playerManager.savePlayer(player);
    }

    if (choice.skillCheck) {
      const result = this.checkSkill(player, choice.skillCheck, choice.difficulty);
      const skillName = choice.skillCheck.replace(/([A-Z])/g, ' $1').trim();
      
      resultMessages.push(`\n🎲 **${skillName.toUpperCase()} CHECK**`);
      resultMessages.push(`Rolled: ${result.roll} + ${result.skillValue} = ${result.total}`);
      resultMessages.push(`Difficulty: ${result.difficulty}`);
      
      if (result.success) {
        resultMessages.push(`✅ **SUCCESS!**`);
        if (choice.successNode) {
          nextNodeId = choice.successNode;
        }
      } else {
        resultMessages.push(`❌ **FAILURE!**`);
        if (choice.failureNode) {
          nextNodeId = choice.failureNode;
        } else {
          const failNode = this.getNode(nextNodeId);
          if (failNode.type === 'skillCheck' && failNode.failureNode) {
            nextNodeId = failNode.failureNode;
          }
        }
      }
    }

    if (node.reward) {
      const rewardMessages = this.processReward(player, node.reward);
      resultMessages = resultMessages.concat(rewardMessages);
    }

    playerManager.setProgress(player, nextNodeId);

    return {
      nextNodeId,
      messages: resultMessages.join('\n')
    };
  }

  async handleCombat(player, node) {
    if (!player.combat) {
      player.combat = {};
    }
    
    if (!player.combat[node.id]) {
      player.combat[node.id] = {
        enemyHealth: node.enemy.health,
        enemyMaxHealth: node.enemy.health
      };
    }
    
    const combatState = player.combat[node.id];
    const enemy = node.enemy;
    const playerDamage = 10 + player.stats.combat * 2;
    const enemyDamage = enemy.damage;
    
    const playerRoll = this.rollDice(20) + player.stats.combat;
    const enemyRoll = this.rollDice(20);
    
    let result = '';
    
    if (playerRoll > enemyRoll) {
      result = `⚔️ You attack the ${enemy.name}!\n`;
      result += `🎲 Your roll: ${playerRoll} vs Enemy: ${enemyRoll}\n`;
      result += `💥 You deal ${playerDamage} damage!\n`;
      
      combatState.enemyHealth -= playerDamage;
      
      if (combatState.enemyHealth <= 0) {
        result += `✅ **VICTORY!** The ${enemy.name} is defeated!\n`;
        this.processReward(player, { experience: 50, credits: 100 });
        result += `⭐ +50 XP | 💰 +100 credits`;
        delete player.combat[node.id];
        playerManager.savePlayer(player);
        return {
          success: true,
          message: result,
          nextNodeId: node.successNode
        };
      } else {
        result += `The ${enemy.name} has ${combatState.enemyHealth}/${combatState.enemyMaxHealth} HP remaining.`;
        playerManager.savePlayer(player);
        return {
          success: false,
          message: result,
          nextNodeId: node.id
        };
      }
    } else {
      result = `⚔️ The ${enemy.name} attacks!\n`;
      result += `🎲 Enemy roll: ${enemyRoll} vs Your: ${playerRoll}\n`;
      result += `💥 You take ${enemyDamage} damage!\n`;
      
      playerManager.modifyHealth(player, -enemyDamage);
      
      if (player.stats.health <= 0) {
        result += `💀 **DEFEATED!** You've been knocked out...\n`;
        player.stats.health = 50;
        player.stats.credits = Math.floor(player.stats.credits * 0.5);
        delete player.combat[node.id];
        playerManager.savePlayer(player);
        return {
          success: false,
          message: result,
          nextNodeId: node.failureNode || 'start'
        };
      } else {
        result += `❤️ Your health: ${player.stats.health}/${player.stats.maxHealth}\n`;
        result += `Enemy: ${combatState.enemyHealth}/${combatState.enemyMaxHealth} HP`;
        playerManager.savePlayer(player);
        return {
          success: false,
          message: result,
          nextNodeId: node.id
        };
      }
    }
  }

  async handleShop(player, node, itemIndex) {
    if (itemIndex === undefined) {
      return null;
    }

    const item = node.items[itemIndex];
    if (!item) {
      return { error: true, message: '❌ Invalid item selection.' };
    }

    if (player.stats.credits < item.cost) {
      return {
        error: true,
        message: `❌ Not enough credits! ${item.name} costs ${item.cost} credits, you have ${player.stats.credits}.`
      };
    }

    player.stats.credits -= item.cost;
    
    let resultMessage = `✅ Purchased **${item.name}** for ${item.cost} credits!\n`;
    
    if (item.type === 'augmentation') {
      playerManager.addAugmentation(player, item);
      resultMessage += `🔧 Augmentation installed!\n`;
      if (item.effects) {
        const effects = Object.entries(item.effects)
          .map(([key, value]) => `+${value} ${key}`)
          .join(', ');
        resultMessage += `Effects: ${effects}`;
      }
    } else if (item.type === 'consumable' && item.effects) {
      if (item.effects.health) {
        playerManager.modifyHealth(player, item.effects.health);
        resultMessage += `❤️ Restored ${item.effects.health} HP!`;
      }
    } else {
      playerManager.addItem(player, item);
      resultMessage += `📦 Added to inventory.`;
    }

    return {
      success: true,
      message: resultMessage
    };
  }
}

module.exports = new DialogueTree();
