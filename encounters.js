const dialogueNodes = {
  start: {
    id: 'start',
    type: 'story',
    title: '🌃 HELIOS - Awakening',
    text: `You wake up in a dimly lit apartment, the neon glow from outside casting shadows across the walls. Your neural implant buzzes with a corrupted message you can't quite decipher.

The year is 2087. Mega-corporations control everything. Privacy is a myth. Freedom is a commodity.

Your name is known in the underground - a freelancer who takes jobs others won't. Your credstick is nearly empty, and rent is due in three days.

A message blinks on your terminal: **"New job available. High risk. Higher pay. - Anonymous"**

What do you do?`,
    choices: [
      { text: '💼 Check the job offer', nextNode: 'job_offer', emoji: '💼' },
      { text: '🔍 Investigate the corrupted neural message', nextNode: 'neural_message', emoji: '🔍' },
      { text: '🛏️ Go back to sleep and ignore everything', nextNode: 'sleep', emoji: '🛏️' }
    ]
  },

  job_offer: {
    id: 'job_offer',
    type: 'story',
    title: '💼 The Job',
    text: `You access the terminal. The message is encrypted, but your neural implant cracks it easily.

**JOB POSTING:**
*Client: [REDACTED]*
*Target: Zenith Corporation Data Center*
*Objective: Extract research files on Project ORACLE*
*Payment: 5,000 credits*
*Risk Level: EXTREME*

"Project ORACLE... I've heard whispers about this. Corporate conspiracy theories. Mind control. Predictive algorithms that can see the future."

Your terminal pings: "Accept within 24 hours. This offer expires."`,
    choices: [
      { text: '✅ Accept the job', nextNode: 'accept_job', emoji: '✅' },
      { text: '🔍 Research Project ORACLE first', nextNode: 'research_oracle', skillCheck: 'techSkill', difficulty: 8, emoji: '🔍' },
      { text: '❌ Decline and look for safer work', nextNode: 'decline_job', emoji: '❌' }
    ]
  },

  neural_message: {
    id: 'neural_message',
    type: 'story',
    title: '🧠 Neural Corruption',
    text: `You close your eyes and focus on the corrupted data streaming through your neural implant. It hurts - like broken glass scraping against your thoughts.

Through the static, you make out fragments:
*"...HELIOS protocol activated..."*
*"...consciousness transfer complete..."*
*"...you are not alone..."*

The pain intensifies. This isn't a normal message - it's something embedded deep in your wetware.`,
    choices: [
      { text: '💊 Take painkillers and push through', nextNode: 'decode_message', skillCheck: 'techSkill', difficulty: 10, emoji: '💊' },
      { text: '🏥 Visit a ripperdoc to check your implant', nextNode: 'ripperdoc', emoji: '🏥' },
      { text: '🚫 Shut down the implant temporarily', nextNode: 'shutdown_implant', emoji: '🚫' }
    ]
  },

  sleep: {
    id: 'sleep',
    type: 'story',
    title: '🛏️ Rest',
    text: `You decide to ignore it all and collapse back onto your bed. Sleep comes quickly, but it's not peaceful.

In your dreams, you see a massive structure - a tower of light and data reaching into the clouds. A voice echoes: "HELIOS sees all. HELIOS knows all. Submit."

You wake up gasping. Three hours have passed. The job offer is still waiting.`,
    reward: { health: 20 },
    choices: [
      { text: '💼 Check the job offer now', nextNode: 'job_offer', emoji: '💼' },
      { text: '🚪 Leave your apartment and explore the streets', nextNode: 'explore_streets', emoji: '🚪' }
    ]
  },

  accept_job: {
    id: 'accept_job',
    type: 'story',
    title: '✅ Contract Accepted',
    text: `You hit accept. A digital contract floods your vision - dense corporate legalese that essentially says: "If you die, we don't know you."

You sign it with a thought.

**PAYMENT ADVANCE: 1,000 credits transferred**

"The data center is in the Corporate Plaza. Security is tight - cameras, armed guards, biometric locks, and AI surveillance. You'll need a plan."

You pull up schematics on your terminal. There are three potential entry points.`,
    reward: { credits: 1000, experience: 50 },
    choices: [
      { text: '🎭 Disguise as maintenance worker', nextNode: 'stealth_entry', skillCheck: 'stealth', difficulty: 7, emoji: '🎭' },
      { text: '💻 Hack security from outside', nextNode: 'hack_entry', skillCheck: 'techSkill', difficulty: 9, emoji: '💻' },
      { text: '💥 Bribe a guard for access', nextNode: 'bribe_guard', emoji: '💥' }
    ]
  },

  research_oracle: {
    id: 'research_oracle',
    type: 'skillCheck',
    title: '🔍 Research',
    text: `You dive into the darknet, searching for information about Project ORACLE.`,
    skillCheck: 'techSkill',
    difficulty: 8,
    successNode: 'research_success',
    failureNode: 'research_failure'
  },

  research_success: {
    id: 'research_success',
    type: 'story',
    title: '📚 Discovery',
    text: `Your search yields results. Project ORACLE is real - and terrifying.

**CLASSIFIED INTEL:**
- Zenith Corp's most secret project
- Predictive AI that can model human behavior
- Allegedly can predict crimes before they happen
- Underground sources claim it's being weaponized
- Several researchers have "disappeared"

"This is bigger than a simple data theft. Someone wants to expose this... or steal it for themselves."

The job offer suddenly feels more dangerous - and more important.`,
    reward: { experience: 30 },
    choices: [
      { text: '✅ Accept the job with new knowledge', nextNode: 'accept_job', emoji: '✅' },
      { text: '📱 Try to contact the anonymous client', nextNode: 'contact_client', emoji: '📱' },
      { text: '❌ This is too dangerous - decline', nextNode: 'decline_job', emoji: '❌' }
    ]
  },

  research_failure: {
    id: 'research_failure',
    type: 'story',
    title: '🚨 Detected',
    text: `You search the darknet, but you're not careful enough. Your queries trigger corporate security algorithms.

**WARNING: TRACE DETECTED**

Your screen fills with red alerts. Someone is tracking your location. You have seconds to act.`,
    reward: { experience: 10 },
    choices: [
      { text: '💻 Counter-hack and cover your tracks', nextNode: 'counter_hack', skillCheck: 'techSkill', difficulty: 11, emoji: '💻' },
      { text: '🏃 Disconnect everything and run', nextNode: 'run_away', emoji: '🏃' },
      { text: '✅ Accept the job and deal with it later', nextNode: 'accept_job', emoji: '✅' }
    ]
  },

  ripperdoc: {
    id: 'ripperdoc',
    type: 'story',
    title: '🏥 The Clinic',
    text: `You head to Doc Cipher's clinic in the Lower District. The doc is a legend - half human, half machine, all business.

"Let me see that implant," the doc says, plugging a cable directly into your neural port.

After a moment: "Interesting. This isn't corruption - it's a message. Someone embedded code directly into your wetware. Professional job. Military-grade encryption."

"Can you remove it?" you ask.

"I can... but it'll cost you 500 credits. Or..." the doc grins, "I can decrypt it for 300."`,
    choices: [
      { text: '💰 Pay 300 credits to decrypt the message', nextNode: 'decrypt_paid', cost: 300, emoji: '💰' },
      { text: '💰 Pay 500 credits to remove it completely', nextNode: 'remove_message', cost: 500, emoji: '💰' },
      { text: '🚫 Can\'t afford it - leave the clinic', nextNode: 'start', emoji: '🚫' }
    ]
  },

  decrypt_paid: {
    id: 'decrypt_paid',
    type: 'story',
    title: '🔓 Decrypted',
    text: `The doc works fast. Your vision fills with code, then suddenly clears.

A voice plays in your mind - not yours:

*"If you're hearing this, the HELIOS protocol has chosen you. You have been augmented beyond your knowledge. Project ORACLE is not just surveillance - it's preparation. The corporations are building something. You have a choice: join us, or remain blind. - The Network"*

The message ends with coordinates to a location in the Industrial Sector.

"Heavy stuff," the doc says, unplugging. "You're in deep now."`,
    reward: { item: { name: 'Encrypted Coordinates', type: 'quest', description: 'Coordinates to a mysterious location' }, experience: 40 },
    choices: [
      { text: '💼 Check the job offer', nextNode: 'job_offer', emoji: '💼' },
      { text: '📍 Investigate the coordinates', nextNode: 'coordinates', emoji: '📍' },
      { text: '🚪 Explore the streets and think', nextNode: 'explore_streets', emoji: '🚪' }
    ]
  },

  stealth_entry: {
    id: 'stealth_entry',
    type: 'skillCheck',
    title: '🎭 Stealth Approach',
    text: `You don a maintenance uniform and approach the data center's service entrance with a forged ID card.`,
    skillCheck: 'stealth',
    difficulty: 7,
    successNode: 'stealth_success',
    failureNode: 'stealth_failure'
  },

  stealth_success: {
    id: 'stealth_success',
    type: 'story',
    title: '✅ Infiltration Successful',
    text: `The guard barely glances at your ID before waving you through. "Server room's on sublevel 3," he mutters.

You're in.

The elevator descends. Fluorescent lights flicker. You can feel the hum of massive servers through the walls.

Sublevel 3. The doors open to a corridor lined with server racks. At the end: a secure terminal marked "ORACLE PROJECT - AUTHORIZED PERSONNEL ONLY."

This is it.`,
    reward: { experience: 60 },
    choices: [
      { text: '💻 Hack the terminal', nextNode: 'hack_terminal', skillCheck: 'techSkill', difficulty: 10, emoji: '💻' },
      { text: '🔍 Search for a physical data core', nextNode: 'search_core', emoji: '🔍' },
      { text: '📱 Plant a backdoor for later access', nextNode: 'plant_backdoor', skillCheck: 'techSkill', difficulty: 8, emoji: '📱' }
    ]
  },

  stealth_failure: {
    id: 'stealth_failure',
    type: 'combat',
    title: '🚨 Compromised',
    text: `"Hold it right there," the guard says, hand on his weapon. "That ID is flagged. Don't move."

Your cover is blown. Alarms start blaring.`,
    enemy: { name: 'Corporate Security Guard', health: 60, damage: 15 },
    successNode: 'combat_victory',
    failureNode: 'combat_defeat'
  },

  hack_terminal: {
    id: 'hack_terminal',
    type: 'skillCheck',
    title: '💻 Hacking',
    text: `You jack into the terminal. Firewalls spring up immediately. This is military-grade ICE.`,
    skillCheck: 'techSkill',
    difficulty: 10,
    successNode: 'hack_success',
    failureNode: 'hack_failure'
  },

  hack_success: {
    id: 'hack_success',
    type: 'story',
    title: '💾 Data Acquired',
    text: `Your implant burns as you tear through the security. The files download directly to your neural storage.

**PROJECT ORACLE - CLASSIFIED**

What you see chills you to the core:
- Mass surveillance network across the entire city
- Predictive behavior modeling of every citizen
- "Pre-crime" detention protocols
- Neural implant backdoors in 87% of the population

And then you see it: **HELIOS PROTOCOL - FINAL PHASE**

Before you can read more, the system detects you. "INTRUSION DETECTED. LOCKDOWN INITIATED."

You've got the data, but security is coming.`,
    reward: { experience: 100, item: { name: 'ORACLE Files', type: 'quest', description: 'Classified data on Project ORACLE' } },
    choices: [
      { text: '🏃 Run for the exit', nextNode: 'escape_run', emoji: '🏃' },
      { text: '💥 Fight your way out', nextNode: 'fight_escape', skillCheck: 'combat', difficulty: 8, emoji: '💥' },
      { text: '🎭 Hide and wait for security to pass', nextNode: 'hide_escape', skillCheck: 'stealth', difficulty: 9, emoji: '🎭' }
    ]
  },

  explore_streets: {
    id: 'explore_streets',
    type: 'story',
    title: '🌃 Neon Streets',
    text: `You step out into the neon-drenched streets. The city never sleeps - it just changes faces.

Holographic ads assault your vision. Street vendors hawk illegal wetware. Corpo executives stride past homeless cyborgs.

In an alley, you spot a street vendor with some interesting merchandise.`,
    choices: [
      { text: '🛒 Browse the vendor\'s wares', nextNode: 'street_vendor', emoji: '🛒' },
      { text: '🍜 Get some food at a noodle stand', nextNode: 'noodle_stand', emoji: '🍜' },
      { text: '🏠 Return to your apartment', nextNode: 'start', emoji: '🏠' }
    ]
  },

  street_vendor: {
    id: 'street_vendor',
    type: 'shop',
    title: '🛒 Black Market',
    text: `"What're you buying?" the vendor asks, cybernetic eyes scanning you.

The merchandise is laid out on a dirty blanket:`,
    items: [
      { name: 'Neural Booster', cost: 200, type: 'augmentation', effects: { techSkill: 2 }, description: 'Enhances hacking abilities' },
      { name: 'Stealth Implant', cost: 250, type: 'augmentation', effects: { stealth: 3 }, description: 'Reduces detection chance' },
      { name: 'Combat Reflex Chip', cost: 300, type: 'augmentation', effects: { combat: 2 }, description: 'Improves reaction time in fights' },
      { name: 'Medkit', cost: 50, type: 'consumable', effects: { health: 40 }, description: 'Restores 40 HP' },
      { name: 'Info Chip: Corporate Plaza', cost: 100, type: 'info', description: 'Detailed map and security info' }
    ],
    choices: [
      { text: '🏃 Leave the vendor', nextNode: 'explore_streets', emoji: '🏃' }
    ]
  }
};

module.exports = { dialogueNodes };
