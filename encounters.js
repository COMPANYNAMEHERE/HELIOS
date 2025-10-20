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
  },

  decline_job: {
    id: 'decline_job',
    type: 'story',
    title: '❌ Playing It Safe',
    text: `You decline the offer. Too risky. Too many unknowns.

The message disappears from your terminal. Within seconds, another job posting appears - this one from a local fixer. Bodyguard work. Boring, but safe.

As you start to accept it, your neural implant buzzes again. That same corrupted message, louder now, more insistent.

Maybe you can't run from this after all.`,
    reward: { credits: 50 },
    choices: [
      { text: '🔍 Investigate the neural message', nextNode: 'neural_message', emoji: '🔍' },
      { text: '🚪 Take a walk to clear your head', nextNode: 'explore_streets', emoji: '🚪' },
      { text: '🏠 Stay home and rest', nextNode: 'start', emoji: '🏠' }
    ]
  },

  noodle_stand: {
    id: 'noodle_stand',
    type: 'story',
    title: '🍜 Late Night Meal',
    text: `You grab a seat at a cramped noodle stand. The cook barely looks at you as they serve up a steaming bowl of synthetic protein noodles.

While eating, you overhear two corpo suits talking: "Project HELIOS is ahead of schedule. By next quarter, we'll have full neural access to—"

They stop when they notice you listening. One of them mutters something into a comm device before they both leave quickly.

The noodles suddenly don't taste so good.`,
    reward: { health: 15 },
    choices: [
      { text: '🔍 Follow the corpo suits', nextNode: 'follow_corpos', emoji: '🔍' },
      { text: '🚶 Ignore it and keep eating', nextNode: 'explore_streets', emoji: '🚶' }
    ]
  },

  follow_corpos: {
    id: 'follow_corpos',
    type: 'story',
    title: '👁️ Surveillance',
    text: `You tail the two executives through the neon-lit streets. They enter a corporate building - Zenith Corporation.

The same company from the job offer.

This can't be a coincidence.`,
    reward: { experience: 20 },
    choices: [
      { text: '💼 Accept that data heist job', nextNode: 'accept_job', emoji: '💼' },
      { text: '🔍 Investigate further', nextNode: 'explore_streets', emoji: '🔍' }
    ]
  },

  shutdown_implant: {
    id: 'shutdown_implant',
    type: 'story',
    title: '🚫 Disconnect',
    text: `You shut down your neural implant. The pain stops immediately, but so does everything else - no augmented reality, no instant data access, no network connection.

You're blind in a digital world.

After a few hours, you reluctantly reboot the implant. The corrupted message is gone... or waiting.`,
    choices: [
      { text: '💼 Check that job offer', nextNode: 'job_offer', emoji: '💼' },
      { text: '🚪 Go outside', nextNode: 'explore_streets', emoji: '🚪' }
    ]
  },

  decode_message: {
    id: 'decode_message',
    type: 'story',
    title: '🧠 Breakthrough',
    text: `The pain is excruciating, but you push through. Your tech skills kick in, analyzing the data patterns.

Slowly, the corruption resolves into... a location. Coordinates in the Industrial Sector.

And a single word: "HELIOS"

You've cracked it, but you also feel something change in your implant. Like you've activated something you shouldn't have.`,
    reward: { experience: 60, item: { name: 'HELIOS Coordinates', type: 'quest', description: 'Mysterious coordinates' } },
    choices: [
      { text: '📍 Go to the coordinates', nextNode: 'coordinates', emoji: '📍' },
      { text: '💼 Focus on the job offer instead', nextNode: 'job_offer', emoji: '💼' }
    ]
  },

  coordinates: {
    id: 'coordinates',
    type: 'story',
    title: '📍 The Industrial Sector',
    text: `You follow the coordinates to an abandoned facility in the Industrial Sector. The building looks defunct, but your sensors detect active power signatures.

Inside, you find a hidden server room. Ancient equipment, still running. On the main screen, a message displays:

"HELIOS PROTOCOL - NEURAL NETWORK NODE 47"

This is bigger than you thought. Much bigger.`,
    reward: { experience: 50 },
    choices: [
      { text: '💻 Access the server', nextNode: 'access_helios_server', skillCheck: 'techSkill', difficulty: 12, successNode: 'helios_revelation', failureNode: 'server_lockout', emoji: '💻' },
      { text: '🚶 Leave before someone finds you', nextNode: 'explore_streets', emoji: '🚶' }
    ]
  },

  helios_revelation: {
    id: 'helios_revelation',
    type: 'story',
    title: '🌟 The Truth',
    text: `You hack into the HELIOS system. What you see changes everything.

HELIOS isn't just surveillance. It's a distributed AI consciousness spread across millions of neural implants - including yours. Every person with an implant is a node in a vast network.

And it's waking up.

The question is: are you part of the problem, or part of the solution?`,
    reward: { experience: 100 },
    choices: [
      { text: '🏠 Process this information', nextNode: 'start', emoji: '🏠' },
      { text: '💼 Take the Oracle job to learn more', nextNode: 'accept_job', emoji: '💼' }
    ]
  },

  server_lockout: {
    id: 'server_lockout',
    type: 'story',
    title: '🚫 Access Denied',
    text: `You fail to crack the encryption. Alarms blare. The server initiates a lockdown.

You barely escape before security drones arrive. You'll need better tech skills to access this system.`,
    reward: { experience: 20 },
    choices: [
      { text: '🛒 Find upgrades at the black market', nextNode: 'street_vendor', emoji: '🛒' },
      { text: '🏠 Regroup and plan', nextNode: 'start', emoji: '🏠' }
    ]
  },

  hack_entry: {
    id: 'hack_entry',
    type: 'skillCheck',
    title: '💻 Remote Hack',
    text: `You set up a remote access point and begin hacking the Zenith data center's security from outside.`,
    skillCheck: 'techSkill',
    difficulty: 9,
    successNode: 'hack_entry_success',
    failureNode: 'hack_entry_failure'
  },

  hack_entry_success: {
    id: 'hack_entry_success',
    type: 'story',
    title: '✅ System Compromised',
    text: `Your fingers dance across the keyboard. Firewalls crumble. Security cameras loop. Biometric locks override.

You're in remotely - you have full access to their systems from here. You can navigate directly to the ORACLE files without ever stepping inside.`,
    reward: { experience: 80 },
    choices: [
      { text: '💾 Download ORACLE files', nextNode: 'hack_success', emoji: '💾' },
      { text: '🎭 Go in person anyway', nextNode: 'stealth_success', emoji: '🎭' }
    ]
  },

  hack_entry_failure: {
    id: 'hack_entry_failure',
    type: 'story',
    title: '🚨 Trace Detected',
    text: `Their ICE is too strong. Not only did you fail to breach their security, they've traced your location.

You have minutes before corporate security arrives at your apartment.`,
    reward: { experience: 10 },
    choices: [
      { text: '🏃 Run and hide', nextNode: 'run_from_security', skillCheck: 'stealth', difficulty: 8, successNode: 'escape_success', failureNode: 'caught_by_security', emoji: '🏃' },
      { text: '⚔️ Prepare to fight', nextNode: 'apartment_defense', emoji: '⚔️' }
    ]
  },

  bribe_guard: {
    id: 'bribe_guard',
    type: 'story',
    title: '💰 Negotiation',
    text: `You approach a guard at the loading dock. You flash a credstick loaded with 500 credits.

"One hour," he says, pocketing the stick. "After that, you're on your own."`,
    reward: { credits: -500 },
    choices: [
      { text: '✅ Enter the facility', nextNode: 'stealth_success', emoji: '✅' }
    ]
  },

  contact_client: {
    id: 'contact_client',
    type: 'story',
    title: '📱 Anonymous Contact',
    text: `You try to trace the job posting back to the client. Your search leads to dead ends and encrypted proxies.

Finally, you receive a response: "Questions reduce survival rate. Accept or decline."

Whoever they are, they're serious about operational security.`,
    choices: [
      { text: '✅ Accept the job', nextNode: 'accept_job', emoji: '✅' },
      { text: '❌ This is too shady', nextNode: 'decline_job', emoji: '❌' }
    ]
  },

  counter_hack: {
    id: 'counter_hack',
    type: 'skillCheck',
    title: '💻 Defensive Hacking',
    text: `You launch counter-intrusion protocols, trying to throw them off your trail.`,
    skillCheck: 'techSkill',
    difficulty: 11,
    successNode: 'counter_success',
    failureNode: 'counter_failure'
  },

  counter_success: {
    id: 'counter_success',
    type: 'story',
    title: '✅ Trace Broken',
    text: `You deploy a virus into their trace program. Not only do you break free, you steal some of their own data in the process.

Looks like Zenith Corp has been very busy with Project ORACLE.`,
    reward: { experience: 50 },
    choices: [
      { text: '💼 Accept the job with this intel', nextNode: 'accept_job', emoji: '💼' },
      { text: '🚶 Walk away while you still can', nextNode: 'decline_job', emoji: '🚶' }
    ]
  },

  counter_failure: {
    id: 'counter_failure',
    type: 'story',
    title: '🚨 Compromised',
    text: `They're too fast. The trace completes. Your location is burned.

You need to move. NOW.`,
    choices: [
      { text: '🏃 Evacuate your apartment', nextNode: 'run_from_security', skillCheck: 'stealth', difficulty: 8, successNode: 'escape_success', failureNode: 'caught_by_security', emoji: '🏃' }
    ]
  },

  run_away: {
    id: 'run_away',
    type: 'story',
    title: '🏃 Emergency Disconnect',
    text: `You yank the cable from your terminal and smash your router. The trace is broken, but you've lost all your research.

At least you're still free.`,
    choices: [
      { text: '🏠 Stay home and lay low', nextNode: 'start', emoji: '🏠' },
      { text: '🚪 Get out of your apartment', nextNode: 'explore_streets', emoji: '🚪' }
    ]
  },

  remove_message: {
    id: 'remove_message',
    type: 'story',
    title: '🔧 Neural Surgery',
    text: `The doc carefully extracts the embedded code from your neural implant. It takes hours, but eventually, the corrupted message is gone.

"Whoever put this in your head knew what they were doing," the doc warns. "Military-grade work. You've made some serious enemies."

Or maybe some serious allies. You'll never know now.`,
    reward: { health: 20 },
    choices: [
      { text: '💼 Check the job offer', nextNode: 'job_offer', emoji: '💼' },
      { text: '🚪 Leave the clinic', nextNode: 'explore_streets', emoji: '🚪' }
    ]
  },

  search_core: {
    id: 'search_core',
    type: 'story',
    title: '🔍 Physical Access',
    text: `You search for a physical data core. Most companies keep offline backups.

You find it - a secure locker marked "PROJECT ORACLE - OFFLINE STORAGE". It requires a biometric scan.`,
    choices: [
      { text: '💻 Hack the biometric lock', nextNode: 'hack_terminal', skillCheck: 'techSkill', difficulty: 10, emoji: '💻' },
      { text: '💥 Force it open', nextNode: 'force_locker', skillCheck: 'combat', difficulty: 7, successNode: 'locker_success', failureNode: 'alarm_triggered', emoji: '💥' }
    ]
  },

  locker_success: {
    id: 'locker_success',
    type: 'story',
    title: '💾 Data Acquired',
    text: `You pry open the locker. Inside: data chips containing the ORACLE files.

You pocket them just as alarms begin blaring. Time to leave.`,
    reward: { experience: 70, item: { name: 'ORACLE Data Core', type: 'quest', description: 'Physical backup of Project ORACLE' } },
    choices: [
      { text: '🏃 Escape immediately', nextNode: 'escape_run', emoji: '🏃' }
    ]
  },

  alarm_triggered: {
    id: 'alarm_triggered',
    type: 'story',
    title: '🚨 Alarm',
    text: `You trigger the alarm trying to force the locker. Lights flash red. Security is coming.`,
    choices: [
      { text: '⚔️ Stand and fight', nextNode: 'stealth_failure', emoji: '⚔️' },
      { text: '🏃 Run for it', nextNode: 'escape_run', emoji: '🏃' }
    ]
  },

  plant_backdoor: {
    id: 'plant_backdoor',
    type: 'skillCheck',
    title: '💻 Installing Backdoor',
    text: `You quickly install a persistent backdoor into their network for future access.`,
    skillCheck: 'techSkill',
    difficulty: 8,
    successNode: 'backdoor_success',
    failureNode: 'backdoor_failure'
  },

  backdoor_success: {
    id: 'backdoor_success',
    type: 'story',
    title: '✅ Backdoor Installed',
    text: `Perfect. You now have permanent remote access to Zenith's systems. You can extract the ORACLE data from home.`,
    reward: { experience: 90, item: { name: 'Zenith Network Access', type: 'quest', description: 'Backdoor to Zenith systems' } },
    choices: [
      { text: '🏃 Leave quietly', nextNode: 'escape_success', emoji: '🏃' }
    ]
  },

  backdoor_failure: {
    id: 'backdoor_failure',
    type: 'story',
    title: '🚨 Detected',
    text: `The security system detects your backdoor installation attempt. Alarms blare.`,
    choices: [
      { text: '⚔️ Fight security', nextNode: 'stealth_failure', emoji: '⚔️' },
      { text: '🏃 Escape', nextNode: 'escape_run', emoji: '🏃' }
    ]
  },

  combat_victory: {
    id: 'combat_victory',
    type: 'story',
    title: '⚔️ Victory',
    text: `You defeated the security guard. You're inside now, but more will come.`,
    reward: { experience: 40 },
    choices: [
      { text: '🏃 Move quickly to the server room', nextNode: 'stealth_success', emoji: '🏃' }
    ]
  },

  combat_defeat: {
    id: 'combat_defeat',
    type: 'story',
    title: '💀 Defeated',
    text: `The security guard overwhelms you. You wake up hours later in an alley, your credstick lighter and your head pounding.

The job is blown.`,
    reward: { credits: -300 },
    choices: [
      { text: '🏠 Return home and recover', nextNode: 'start', emoji: '🏠' }
    ]
  },

  hack_failure: {
    id: 'hack_failure',
    type: 'story',
    title: '🚨 ICE Detected',
    text: `The terminal's ICE burns through your defenses. You're forced to disconnect before it fries your implant.

Alarms are blaring. Security is coming.`,
    reward: { health: -20 },
    choices: [
      { text: '🏃 Run for the exit', nextNode: 'escape_run', emoji: '🏃' },
      { text: '⚔️ Fight your way out', nextNode: 'fight_guards', emoji: '⚔️' }
    ]
  },

  fight_guards: {
    id: 'fight_guards',
    type: 'combat',
    title: '⚔️ Security Response',
    text: `Multiple security guards converge on your position. You have no choice but to fight.`,
    enemy: { name: 'Security Team', health: 80, damage: 20 },
    successNode: 'escape_success',
    failureNode: 'combat_defeat'
  },

  escape_run: {
    id: 'escape_run',
    type: 'story',
    title: '🏃 Escape',
    text: `You sprint for the exit. Security is right behind you. You burst through the doors and into the neon streets.

Behind you, alarms fade into the city noise. You made it out.`,
    reward: { experience: 30 },
    choices: [
      { text: '🏠 Return to your apartment', nextNode: 'mission_complete', emoji: '🏠' }
    ]
  },

  escape_success: {
    id: 'escape_success',
    type: 'story',
    title: '✅ Clean Escape',
    text: `You slip away into the shadows. No pursuit. No alarms. You're a ghost.`,
    reward: { experience: 40 },
    choices: [
      { text: '🏠 Return home', nextNode: 'mission_complete', emoji: '🏠' }
    ]
  },

  mission_complete: {
    id: 'mission_complete',
    type: 'story',
    title: '🎉 Mission Complete',
    text: `You return to your apartment. A message awaits: "Payment received. Well done."

4,000 credits appear in your account.

But the data you recovered... it's disturbing. Project ORACLE. Project HELIOS. They're connected. And you're now part of something much bigger than a simple data heist.

The real game is just beginning.`,
    reward: { credits: 4000, experience: 150 },
    choices: [
      { text: '🔄 Continue your journey', nextNode: 'start', emoji: '🔄' }
    ]
  },

  run_from_security: {
    id: 'run_from_security',
    type: 'skillCheck',
    title: '🏃 Evasion',
    text: `You grab what you can and run. Security teams are sweeping the building.`,
    skillCheck: 'stealth',
    difficulty: 8,
    successNode: 'escape_success',
    failureNode: 'caught_by_security'
  },

  caught_by_security: {
    id: 'caught_by_security',
    type: 'combat',
    title: '⚔️ Cornered',
    text: `Security corners you in the stairwell. They're armed and dangerous.`,
    enemy: { name: 'Corporate Hit Squad', health: 100, damage: 25 },
    successNode: 'fight_escape_success',
    failureNode: 'captured'
  },

  fight_escape_success: {
    id: 'fight_escape_success',
    type: 'story',
    title: '⚔️ Hard Won Freedom',
    text: `You fight your way out. Bruised, bloodied, but free. You disappear into the city's underbelly.

You'll need to lay low for a while.`,
    reward: { experience: 60 },
    choices: [
      { text: '🏠 Find a safe house', nextNode: 'start', emoji: '🏠' }
    ]
  },

  captured: {
    id: 'captured',
    type: 'story',
    title: '💀 Captured',
    text: `They overwhelm you. Everything goes black.

You wake up days later in a strange facility. Your implant has been wiped. Your credits are gone. You've lost everything.

But you're alive. That's something.`,
    reward: { credits: -500, experience: 0 },
    choices: [
      { text: '🔄 Start over', nextNode: 'start', emoji: '🔄' }
    ]
  },

  apartment_defense: {
    id: 'apartment_defense',
    type: 'combat',
    title: '⚔️ Last Stand',
    text: `You barricade your apartment door. Moments later, security breaches it.`,
    enemy: { name: 'Corporate Breach Team', health: 90, damage: 22 },
    successNode: 'defense_victory',
    failureNode: 'captured'
  },

  defense_victory: {
    id: 'defense_victory',
    type: 'story',
    title: '⚔️ Defended',
    text: `Against all odds, you repel the security team. But your apartment is compromised. You can't stay here.`,
    reward: { experience: 70 },
    choices: [
      { text: '🏃 Flee into the city', nextNode: 'explore_streets', emoji: '🏃' }
    ]
  },

  fight_escape: {
    id: 'fight_escape',
    type: 'skillCheck',
    title: '⚔️ Combat Escape',
    text: `You fight your way through the security forces.`,
    skillCheck: 'combat',
    difficulty: 8,
    successNode: 'escape_success',
    failureNode: 'fight_guards'
  },

  hide_escape: {
    id: 'hide_escape',
    type: 'skillCheck',
    title: '🎭 Stealth Escape',
    text: `You find a hiding spot and wait for security to pass.`,
    skillCheck: 'stealth',
    difficulty: 9,
    successNode: 'escape_success',
    failureNode: 'caught_hiding'
  },

  caught_hiding: {
    id: 'caught_hiding',
    type: 'combat',
    title: '🚨 Discovered',
    text: `They find you. No more hiding.`,
    enemy: { name: 'Security Patrol', health: 70, damage: 18 },
    successNode: 'escape_success',
    failureNode: 'combat_defeat'
  },

  force_locker: {
    id: 'force_locker',
    type: 'skillCheck',
    title: '💥 Forced Entry',
    text: `You attempt to physically force the security locker open.`,
    skillCheck: 'combat',
    difficulty: 7,
    successNode: 'locker_success',
    failureNode: 'alarm_triggered'
  },

  access_helios_server: {
    id: 'access_helios_server',
    type: 'skillCheck',
    title: '💻 HELIOS Access',
    text: `You attempt to hack into the HELIOS server network.`,
    skillCheck: 'techSkill',
    difficulty: 12,
    successNode: 'helios_revelation',
    failureNode: 'server_lockout'
  }
};

module.exports = { dialogueNodes };
