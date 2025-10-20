const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const playerManager = require('./playerManager');
const dialogueTree = require('./dialogueTree');
const { dialogueNodes } = require('./encounters');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const PREFIX = '!';

client.once('ready', () => {
  console.log(`✅ HELIOS bot is online as ${client.user.tag}`);
  console.log(`🌃 Cyberpunk RPG system initialized`);
  console.log(`📊 Ready to accept players`);
  
  client.user.setActivity('in the neon shadows', { type: 'PLAYING' });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  const userId = message.author.id;
  const username = message.author.username;

  try {
    if (command === 'start' || command === 'play') {
      const player = playerManager.getOrCreatePlayer(userId, username);
      const node = dialogueTree.getNode(player.progress.currentNode);
      
      const embed = dialogueTree.createEmbed(node, player);
      const buttons = dialogueTree.createButtons(node.choices, player, node.id);
      
      await message.reply({ embeds: [embed], components: buttons });
    }
    else if (command === 'stats') {
      const player = playerManager.loadPlayer(userId);
      if (!player) {
        await message.reply('❌ You haven\'t started your journey yet! Use `!start` to begin.');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(0x00D9FF)
        .setTitle(`📊 ${player.username}'s Profile`)
        .addFields(
          { name: '❤️ Health', value: `${player.stats.health}/${player.stats.maxHealth}`, inline: true },
          { name: '⭐ Level', value: `${player.stats.level}`, inline: true },
          { name: '💰 Credits', value: `${player.stats.credits}`, inline: true },
          { name: '💻 Tech Skill', value: `${player.stats.techSkill}`, inline: true },
          { name: '🥷 Stealth', value: `${player.stats.stealth}`, inline: true },
          { name: '⚔️ Combat', value: `${player.stats.combat}`, inline: true },
          { name: '🎯 Experience', value: `${player.stats.experience}/${player.stats.level * 100}`, inline: true }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    }
    else if (command === 'inventory' || command === 'inv') {
      const player = playerManager.loadPlayer(userId);
      if (!player) {
        await message.reply('❌ You haven\'t started your journey yet! Use `!start` to begin.');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(0x00D9FF)
        .setTitle(`🎒 ${player.username}'s Inventory`)
        .setTimestamp();

      if (player.inventory.augmentations.length > 0) {
        const augsList = player.inventory.augmentations
          .map(aug => `**${aug.name}** - ${aug.description}`)
          .join('\n');
        embed.addFields({ name: '🔧 Augmentations', value: augsList });
      }

      if (player.inventory.items.length > 0) {
        const itemsList = player.inventory.items
          .map(item => `**${item.name}** - ${item.description}`)
          .join('\n');
        embed.addFields({ name: '📦 Items', value: itemsList });
      }

      if (player.inventory.augmentations.length === 0 && player.inventory.items.length === 0) {
        embed.setDescription('Your inventory is empty. Explore the world to find items and augmentations!');
      }

      await message.reply({ embeds: [embed] });
    }
    else if (command === 'help') {
      const embed = new EmbedBuilder()
        .setColor(0x00D9FF)
        .setTitle('🌃 HELIOS - Command List')
        .setDescription('A cyberpunk dystopian RPG adventure')
        .addFields(
          { name: '!start / !play', value: 'Begin your journey or continue where you left off' },
          { name: '!stats', value: 'View your character stats and progression' },
          { name: '!inventory / !inv', value: 'Check your items and augmentations' },
          { name: '!reset', value: 'Start over from the beginning (WARNING: deletes your save)' },
          { name: '!help', value: 'Show this help message' }
        )
        .setFooter({ text: 'Use buttons to make choices during gameplay' })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    }
    else if (command === 'reset') {
      const player = playerManager.loadPlayer(userId);
      if (!player) {
        await message.reply('❌ You don\'t have a save file to reset.');
        return;
      }

      const newPlayer = playerManager.createNewPlayer(userId, username);
      playerManager.savePlayer(newPlayer);
      
      await message.reply('✅ Your progress has been reset. Use `!start` to begin a new journey.');
    }
  } catch (error) {
    console.error('Error handling command:', error);
    await message.reply('❌ An error occurred while processing your command.');
  }
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;

  const userId = interaction.user.id;
  const username = interaction.user.username;
  
  try {
    const player = playerManager.getOrCreatePlayer(userId, username);
    const [nodeId, choiceIndexStr] = interaction.customId.split('_');
    const choiceIndex = parseInt(choiceIndexStr);
    
    const currentNode = dialogueTree.getNode(player.progress.currentNode);
    
    if (currentNode.id !== nodeId) {
      await interaction.reply({ 
        content: '⚠️ This choice is from an old interaction. Use `!start` to continue your current progress.', 
        ephemeral: true 
      });
      return;
    }

    if (currentNode.type === 'shop') {
      const shopResult = await dialogueTree.handleShop(player, currentNode, choiceIndex);
      
      if (shopResult && shopResult.error) {
        await interaction.reply({ content: shopResult.message, ephemeral: true });
        return;
      }
      
      if (shopResult && shopResult.success) {
        await interaction.reply({ content: shopResult.message, ephemeral: true });
        
        const embed = dialogueTree.createEmbed(currentNode, player);
        const buttons = dialogueTree.createButtons(currentNode.choices, player, currentNode.id);
        
        await interaction.message.edit({ embeds: [embed], components: buttons });
        return;
      }
    }

    const result = await dialogueTree.handleChoice(player, currentNode, choiceIndex);
    
    if (result.error) {
      await interaction.reply({ content: result.message, ephemeral: true });
      return;
    }

    let nextNode = dialogueTree.getNode(result.nextNodeId);
    
    if (nextNode.type === 'skillCheck') {
      const skillResult = dialogueTree.checkSkill(player, nextNode.skillCheck, nextNode.difficulty);
      const nextNodeId = skillResult.success ? nextNode.successNode : nextNode.failureNode;
      
      const skillName = nextNode.skillCheck.replace(/([A-Z])/g, ' $1').trim();
      let skillMessage = `\n🎲 **${skillName.toUpperCase()} CHECK**\n`;
      skillMessage += `Rolled: ${skillResult.roll} + ${skillResult.skillValue} = ${skillResult.total}\n`;
      skillMessage += `Difficulty: ${skillResult.difficulty}\n`;
      skillMessage += skillResult.success ? `✅ **SUCCESS!**` : `❌ **FAILURE!**`;
      
      playerManager.setProgress(player, nextNodeId);
      nextNode = dialogueTree.getNode(nextNodeId);
      
      const embed = dialogueTree.createEmbed(nextNode, player, skillMessage + (result.messages ? '\n\n' + result.messages : ''));
      const buttons = dialogueTree.createButtons(nextNode.choices, player, nextNode.id);
      
      await interaction.update({ embeds: [embed], components: buttons });
      return;
    }

    if (nextNode.type === 'combat') {
      const combatResult = await dialogueTree.handleCombat(player, nextNode);
      
      playerManager.setProgress(player, combatResult.nextNodeId);
      const finalNode = dialogueTree.getNode(combatResult.nextNodeId);
      
      const embed = dialogueTree.createEmbed(finalNode, player, combatResult.message + (result.messages ? '\n\n' + result.messages : ''));
      const buttons = dialogueTree.createButtons(finalNode.choices, player, finalNode.id);
      
      await interaction.update({ embeds: [embed], components: buttons });
      return;
    }

    const embed = dialogueTree.createEmbed(nextNode, player, result.messages || '');
    const buttons = dialogueTree.createButtons(nextNode.choices, player, nextNode.id);
    
    await interaction.update({ embeds: [embed], components: buttons });
    
  } catch (error) {
    console.error('Error handling interaction:', error);
    await interaction.reply({ 
      content: '❌ An error occurred. Please try again or use `!start` to continue.', 
      ephemeral: true 
    });
  }
});

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error('❌ ERROR: DISCORD_BOT_TOKEN not found in environment variables!');
  console.log('📝 Please add your Discord bot token:');
  console.log('   1. Go to Secrets (lock icon) in the sidebar');
  console.log('   2. Add a new secret: DISCORD_BOT_TOKEN');
  console.log('   3. Paste your bot token as the value');
  process.exit(1);
}

client.login(token).catch(error => {
  console.error('❌ Failed to login:', error.message);
  console.log('Please check that your DISCORD_BOT_TOKEN is valid.');
  process.exit(1);
});
