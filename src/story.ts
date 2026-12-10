/** Story presentation data and slideshow playback state for Acts I–IV and endings A/B (P22). */

export interface StorySlide {
  readonly id: string;
  readonly heading: string;
  readonly caption: string;
  readonly backdrop: string;
  readonly cue: 'calm' | 'march' | 'battle' | 'triumph';
  readonly reflection?: string;
}

export type StorySequenceId =
  | 'act-1'
  | 'act-2'
  | 'act-3'
  | 'act-4'
  | 'ending-a'
  | 'ending-b'
  | 'cs_act2_end'
  | 'cs_act4_end_order'
  | 'cs_act4_end_ember';

export interface StorySequence {
  readonly id: StorySequenceId;
  readonly act: 1 | 2 | 3 | 4;
  readonly kind: 'intro' | 'ending';
  readonly title: string;
  readonly subtitle?: string;
  readonly triggerNode?: string;
  readonly completedNodeTrigger?: string;
  readonly music?: string;
  readonly slides: readonly StorySlide[];
}

export const STORY_SEQUENCES: readonly StorySequence[] = [
  {
    id: 'act-1',
    act: 1,
    kind: 'intro',
    title: 'Act I — The Border Fords',
    subtitle: 'The March across Thornvael Begins',
    triggerNode: 'm01-blood-at-the-ford',
    slides: [
      {
        id: 'a1-1',
        heading: 'Funeral Pyres along the Border Fords',
        caption: 'Cold, relentless rain lashes the swollen timber crossings of the frontier, washing soot and viscera into the gray rapids. Frontier watchtowers have burned to blackened stumps, their halberdiers butchered where they stood by howling gnoll war-packs. As iron crows wheel over the mire, your veterans tighten their harness—beyond these shallows lies a frontier forsaken by the gods.',
        backdrop: '/art/slides/slide_act1_thornwick_rain.jpg',
        cue: 'calm',
        reflection: '“Steel remembers what bone forgets: on this border, mercy is only a slower way to bleed.”',
      },
      {
        id: 'a1-2',
        heading: 'The Iron Covenant of Thornwick',
        caption: 'Behind the soot-blackened bastions of Thornwick Keep, scarred sellswords, hooded border rangers, and renegade battle-mages huddle over iron braziers. Gold cannot resurrect the dead, yet the Imperial writ is stamped in crimson wax: force the sunken crossings, cleave through the highland horde, and purge the ancient evil awakening in the dark.',
        backdrop: '/art/slides/slide_act1_ashbrook_gate.jpg',
        cue: 'march',
        reflection: '“Twelve blades against a wilderness of fangs. If we break, the bells of Thornwick toll for an empty keep.”',
      },
    ],
  },
  {
    id: 'act-2',
    act: 2,
    kind: 'intro',
    title: 'Act II — The Desiccated Marches',
    subtitle: 'Crossing the sunken mire into the scorching wastes',
    triggerNode: 'm12-redmarsh-border',
    completedNodeTrigger: 'm11-ashbrook-retreat',
    slides: [
      {
        id: 'a2-1',
        heading: 'The Bone Causeway of Redmarsh',
        caption: 'The brackish swamps recede into cracked salt flats littered with the calcified ribcages of primeval beasts. A forgotten imperial highway cuts through the alkaline silt, its runic mile-markers chipped and stained by blood-cultists. Above, a merciless copper sun hangs like an open furnace, baking the dead and drawing venomous things from subterranean fissures.',
        backdrop: '/art/slides/slide_act2_redmarsh_stilts.jpg',
        cue: 'march',
        reflection: '“The salt bites at cracked lips and rusted mail alike. Out here, even water tastes of ash and ancient slaughter.”',
      },
      {
        id: 'a2-2',
        heading: 'The Furnace Winds of the Dune Sea',
        caption: 'Gales of stinging quartz and sulfur howl between cyclopean basalt pillars that once held back the underworld. Across the shifting dunes, dune scourges and burrowing abominations stalk the column, drawn by the thrum of desecrated elemental shrines. Two sunken passes pierce the canyon wall—each flanked by weeping effigies of forgotten kings.',
        backdrop: '/art/slides/slide_act2_dry_cistern.jpg',
        cue: 'battle',
        reflection: '“The dunes bury crowns and beggars without distinction. Keep your shields locked; the wind itself carries teeth.”',
      },
    ],
  },
  {
    id: 'act-3',
    act: 3,
    kind: 'intro',
    title: 'Act III — Descent into the Sunless Deeps',
    subtitle: 'The Iron Coast, The Drowned Citadel & The Rearguard of Burning Harbor',
    triggerNode: 'm24-pledge-at-oakhaven',
    completedNodeTrigger: 'm23-fork-of-spears',
    slides: [
      {
        id: 'a3-1',
        heading: 'The Dry Cisterns & The Road to Oakhaven',
        caption: 'Behind the forked ridge of Ironheart, Gorrathul’s mountain cisterns stood revealed as dry red silt—a fifty-year mirage kept alive at spearpoint. Turning west from the salt wastes, your column descends through towering ironwood groves toward Oakhaven and Harborwatch, where Harbor Marshal Veyra and Master Shipwright Kors race against tectonic tremors to hammer together the last evacuation caravels.',
        backdrop: '/art/slides/slide_act3_oakhaven_cliffs.jpg',
        cue: 'march',
        reflection: '“When a continent catches fire, men run to the sea. But every hull has a waterline—and not everyone on the pier will ever board a ship.”',
      },
      {
        id: 'a3-2',
        heading: 'The Rearguard of the Iron Coast',
        caption: 'Storm-lashed cliffs ring the sunless sea-caves of the Drowned Citadel and the roaring riverlocks above Harborwatch. Between predatory warbands tearing at each other for boarding manifests and the primeval Elder Juggernaut stirring in tectonic agony, Chief Healer Sera tends the broken in the glade while you stand as the Shield of the Departing—buying every minute of hull-caulking in blood.',
        backdrop: '/art/slides/slide_act3_burning_harbor.jpg',
        cue: 'battle',
        reflection: '“Hold the riverlocks, hold the infirmary, hold the final pier. We do not fight for gold anymore; we fight so their sails clear the rim.”',
      },
    ],
  },
  {
    id: 'act-4',
    act: 4,
    kind: 'intro',
    title: 'Act IV — Gates of the Infernal Sanctuary',
    subtitle: 'The Obsidian Caldera & The Reckoning of Will',
    triggerNode: 'm36-heartland-march',
    completedNodeTrigger: 'm35-burning-harbor',
    slides: [
      {
        id: 'a4-1',
        heading: 'The Empty Slipways & The Obsidian Caldera',
        caption: 'Behind Harborwatch’s scorched breakwater, the white sails of the evacuation armada shrink into pinpricks against the western mist—safe beyond the rim. Turning your back on the ocean beside Marshal Veyra and Marshal Vance, you march fifty leagues east along the cracked basalt highway into the Obsidian Caldera, where the Iron Pact fortifies the Infernal Sanctuary above rivers of white-hot slag.',
        backdrop: '/art/slides/slide_act4_highcrest_spire.jpg',
        cue: 'battle',
        reflection: '“The fleet has sailed. Their dawn is on the water. We have bought them their morning—now let us march into the night.”',
      },
      {
        id: 'a4-2',
        heading: 'Highcrest Citadel & The Threshold of Will',
        caption: 'At Highcrest Citadel, Archivist Orla decodes the final ledgers linking Morvessa’s northern Salt Tithe to the Iron Pact’s treason, while Weaponsmith Elda tempers meteoric steel against volcanic ash. Beyond Greystone Bastion, Ashveil Gorge, and the Gauntlet of Iron waits the Threshold Chamber—where Arch-Warden Korrath’s petrified law and Ember Overlord Vorak’s living kiln demand an answer: what deserves to rise from the ashes of a dying world?',
        backdrop: '/art/slides/slide_act4_threshold.jpg',
        cue: 'battle',
        reflection: '“No one left is asking us to hold a bridge. At the furnace heart of the earth, we decide who holds the right to name the dawn.”',
      },
    ],
  },
  {
    id: 'ending-a',
    act: 4,
    kind: 'ending',
    title: 'Victory — The Purging of Thornvael',
    subtitle: 'Path of Order: Breaking the Petrified Law',
    triggerNode: 'm45-crown-of-order',
    completedNodeTrigger: 'm45-crown-of-order',
    music: 'music_ending_crown',
    slides: [
      {
        id: 'ea-1',
        heading: 'Shattering of the Necrotic Core',
        caption: 'With a chime of sundered granite, the necrotic tether snaps. Molten fissures cool into harmless black basalt as clean mountain winds sweep the Caldera, and far to the west, the returning sails of the fleet turn homeward.',
        backdrop: '/art/slides/slide_ending_a_purging.jpg',
        cue: 'triumph',
        reflection: 'The nightmare is broken. Our hands are stained with ash, but the sky—for the first time in an age—is blue.',
      },
      {
        id: 'ea-2',
        heading: 'Dawn upon the Reclaimed Realm',
        caption: 'Golden morning light spills across the emerald hills of Thornwick and the healing shallows of the Border Fords. Far to the west, the returning sails of the evacuation armada catch a clean breeze, turning homeward toward a shore that no longer burns. Notched swords and dented shields hang above rebuilding hearths—and the quiet saga of the rearguard who stayed behind to buy the world another morning echoes through generations of hard-won peace.',
        backdrop: '/art/slides/slide_ending_a_dawn.jpg',
        cue: 'calm',
        reflection: '“The empire was stone and silence; the dawn is scarred, imperfect, and free. Let a living world learn how to keep it.”',
      },
    ],
  },
  {
    id: 'ending-b',
    act: 4,
    kind: 'ending',
    title: 'Alternative Ending — Rise of the Dark Sovereign',
    subtitle: 'Path of Ember: The Crown of Thorns and Cinder',
    triggerNode: 'm46-ember-reckoning',
    completedNodeTrigger: 'm46-ember-reckoning',
    music: 'music_ending_ember',
    slides: [
      {
        id: 'eb-1',
        heading: 'Claiming the Crown of Thorns and Cinder',
        caption: 'Vorak sinks into the magma, yet the Crown of Thorns and Cinder waits upon the obsidian altar. Lifting it, the hero bends every leyline of the continent to a single, unbreakable sovereign will.',
        backdrop: '/art/slides/slide_ending_b_sovereign.jpg',
        cue: 'triumph',
        reflection: 'Let them call it tyranny. Beneath the rule of steel and cinder, no storm, no traitor, and no god will ever break these borders again.',
      },
      {
        id: 'eb-2',
        heading: 'The Iron Throne of the New Age',
        caption: 'Standards of crimson velvet and smoking steel rise over every stronghold from the Border Fords to the Obsidian Peaks. The Caldera obeys its new master, sealing its fissures into an impregnable fortress of black glass. Man, beast, and risen dead kneel in hushed, terrified awe before the Sovereign of Embers and Shadow—pacifying Thornvael at last under an iron dominion that will never falter, never bleed, and never fall.',
        backdrop: '/art/slides/slide_ending_b_sovereign.jpg',
        cue: 'march',
        reflection: '“Let them call it tyranny. Beneath the peace of steel and cinder, no storm, no traitor, and no god will ever break these borders again.”',
      },
    ],
  },
];

