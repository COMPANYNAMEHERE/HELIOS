# 🌃 HELIOS - Cyberpunk Discord RPG Bot

A text-based cyberpunk dystopian RPG bot for Discord, inspired by the atmosphere of Deus Ex (2000). Navigate through a branching dialogue tree, make choices via interactive buttons, manage your inventory, upgrade your character with cybernetic augmentations, and experience a dark tech-noir narrative.

## Features

- **Interactive Dialogue Trees**: Branching narrative paths with meaningful choices
- **Button-Based UI**: Make decisions using Discord's button components
- **Character Progression**: Level up, gain experience, and improve your stats
- **Inventory System**: Collect items and install cybernetic augmentations
- **Skill Checks**: Roll-based challenges for hacking, stealth, and combat
- **Persistent Data**: Your progress is saved automatically
- **Cyberpunk Setting**: Dark, dystopian atmosphere with corporate conspiracies
- **Multiple Scenarios**: Various encounters and story paths to explore

## Setup Instructions

### 1. Create a Discord Bot

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name (e.g., "HELIOS")
3. Go to the "Bot" section and click "Add Bot"
4. Under the bot's token section, click "Reset Token" and copy the token
5. Enable these Privileged Gateway Intents:
   - Message Content Intent
   - Server Members Intent (optional)
6. Go to "OAuth2" → "URL Generator"
   - Select scopes: `bot`
   - Select permissions: `Send Messages`, `Read Messages/View Channels`, `Use Slash Commands`
7. Copy the generated URL and use it to invite the bot to your Discord server

### 2. Configure Environment Variables

1. Open the `.env` file in the project root.
2. Set `DISCORD_BOT_TOKEN` to your bot token.
3. *(Optional but recommended for development)* Add `DISCORD_GUILD_ID` with the server ID where you test the bot. Guild registration makes slash commands appear instantly; global registration can take up to an hour.

### 3. Run the Bot Locally

1. Install dependencies: `npm install`
2. Start the bot: `npm start`
3. Invite the bot to your server and run `/start` inside the guild you specified (or any guild once global commands propagate).

## Commands

- `/start` - Begin your journey or continue from where you left off
- `/stats` - View your character stats and progression
- `/inventory` - Check your items and augmentations
- `/reset` - Start over from the beginning (deletes your save)
- `/help` - Display the list of available commands

## Gameplay

1. Use `!start` in any channel where the bot has access
2. Read the story and make choices using the buttons
3. Your choices affect your character's progression and story outcomes
4. Collect items, install augmentations, and level up your skills
5. Navigate through skill checks (rolling dice + your skill vs. difficulty)
6. Explore the cyberpunk dystopian world of HELIOS

## Character Stats

- **Health**: Your hit points (lose all and you'll be knocked out)
- **Tech Skill**: Affects hacking and technical challenges
- **Stealth**: Determines success in sneaking and covert operations
- **Combat**: Influences your fighting abilities
- **Level**: Increases as you gain experience
- **Credits**: In-game currency for purchases

## Project Structure

- `index.js` - Main bot file and Discord event handlers
- `playerManager.js` - Player data management and persistence
- `dialogueTree.js` - Dialogue navigation and game logic
- `encounters.js` - Story content and dialogue nodes
- `gameData/` - Player save files (auto-generated)

## Extending the Game

To add more content:

1. Edit `encounters.js` and add new dialogue nodes
2. Each node can have:
   - Story text
   - Multiple choice options
   - Skill checks
   - Combat encounters
   - Item rewards
   - Experience gains
3. Link nodes together using `nextNode` properties

## Technologies Used

- Node.js
- discord.js v14
- JSON file storage for persistence
- Button components for interactive choices

## License

This project is open source and available for modification and extension.
