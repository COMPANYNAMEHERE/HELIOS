# HELIOS - Cyberpunk Discord RPG Bot

## Overview

HELIOS is a text-based cyberpunk dystopian RPG bot for Discord, inspired by Deus Ex (2000). The bot provides an interactive narrative experience where players navigate through branching dialogue trees, make meaningful choices via Discord's button components, and manage character progression including stats, inventory, and cybernetic augmentations. The game features skill-based challenges (hacking, stealth, combat), persistent player data saved to JSON files, and a dark cyberpunk setting with corporate conspiracies and multiple story paths.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Application Structure
The bot is built as a Node.js application using a modular architecture that separates concerns into distinct files:

- **index.js**: Main entry point and Discord event handling
- **playerManager.js**: Player data persistence and character management
- **dialogueTree.js**: Narrative flow control and UI generation
- **encounters.js**: Story content and dialogue node definitions

This separation allows for easier maintenance and content expansion without touching core bot logic.

### Discord Integration
The application uses discord.js v14 for Discord API interaction. The bot relies on:

- **Gateway Intents**: Guilds, GuildMessages, and MessageContent intents for receiving and processing messages
- **Interaction Components**: Button-based UI using Discord's ActionRowBuilder and ButtonBuilder for player choices
- **Embed Messages**: Rich embeds (EmbedBuilder) for presenting story content and character information
- **Slash Commands**: Modern Discord slash commands (/start, /stats, /inventory, /reset, /help) registered automatically on bot startup
- **Private Threads**: Each player receives their own private thread when starting the game, enabling multiple concurrent players without interference

**Multi-Player Support**: When a player uses /start, the bot creates a private thread (or public thread/channel reply as fallback if permissions are limited) for that player's individual session. All dialogue, choices, and interactions occur within the player's thread, preventing cross-contamination between different players' games. This architecture allows unlimited concurrent players on the same server.

**Required Permissions**: Send Messages, Read Messages/View Channels, Use Slash Commands, Manage Threads (recommended for private threads; falls back to public threads or channel replies if unavailable).

### Player Data Management
Player data is stored as individual JSON files in a local `gameData/` directory, with one file per Discord user ID. The system:

- **Creates players on-demand**: First interaction generates a new player profile
- **Persists progress**: Saves current dialogue node, completed nodes, and story flags
- **Tracks character stats**: Health, skills (tech, stealth, combat), experience, level, and credits
- **Manages inventory**: Items and cybernetic augmentations stored as arrays

**Rationale**: File-based storage was chosen for simplicity and ease of deployment on Replit without requiring database setup. Each player file is independent, preventing data corruption from affecting multiple users.

**Trade-offs**: 
- Pros: Simple, no external dependencies, easy backup/restore
- Cons: Not suitable for high-scale deployments, potential file I/O bottlenecks, no relational queries

### Game Mechanics System
The dialogue tree system implements:

- **Node-based narrative**: Each story beat is a node with text, title, and choice options
- **Skill checks**: D20-style rolls (player skill + random 1-20) compared against difficulty thresholds
- **Branching logic**: Choices can lead to different nodes, trigger skill checks, or require resources
- **Reward processing**: Automatic distribution of credits, experience points, health, and items
- **Level progression**: Experience-based leveling with automatic stat improvements

The skill check system provides player agency while maintaining uncertainty, creating engaging decision points.

### Event-Driven Architecture
The bot operates on Discord's event-driven model:

- **ready**: Initialization, bot status setting, and automatic slash command registration via Discord REST API
- **interactionCreate**: Handles both slash commands (/start, /stats, /inventory, /reset, /help) and button clicks for dialogue choices
- **Thread management**: Creates private threads per player on /start command with graceful fallbacks

**Progress Tracking**: Player interactions trigger state changes persisted to disk after determining the final destination node (post skill-check resolution, post-combat resolution, or standard choice transitions). This ensures save files always align with the player's actual progress and prevents desynchronization between displayed choices and saved state.

**Stale Interaction Handling**: Button interactions validate timestamps and defer updates to prevent "This interaction failed" errors when players attempt to use outdated choice buttons.

### Content Definition Pattern
Story content is defined declaratively in the `encounters.js` file as a JavaScript object (dialogueNodes). Each node contains:

- **Metadata**: id, type, title
- **Content**: Narrative text
- **Choices**: Array of options with next nodes, optional skill checks, and costs

This pattern allows writers to add content without touching game logic code, separating narrative design from programming.

## External Dependencies

### Core Dependencies
- **discord.js (v14.23.2)**: Discord API wrapper providing bot functionality, event handling, and UI components
- **dotenv (v17.2.3)**: Environment variable management for secure bot token storage

### Discord Bot Requirements
- **Bot Token**: Stored as DISCORD_BOT_TOKEN in Replit Secrets
- **Required Permissions**: Send Messages, Read Messages/View Channels, Use Slash Commands, Manage Threads (recommended)
- **Required Intents**: Guilds, GuildMessages, MessageContent (required for command processing and thread creation)
- **Slash Command Registration**: Commands are registered globally on bot startup via the Discord REST API; changes may take up to 1 hour to propagate across all servers

### Runtime Environment
- **Node.js**: JavaScript runtime (requires >= 16.11.0 per discord.js)
- **File System**: Local storage for player data JSON files
- **Replit Platform**: Deployment environment with built-in secrets management

### No Database
The application intentionally avoids database dependencies, using the file system for all persistence. This design choice prioritizes quick setup and deployment simplicity over scalability.