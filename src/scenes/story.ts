import type { Scenes } from 'phaser';
import type { Outcome } from '../battle/types';
import { corinFor } from '../data/corin';
import { CORIN_AFTER } from '../data/dialogue/corin-after';
import { CORIN_BEFORE } from '../data/dialogue/corin-before';
import type { StoryFlags } from '../data/flags';
import { PARTY } from '../data/party';
import type { Conversation } from '../story/types';
import type { BattleSetup } from './BattleScene';
import type { DialogueSetup } from './DialogueScene';

type ScenePlugin = Scenes.ScenePlugin;

/** Replaces whatever is on screen. (start alone only stops the scene it was called from.) */
function show(scenes: ScenePlugin, key: string, setup?: BattleSetup | DialogueSetup): void {
  for (const running of scenes.manager.getScenes(true)) scenes.stop(running);
  scenes.start(key, setup);
}

function talk(scenes: ScenePlugin, conversation: Conversation, flags: StoryFlags): Promise<StoryFlags> {
  return new Promise((onDone) => show(scenes, 'dialogue', { conversation, flags, onDone }));
}

function fight(scenes: ScenePlugin, sides: Omit<BattleSetup, 'onDone'>): Promise<Outcome> {
  return new Promise((onDone) => show(scenes, 'battle', { ...sides, onDone }));
}

/** Scene 2: talk, fight, then talk about how it went. */
export async function playCorinScene(scenes: ScenePlugin): Promise<void> {
  const flags = await talk(scenes, CORIN_BEFORE, {});
  const corin = await fight(scenes, { heroes: PARTY, enemies: [corinFor(flags)] });
  await talk(scenes, CORIN_AFTER, { ...flags, corin });
  show(scenes, 'title');
}
