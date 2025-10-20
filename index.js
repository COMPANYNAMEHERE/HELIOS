require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, ChannelType, REST, Routes } = require('discord.js');
const playerManager = require('./playerManager');
const dialogueTree = require('./dialogueTree');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', async () => {
  console.log(`✅ HELIOS bot is online as ${client.user.tag}`);
  console.log(`🌃 Cyberpunk RPG system initialized`);
  console.log(`📊 Ready to accept players`);
  
  client.user.setActivity('/start to play', { type: 0 });
  
  try {
    const commands = [
      {
        name: 'start',
        description: '🌃 Begin your HELIOS cyberpunk adventure'
      },
      {
        name: 'stats',
        description: '📊 View your character stats and progression'
      },
      {
        name: 'inventory',
        description: '🎒 Check your items and cybernetic augmentations'
      },
      {
        name: 'reset',
        description: '🔄 Reset your progress and start over'
      },
      {
        name: 'help',
        description: '❓ Show available commands and how to play'
      }
    ];

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);
    const guildId = process.env.DISCORD_GUILD_ID;

    if (guildId) {
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guildId),
        { body: commands }
      );
      console.log('✅ Slash commands registered for guild ' + guildId + '. They should appear immediately.');
    } else {
      await rest.put(
        Routes.applicationCommands(client.user.id),
        { body: commands }
      );
      console.log('✅ Slash commands registered globally. Discord may take up to an hour to propagate them.');
    }
  } catch (error) {
    console.error('❌ Could not register slash commands:', error.message);
  }

});

