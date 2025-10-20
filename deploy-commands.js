const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('start')
    .setDescription('🌃 Begin your HELIOS cyberpunk adventure'),
  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('📊 View your character stats and progression'),
  new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('🎒 Check your items and cybernetic augmentations'),
  new SlashCommandBuilder()
    .setName('reset')
    .setDescription('🔄 Reset your progress and start over (WARNING: deletes your save)'),
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('❓ Show available commands and how to play')
].map(command => command.toJSON());

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error('❌ DISCORD_BOT_TOKEN not found');
  process.exit(1);
}

const rest = new REST().setToken(token);

async function deployCommands() {
  try {
    console.log('📤 Deploying slash commands...');
    
    const data = await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID || 'auto'),
      { body: commands },
    );

    console.log(`✅ Successfully deployed ${data.length} slash commands!`);
  } catch (error) {
    console.error('❌ Error deploying commands:', error);
    
    if (error.code === 50035) {
      console.log('\n💡 Getting application ID automatically from bot token...');
      try {
        const user = await rest.get(Routes.user());
        const clientId = user.id;
        
        const data = await rest.put(
          Routes.applicationCommands(clientId),
          { body: commands },
        );
        
        console.log(`✅ Successfully deployed ${data.length} slash commands using auto-detected ID!`);
      } catch (retryError) {
        console.error('❌ Retry failed:', retryError.message);
      }
    }
  }
}

deployCommands();