export const ENDING_SEQUENCES: readonly StorySequence[] = [
  {
    id: 'cs_act2_end',
    act: 2,
    kind: 'ending',
    title: 'Act II Ending — The Frozen Lie',
    subtitle: 'Ironheart Bastion & The Dry Cisterns',
    completedNodeTrigger: 'm23-fork-of-spears',
    music: 'music_cutscene_omen',
    slides: [
      {
        id: 'cs_act2_end-1',
        heading: 'The Dry Cisterns',
        caption: 'The great iron sluice-gates groan open onto a subterranean cathedral engineered for three million barrels of glacial water. Instead, dry wind whistles across a silent canyon of cracked red silt—the glaciers died fifty years ago.',
        backdrop: '/art/slides/slide_act2_dry_cistern.jpg',
        cue: 'calm',
        reflection: 'The well is dry. The road leads to the sea.',
      },
    ],
  },
  {
    id: 'cs_act4_end_order',
    act: 4,
    kind: 'ending',
    title: 'Act IV Ending A — Crown of Order',
    subtitle: 'Path of Order: The Purging of Thornvael',
    triggerNode: 'm45-crown-of-order',
    completedNodeTrigger: 'm45-crown-of-order',
    music: 'music_ending_crown',
    slides: [
      {
        id: 'cs_act4_end_order-1',
        heading: 'Shattering of the Necrotic Core',
        caption: 'With a chime of sundered granite, the necrotic tether snaps. Molten fissures cool into harmless black basalt as clean mountain winds sweep the Caldera, and far to the west, the returning sails of the fleet turn homeward.',
        backdrop: '/art/slides/slide_ending_a_purging.jpg',
        cue: 'triumph',
        reflection: 'The nightmare is broken. Our hands are stained with ash, but the sky—for the first time in an age—is blue.',
      },
      {
        id: 'cs_act4_end_order-2',
        heading: 'Dawn upon the Reclaimed Realm',
        caption: 'Golden morning light spills across the emerald hills of Thornwick and the healing shallows of the Border Fords. Far to the west, the returning sails of the evacuation armada catch a clean breeze, turning homeward toward a shore that no longer burns.',
        backdrop: '/art/slides/slide_ending_a_dawn.jpg',
        cue: 'calm',
        reflection: 'The empire was stone and silence; the dawn is scarred, imperfect, and free. Let a living world learn how to keep it.',
      },
    ],
  },
  {
    id: 'cs_act4_end_ember',
    act: 4,
    kind: 'ending',
    title: 'Act IV Ending B — Ember Reckoning',
    subtitle: 'Path of Ember: Rise of the Dark Sovereign',
    triggerNode: 'm46-ember-reckoning',
    completedNodeTrigger: 'm46-ember-reckoning',
    music: 'music_ending_ember',
    slides: [
      {
        id: 'cs_act4_end_ember-1',
        heading: 'Claiming the Crown of Thorns and Cinder',
        caption: 'Vorak sinks into the magma, yet the Crown of Thorns and Cinder waits upon the obsidian altar. Lifting it, the hero bends every leyline of the continent to a single, unbreakable sovereign will.',
        backdrop: '/art/slides/slide_ending_b_sovereign.jpg',
        cue: 'triumph',
        reflection: 'Let them call it tyranny. Beneath the rule of steel and cinder, no storm, no traitor, and no god will ever break these borders again.',
      },
      {
        id: 'cs_act4_end_ember-2',
        heading: 'The Iron Throne of the New Age',
        caption: 'Standards of crimson velvet and smoking steel rise over every stronghold from the Border Fords to the Obsidian Peaks. The Caldera obeys its new master, sealing its fissures into an impregnable fortress of black glass.',
        backdrop: '/art/slides/slide_ending_b_sovereign.jpg',
        cue: 'march',
        reflection: 'Let them call it tyranny. Beneath the rule of steel and cinder, no storm, no traitor, and no god will ever break these borders again.',
      },
    ],
  },
];

