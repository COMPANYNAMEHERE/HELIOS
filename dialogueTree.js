let ActionRowBuilder;
let ButtonBuilder;
let ButtonStyle;
let EmbedBuilder;

try {
  ({ ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js'));
} catch (error) {
  if (process.env.HELIOS_TEST_STUBS === 'true') {
    ({ ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('./test-helpers/discordStub'));
  } else {
    throw error;
  }
}

const { dialogueNodes } = require('./encounters');
const playerManager = require('./playerManager');

class DialogueTree {
  getNode(nodeId) {
    return dialogueNodes[nodeId] || dialogueNodes.start;
  }

  rollDice(max = 20) {
    return Math.floor(Math.random() * max) + 1;
  }

  formatEffectValue(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return value;
    }
    return value >= 0 ? `+${value}` : `${value}`;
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
    if (!reward || typeof reward !== 'object') {
      return [];
    }

    const messages = [];
    
    if (typeof reward.credits === 'number' && reward.credits !== 0) {
      const previousCredits = player.stats.credits;
      const newCredits = Math.max(0, previousCredits + reward.credits);
      player.stats.credits = newCredits;
      const delta = newCredits - previousCredits;

      if (delta !== 0) {
        const formatted = delta > 0 ? `+${delta}` : `${delta}`;
        const suffix = delta > 0 ? ' credits' : ' credits lost';
        messages.push(`?? ${formatted}${suffix}`);
      }
    }
    
    if (typeof reward.experience === 'number' && reward.experience !== 0) {
      const levelsGained = playerManager.addExperience(player, reward.experience);
      const formatted = reward.experience > 0 ? `+${reward.experience}` : `${reward.experience}`;
      messages.push(`? ${formatted} XP`);
      if (levelsGained > 0) {
        messages.push(`?? **LEVEL UP!** You are now level ${player.stats.level}!`);
      }
    }
    
    if (typeof reward.health === 'number' && reward.health !== 0) {
      const previousHealth = player.stats.health;
      playerManager.modifyHealth(player, reward.health);
      const delta = player.stats.health - previousHealth;
      if (delta !== 0) {
        const formatted = delta > 0 ? `+${delta}` : `${delta}`;
        messages.push(`?? ${formatted} HP`);
      }
    }
    
    if (reward.item) {
      if (reward.item.type === 'augmentation') {
        playerManager.addAugmentation(player, reward.item);
        messages.push(`?? Augmentation installed: **${reward.item.name}**`);
      } else {
        playerManager.addItem(player, reward.item);
        messages.push(`?? Acquired: **${reward.item.name}**`);
      }
    }

    playerManager.savePlayer(player);
    return messages;
  }

  createEmbed(node, player, additionalInfo = '') {
    if (!node) {
      throw new Error('Attempted to render undefined dialogue node.');
    }

    const sections = [];
    if (node.text) {
      sections.push(node.text);
    }

    if (node.type === 'shop' && Array.isArray(node.items) && node.items.length > 0) {
      const itemLines = node.items.map((item, index) => {
        const costValue = typeof item.cost === 'number' ? item.cost : 0;
        const costText = typeof item.cost === 'number' ? `${item.cost} credits` : 'Free';
        const affordability = player.stats.credits >= costValue ? '' : ' (too expensive)';
        const effects = item.effects
          ? ` [${Object.entries(item.effects).map(([key, value]) => `${this.formatEffectValue(value)} ${key}`).join(', ')}]`
          : '';
        const description = item.description ? `\n   ${item.description}` : '';
        return `${index + 1}. ${item.name} — ${costText}${affordability}${effects}${description}`;
      });
      sections.push('**Available Items**\n' + itemLines.join('\n'));
    }

    if (additionalInfo) {
      sections.push(additionalInfo);
    }

    const description = sections.length > 0 ? sections.join('\n\n') : ' ';

    const embed = new EmbedBuilder()
      .setColor(0x00D9FF)
      .setTitle(node.title || 'HELIOS')
      .setDescription(description)
      .setFooter({ text: `Level ${player.stats.level} | HP: ${player.stats.health}/${player.stats.maxHealth} | Credits: ${player.stats.credits}` })
      .setTimestamp();

    return embed;
  }

  truncateLabel(label, maxLength = 80) {
    if (!label) return '';
    return label.length > maxLength ? `${label.slice(0, maxLength - 3)}...` : label;
  }

  createButtons(node, player) {
    if (!node) {
      return [];
    }

    const rows = [];
    const buttonsPerRow = 5;
    let currentRow = new ActionRowBuilder();
    let countInRow = 0;

    const pushButton = (button) => {
      if (countInRow === buttonsPerRow) {
        rows.push(currentRow);
        currentRow = new ActionRowBuilder();
        countInRow = 0;
      }
      currentRow.addComponents(button);
      countInRow++;
    };

    const finalizeRows = () => {
      if (countInRow > 0) {
        rows.push(currentRow);
      }
    };

    if (node.type === 'shop' && Array.isArray(node.items)) {
      node.items.forEach((item, index) => {
        const costValue = typeof item.cost === 'number' ? item.cost : 0;
        const costLabel = typeof item.cost === 'number' ? `${item.cost} cr` : 'Free';
        let label = `${item.name} (${costLabel})`;
        label = this.truncateLabel(label);

        const button = new ButtonBuilder()
          .setCustomId(`${node.id}:item:${index}`)
          .setLabel(label)
          .setStyle(ButtonStyle.Success)
          .setDisabled(player.stats.credits < costValue);

        pushButton(button);
      });
    }

    const choices = Array.isArray(node.choices) ? node.choices : [];
    choices.forEach((choice, index) => {
      const costValue = typeof choice.cost === 'number' ? choice.cost : null;
      let label = choice.text || `Option ${index + 1}`;

      if (typeof costValue === 'number' && costValue > 0) {
        label += ` (${costValue} cr)`;
      }

      label = this.truncateLabel(label);

      const button = new ButtonBuilder()
        .setCustomId(`${node.id}:choice:${index}`)
        .setLabel(label)
        .setStyle(choice.skillCheck ? ButtonStyle.Primary : ButtonStyle.Secondary);

      if (typeof costValue === 'number' && costValue > player.stats.credits) {
        button.setDisabled(true);
      }

      pushButton(button);
    });

    finalizeRows();

    return rows;
  }

  async handleChoice(player, node, choiceIndex) {
    if (!node || !Array.isArray(node.choices)) {
      return {
        error: true,
        message: '? There are no available choices here. Use `/start` to resume your progress.'
      };
    }

    const choice = node.choices[choiceIndex];
    if (!choice) {
      return {
        error: true,
        message: '? Invalid option selected. Use `/start` to refresh your session.'
      };
    }

    let nextNodeId = choice.nextNode;
    let resultMessages = [];

    if (typeof choice.cost === 'number' && choice.cost > 0) {
      if (!this.canAfford(player, choice.cost)) {
        return {
          error: true,
          message: `? Not enough credits! You need ${choice.cost} credits but only have ${player.stats.credits}.`
        };
      }
      player.stats.credits -= choice.cost;
      resultMessages.push(`?? Paid ${choice.cost} credits`);
      playerManager.savePlayer(player);
    }

    if (choice.skillCheck) {
      const result = this.checkSkill(player, choice.skillCheck, choice.difficulty);
      const skillName = choice.skillCheck.replace(/([A-Z])/g, ' $1').trim();

      resultMessages.push(`\n?? **${skillName.toUpperCase()} CHECK**`);
      resultMessages.push(`Rolled: ${result.roll} + ${result.skillValue} = ${result.total}`);
      resultMessages.push(`Difficulty: ${result.difficulty}`);

      if (result.success) {
        resultMessages.push(`? **SUCCESS!**`);
        if (choice.successNode) {
          nextNodeId = choice.successNode;
        }
      } else {
        resultMessages.push(`? **FAILURE!**`);
        if (choice.failureNode) {
          nextNodeId = choice.failureNode;
        } else if (nextNodeId) {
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

    if (!nextNodeId) {
      nextNodeId = 'start';
    }

    return {
      nextNodeId,
      messages: resultMessages.filter(Boolean).join('\n')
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
    if (!node || node.type !== 'shop') {
      return { error: true, message: '? This selection is not available right now.' };
    }

    if (itemIndex === undefined) {
      return null;
    }

    if (!Array.isArray(node.items)) {
      return { error: true, message: '? There are no items to purchase.' };
    }

    const item = node.items[itemIndex];
    if (!item) {
      return { error: true, message: '? Invalid item selection.' };
    }

    const costValue = typeof item.cost === 'number' ? item.cost : 0;

    if (player.stats.credits < costValue) {
      return {
        error: true,
        message: `? Not enough credits! ${item.name} costs ${costValue} credits, you have ${player.stats.credits}.`,
      };
    }

    player.stats.credits -= costValue;

    const messageLines = [];
    if (costValue > 0) {
      messageLines.push(`? Purchased **${item.name}** for ${costValue} credits!`);
    } else {
      messageLines.push(`? Acquired **${item.name}**.`);
    }

    if (item.type === 'augmentation') {
      playerManager.addAugmentation(player, item);
      messageLines.push('?? Augmentation installed!');
      if (item.effects) {
        const effects = Object.entries(item.effects)
          .map(([key, value]) => `${this.formatEffectValue(value)} ${key}`)
          .join(', ');
        if (effects) {
          messageLines.push(`Effects: ${effects}`);
        }
      }
    } else if (item.type === 'consumable' && item.effects && typeof item.effects.health === 'number') {
      const previousHealth = player.stats.health;
      playerManager.modifyHealth(player, item.effects.health);
      const delta = player.stats.health - previousHealth;
      if (delta > 0) {
        messageLines.push(`?? Restored ${delta} HP!`);
      } else {
        messageLines.push('?? Your health is already at maximum.');
      }
    } else {
      playerManager.addItem(player, item);
      messageLines.push('?? Added to inventory.');
    }

    playerManager.savePlayer(player);

    return {
      success: true,
      message: messageLines.join('\n'),
    };
  }

}

module.exports = new DialogueTree();



