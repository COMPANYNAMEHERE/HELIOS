# HELIOS Agents

This project treats each core module as a focused agent that collaborates to deliver the RPG experience. Use this document as a quick orientation guide when extending or debugging behaviour.

## Runtime Agents
- **Command Dispatcher (`index.js`)**  
  Orchestrates Discord interactions: registers slash commands, provisions per-player threads, routes button clicks, and fans requests out to the supporting agents. Validates stale interactions and keeps responses ephemeral when appropriate.

- **Dialogue Agent (`dialogueTree.js`)**  
  Drives the branching narrative. Builds embeds, renders choice and shop buttons, enforces credit costs, runs skill checks and combat encounters, and funnels rewards back into the player profile.

- **Player Agent (`playerManager.js`)**  
  Owns persistence. Creates, loads, and saves player records, applies augmentations, levels characters (now handling multi-level gains), clamps health, and tracks narrative progress. The data directory can be overridden with `HELIOS_DATA_DIR`.

- **Lore Repository (`encounters.js`)**  
  Declarative story graph consumed by the Dialogue Agent. Each node defines copy, choices, skill gates, rewards, combat blocks, and shops.

## Operational Notes
- **Shop flow** now distinguishes between item purchases and navigation choices. Buttons carry `nodeId:item:index` or `nodeId:choice:index` identifiers, ensuring clear routing when multiple players act in parallel.
- **Rewards** gracefully handle negative credits/health and surface actual changes in the embed feedback.
- **Testing stub**: when `HELIOS_TEST_STUBS=true`, the project falls back to `test-helpers/discordStub.js` to remove the hard dependency on the `discord.js` package during automated tests.

## Testing
- Run `npm test` to execute the Node test suite (`node --test`). It covers:
  - Player persistence, health clamping, sanitised file paths, and multi-level XP gains.
  - Dialogue controls for shop rendering, affordability gating, augmentation purchases, and invalid choice guarding.
- Tests isolate their data using temporary directories, so they are safe to run alongside real saves.
