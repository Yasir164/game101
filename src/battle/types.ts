export type Element = 'flame' | 'shade' | 'tide';

export interface AttackMove {
  readonly kind: 'attack';
  readonly id: string;
  readonly name: string;
  readonly element: Element;
  readonly power: number;
}

/** Halves the damage one ally takes this round. */
export interface GuardMove {
  readonly kind: 'guard';
  readonly id: string;
  readonly name: string;
}

export type Move = AttackMove | GuardMove;

export interface Fighter {
  readonly id: string;
  readonly name: string;
  readonly element: Element;
  readonly maxHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly moves: readonly Move[];
}

/** Something the party can say to an enemy. */
export interface Topic {
  readonly id: string;
  readonly text: string;
  /** Below zero calms the enemy; above zero hardens them. */
  readonly resolveChange: number;
}

export interface Enemy extends Fighter {
  /** Bad topics can push resolve above this, so talking can be ruined. */
  readonly startResolve: number;
  readonly topics: readonly Topic[];
}

export interface Plan {
  readonly move: Move;
  readonly targetId: string;
}

export interface HeroState {
  readonly fighter: Fighter;
  readonly health: number;
}

export interface EnemyState {
  readonly fighter: Enemy;
  readonly health: number;
  readonly resolve: number;
  /** Ids of topics already used. Each one only works once. */
  readonly heard: readonly string[];
  /** What they will do this round. Null once they are out of the battle. */
  readonly plan: Plan | null;
}

export type Outcome = 'won' | 'lost' | 'talked';

export interface BattleState {
  readonly round: number;
  readonly heroes: readonly HeroState[];
  readonly enemies: readonly EnemyState[];
  /** Null while the battle is still going. */
  readonly outcome: Outcome | null;
}

/** What one hero does this round. */
export type Choice =
  | { readonly kind: 'move'; readonly heroId: string; readonly moveId: string; readonly targetId: string }
  | { readonly kind: 'talk'; readonly heroId: string; readonly topicId: string; readonly targetId: string };

export type Effect = 'strong' | 'weak' | 'normal';

/** What happened in a round, in order, for the screen to show. */
export type BattleEvent =
  | { readonly type: 'guard'; readonly by: string; readonly target: string }
  | {
      readonly type: 'hit';
      readonly by: string;
      readonly target: string;
      readonly moveId: string;
      readonly damage: number;
      readonly effect: Effect;
      readonly guarded: boolean;
    }
  | { readonly type: 'talk'; readonly by: string; readonly target: string; readonly topicId: string; readonly change: number }
  | { readonly type: 'skip'; readonly by: string }
  | { readonly type: 'down'; readonly target: string }
  | { readonly type: 'calmed'; readonly target: string }
  | { readonly type: 'end'; readonly outcome: Outcome };

/** Returns a number from 0 up to, but not including, 1. Same shape as Math.random. */
export type Random = () => number;