client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    const userId = interaction.user.id;
    const username = interaction.user.username;

    try {
      if (interaction.commandName === 'start') {
        const player = playerManager.getOrCreatePlayer(userId, username);
        const node = dialogueTree.getNode(player.progress.currentNode);
        
        const embed = dialogueTree.createEmbed(node, player);
        const buttons = dialogueTree.createButtons(node, player);
        
        let thread;
        try {
          thread = await interaction.channel.threads.create({
            name: `🌃 ${username}'s HELIOS Adventure`,
            autoArchiveDuration: 60,
            type: ChannelType.PrivateThread,
            reason: `HELIOS game session for ${username}`
          });
          
          await thread.members.add(userId);
          
          await interaction.reply({
            content: `🌃 Your private adventure awaits! Check the thread: ${thread}`,
            ephemeral: true
          });
          
          await thread.send({ embeds: [embed], components: buttons });
        } catch (threadError) {
          console.log('⚠️ Could not create private thread, using public thread:', threadError.message);
          try {
            thread = await interaction.channel.threads.create({
              name: `🌃 ${username}'s HELIOS Adventure`,
              autoArchiveDuration: 60,
              type: ChannelType.PublicThread,
              reason: `HELIOS game session for ${username}`
            });
            
            await interaction.reply({
              content: `🌃 Your adventure begins! Check the thread: ${thread}`,
              ephemeral: true
            });
            
            await thread.send({ embeds: [embed], components: buttons });
          } catch (publicThreadError) {
            await interaction.reply({ embeds: [embed], components: buttons });
          }
        }
      }
      else if (interaction.commandName === 'stats') {
        const player = playerManager.loadPlayer(userId);
        if (!player) {
          await interaction.reply({ content: '❌ You haven\'t started your journey yet! Use `/start` to begin.', ephemeral: true });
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

        await interaction.reply({ embeds: [embed], ephemeral: true });
      }
      else if (interaction.commandName === 'inventory') {
        const player = playerManager.loadPlayer(userId);
        if (!player) {
          await interaction.reply({ content: '❌ You haven\'t started your journey yet! Use `/start` to begin.', ephemeral: true });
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

        await interaction.reply({ embeds: [embed], ephemeral: true });
      }
      else if (interaction.commandName === 'help') {
        const embed = new EmbedBuilder()
          .setColor(0x00D9FF)
          .setTitle('🌃 HELIOS - Cyberpunk RPG')
          .setDescription('A text-based dystopian adventure in the year 2087')
          .addFields(
            { name: '/start', value: 'Begin your journey in a private thread' },
            { name: '/stats', value: 'View your character stats and progression' },
            { name: '/inventory', value: 'Check your items and augmentations' },
            { name: '/reset', value: 'Start over from the beginning' },
            { name: '/help', value: 'Show this help message' },
            { name: '\u200B', value: '\u200B' },
            { name: '🎮 How to Play', value: 'Use `/start` to create your own private game thread. Make choices using the buttons that appear. Your progress is saved automatically!' },
            { name: '📊 Skills', value: '**Tech Skill** - Hacking\n**Stealth** - Sneaking\n**Combat** - Fighting' }
          )
          .setFooter({ text: 'Each player gets their own thread for simultaneous play' })
          .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
      }
      else if (interaction.commandName === 'reset') {
        const player = playerManager.loadPlayer(userId);
        if (!player) {
          await interaction.reply({ content: '❌ You don\'t have a save file to reset.', ephemeral: true });
          return;
        }

        const newPlayer = playerManager.createNewPlayer(userId, username);
        playerManager.savePlayer(newPlayer);
        
        await interaction.reply({ content: '✅ Your progress has been reset. Use `/start` to begin a new journey.', ephemeral: true });
      }
    } catch (error) {
      console.error('Error handling slash command:', error);
      await interaction.reply({ content: '❌ An error occurred. Please try again.', ephemeral: true }).catch(() => {});
    }
  }
  
  else if (interaction.isButton()) {
    const userId = interaction.user.id;
    const username = interaction.user.username;
    
    try {
      const player = playerManager.getOrCreatePlayer(userId, username);
      
      const rawCustomId = interaction.customId;
      const separator = rawCustomId.includes(':') ? ':' : '_';
      const customParts = rawCustomId.split(separator);
      let nodeId = customParts[0];
      let actionType = 'choice';
      let indexPart = customParts[1];

      if (separator === ':' && customParts.length >= 3) {
        actionType = customParts[1];
        indexPart = customParts[2];
      }

      if (typeof indexPart === 'undefined') {
        await interaction.reply({
          content: '? That action is no longer valid. Use `/start` to continue your session.',
          ephemeral: true
        });
        return;
      }

      const choiceIndex = Number(indexPart);
      if (Number.isNaN(choiceIndex)) {
        await interaction.reply({
          content: '? That action is no longer valid. Use `/start` to continue your session.',
          ephemeral: true
        });
        return;
      }
      
      actionType = (actionType || 'choice').toLowerCase();
      
      const currentNode = dialogueTree.getNode(player.progress.currentNode);
      
      if (currentNode.id !== nodeId) {
        await interaction.reply({ 
          content: '⚠️ This choice is from an old interaction. Use `/start` to continue your current progress.', 
          ephemeral: true 
        });
        return;
      }

      if (actionType === 'item' && currentNode.type !== 'shop') {
        await interaction.reply({
          content: '? That action no longer applies here. Use `/start` to continue.',
          ephemeral: true
        });
        return;
      }

      if (currentNode.type === 'shop' && actionType === 'item') {
        const shopResult = await dialogueTree.handleShop(player, currentNode, choiceIndex);
        
        if (shopResult && shopResult.error) {
          await interaction.reply({ content: shopResult.message, ephemeral: true });
          return;
        }
        
        if (shopResult && shopResult.success) {
          await interaction.reply({ content: shopResult.message, ephemeral: true });
          
          const embed = dialogueTree.createEmbed(currentNode, player, shopResult.message);
          const buttons = dialogueTree.createButtons(currentNode, player);
          
          await interaction.message.edit({ embeds: [embed], components: buttons });
          return;
        }
      }

      const result = await dialogueTree.handleChoice(player, currentNode, choiceIndex);
      
      if (!result || result.error) {
        const errorMessage = result?.message || '? That option is no longer available. Use `/start` to resume.';
        await interaction.reply({ content: errorMessage, ephemeral: true });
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
        const buttons = dialogueTree.createButtons(nextNode, player);
        
        await interaction.update({ embeds: [embed], components: buttons });
        return;
      }

      if (nextNode.type === 'combat') {
        const combatResult = await dialogueTree.handleCombat(player, nextNode);
        
        playerManager.setProgress(player, combatResult.nextNodeId);
        const finalNode = dialogueTree.getNode(combatResult.nextNodeId);
        
        const embed = dialogueTree.createEmbed(finalNode, player, combatResult.message + (result.messages ? '\n\n' + result.messages : ''));
        const buttons = dialogueTree.createButtons(finalNode, player);
        
        await interaction.update({ embeds: [embed], components: buttons });
        return;
      }

      playerManager.setProgress(player, result.nextNodeId);
      
      const embed = dialogueTree.createEmbed(nextNode, player, result.messages || '');
      const buttons = dialogueTree.createButtons(nextNode, player);
      
      await interaction.update({ embeds: [embed], components: buttons });
      
    } catch (error) {
      console.error('Error handling button interaction:', error);
      await interaction.reply({ 
        content: '❌ An error occurred. Please try again or use `/start` to continue.', 
        ephemeral: true 
      }).catch(() => {});
    }
  }
});

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error('❌ ERROR: DISCORD_BOT_TOKEN not found in environment variables!');
  console.log('📝 Please add your Discord bot token to Replit Secrets');
  process.exit(1);
}

client.login(token).catch(error => {
  console.error('❌ Failed to login:', error.message);
  process.exit(1);
});