export const ALL_STORY_SEQUENCES: readonly StorySequence[] = [...STORY_SEQUENCES, ...ENDING_SEQUENCES];

export interface StoryPlayer {
  readonly sequence: StorySequence;
  index: number;
  finished: boolean;
  replays: number;
}

export function sequenceById(id: StorySequence['id']): StorySequence {
  const found = ALL_STORY_SEQUENCES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown story sequence: ${id}`);
  return found;
}

export function sequenceForNode(nodeId: string): StorySequence | null {
  return STORY_SEQUENCES.find((s) => s.triggerNode === nodeId) ?? null;
}

export function actTransitionForCompletedNode(nodeId: string): StorySequence | null {
  return STORY_SEQUENCES.find((s) => s.completedNodeTrigger === nodeId) ?? null;
}

export function endingForCompletedNode(nodeId: string): StorySequence | null {
  const normalized = nodeId.toLowerCase();
  if (normalized === 'm23' || normalized === 'm23-fork-of-spears') {
    return sequenceById('cs_act2_end');
  }
  if (normalized === 'm45' || normalized === 'm45-crown-of-order') {
    return sequenceById('cs_act4_end_order');
  }
  if (normalized === 'm46' || normalized === 'm46-ember-reckoning') {
    return sequenceById('cs_act4_end_ember');
  }
  return ENDING_SEQUENCES.find((s) => s.completedNodeTrigger === nodeId) ?? null;
}

export function getActTransition(fromAct: 1 | 2 | 3, toAct: 2 | 3 | 4): StorySequence | undefined {
  if (fromAct === 1 && toAct === 2) return sequenceById('act-2');
  if (fromAct === 2 && toAct === 3) return sequenceById('act-3');
  if (fromAct === 3 && toAct === 4) return sequenceById('act-4');
  return undefined;
}

export function getEndingSequence(ending: 'victory' | 'alternative'): StorySequence {
  return sequenceById(ending === 'victory' ? 'ending-a' : 'ending-b');
}

export function openStory(id: StorySequence['id']): StoryPlayer {
  return { sequence: sequenceById(id), index: 0, finished: false, replays: 0 };
}

export function advanceStory(player: StoryPlayer): StoryPlayer {
  if (player.finished) return player;
  if (player.index + 1 < player.sequence.slides.length) {
    return { ...player, index: player.index + 1 };
  }
  return { ...player, finished: true };
}

export function previousStory(player: StoryPlayer): StoryPlayer {
  if (player.index > 0) {
    return { ...player, index: player.index - 1, finished: false };
  }
  return player;
}

export function skipStory(player: StoryPlayer): StoryPlayer {
  return { ...player, index: Math.max(0, player.sequence.slides.length - 1), finished: true };
}

export function replayStory(player: StoryPlayer): StoryPlayer {
  return { ...player, index: 0, finished: false, replays: player.replays + 1 };
}

// ---- Cinematics codex: watched marks and unlock gating (same localStorage pattern as the relic codex) ----

export const STORY_WATCHED_KEY = 'thornvael_story_watched_v1';

/** Minimal storage shape shared with preferences.ts so tests can inject a plain store. */
export type StoryStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const memoryWatched = new Set<StorySequenceId>();

function storyStorage(store?: StoryStore | null): StoryStore | null {
  if (store !== undefined) return store;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function isStorySequenceId(value: unknown): value is StorySequenceId {
  return typeof value === 'string' && ALL_STORY_SEQUENCES.some((s) => s.id === value);
}

/** Load every story sequence already watched, merging persisted ids into the in-memory fallback. */
export function loadWatchedSequences(store?: StoryStore | null): Set<StorySequenceId> {
  const storage = storyStorage(store);
  if (!storage) return new Set(memoryWatched);
  try {
    const raw = storage.getItem(STORY_WATCHED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) if (isStorySequenceId(id)) memoryWatched.add(id);
      }
    }
  } catch {
    // Malformed JSON keeps the in-memory marks
  }
  return new Set(memoryWatched);
}

/** Persist the watched set; the in-memory fallback always tracks it for headless runs. */
export function saveWatchedSequences(watched: ReadonlySet<StorySequenceId>, store?: StoryStore | null): void {
  memoryWatched.clear();
  for (const id of watched) memoryWatched.add(id);
  const storage = storyStorage(store);
  if (!storage) return;
  try {
    storage.setItem(STORY_WATCHED_KEY, JSON.stringify([...memoryWatched]));
  } catch {
    // Storage quota or security error
  }
}

/** Mark a sequence as watched. Returns true only when the mark is new. */
export function markSequenceWatched(id: StorySequenceId, store?: StoryStore | null): boolean {
  if (!isStorySequenceId(id)) return false;
  const watched = loadWatchedSequences(store);
  if (watched.has(id)) return false;
  watched.add(id);
  saveWatchedSequences(watched, store);
  return true;
}

export function isSequenceWatched(id: StorySequenceId, store?: StoryStore | null): boolean {
  return loadWatchedSequences(store).has(id);
}

/** Act intros unlock in sequence; endings and side cutscenes unlock once Act IV is reached or the scene was watched. */
const ACT_INTROS: readonly StorySequenceId[] = ['act-1', 'act-2', 'act-3', 'act-4'];

export function isSequenceUnlocked(id: StorySequenceId, watched: ReadonlySet<StorySequenceId> = loadWatchedSequences()): boolean {
  if (watched.has(id)) return true;
  if (id === 'act-1') return true;
  const actIndex = ACT_INTROS.indexOf(id);
  if (actIndex > 0) return watched.has(ACT_INTROS[actIndex - 1]);
  return watched.has('act-4');
}

export interface StoryCodexEntry {
  readonly id: StorySequenceId;
  readonly title: string;
  readonly subtitle: string;
  readonly act: 1 | 2 | 3 | 4;
  readonly kind: 'intro' | 'ending';
  readonly slideCount: number;
  readonly watched: boolean;
  readonly unlocked: boolean;
}

/** Codex list of story scenes. Locked scenes stay out unless `includeLocked` is set. */
export function getStoryCodexEntries(
  opts: { includeLocked?: boolean; watched?: ReadonlySet<StorySequenceId> } = {},
): StoryCodexEntry[] {
  const watched = opts.watched ?? loadWatchedSequences();
  return ALL_STORY_SEQUENCES.filter((seq) => opts.includeLocked || isSequenceUnlocked(seq.id, watched)).map((seq) => ({
    id: seq.id,
    title: seq.title,
    subtitle: seq.subtitle ?? '',
    act: seq.act,
    kind: seq.kind,
    slideCount: seq.slides.length,
    watched: watched.has(seq.id),
    unlocked: isSequenceUnlocked(seq.id, watched),
  }));
}

/** Clear the watched marks (tests and the codex reset path). */
export function resetStoryWatched(store?: StoryStore | null): void {
  memoryWatched.clear();
  const storage = storyStorage(store);
  if (!storage) return;
  try {
    storage.removeItem(STORY_WATCHED_KEY);
  } catch {
    // Ignore storage denial
  }
}

// Re-export complete narrative continuity module (Acts I-IV complete story flags, dialogue scenes, barks, hub evolution)
export * from './story-complete.ts';

