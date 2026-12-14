# Game101: plan for the first version (v0.1)

An original story RPG for the browser. One chapter, about 20 minutes long, with
three story battles whose results change what happens next.

## The main idea

**Battles are part of the story, not a break from it.**

- Every battle is against a named character with a reason to fight.
- A battle can end three ways: you **win**, you **lose**, or you **talk them down**.
- The game never shows "Game over". The story continues from whichever way it ended,
  and people remember it.

## Story (draft; names can change)

**Working title: The Last Lamplighter**

The town of Hollowmere stays safe at night because its lamps never go out. You are
the lamplighter's apprentice. One evening the lamps start going dark, one by one,
and your teacher is missing.

| Scene | What happens | Battle |
|---|---|---|
| 1. The square | The first lamp dies. Your friend Wren joins you. | Tutorial: a frightened Shade |
| 2. The old road | Your rival Corin is putting lamps out on purpose. | Corin |
| 3. The lighthouse | You find your teacher, and learn the lamps were a cage, not a shield. | Your teacher |

**Ending:** relight the last lamp, or let it go dark. Which people stand with you
depends on how the three battles ended.

## Battles

Turn-based, two against one or two. Your party is fixed: you and Wren.

- **Four actions each:** three moves and one **Talk** option.
- **Three elements:** Flame beats Shade, Shade beats Tide, Tide beats Flame.
  Strong hits do x1.5 damage, weak hits x0.67.
- **Resolve:** enemies have a second bar beside health. The right Talk choices lower
  it, and at zero they stop fighting. Clues come from earlier dialogue, so paying
  attention to the story helps you in battle.
  Bad choices raise it, and each one can only be used once, so talking can be ruined.
  How you open the conversation before a fight sets how much Resolve they start with.
- **One voice at a time:** only one of you can talk each round, so the other can guard.
- **Enemy plans are visible:** you see what the enemy will do next turn, so each turn
  is a decision and not a guess.

## In and out of v0.1

| In | Not yet |
|---|---|
| 3 small maps | Catching or collecting creatures |
| 3 battles, 3 outcomes each | Levels, experience, random encounters |
| About 8 characters to talk to | Shops, inventory, equipment |
| 2 endings | Side quests |
| One automatic save slot | Multiplayer, mobile controls |
| Keyboard controls | Custom art and music |

If something is not in the left column, it waits for v0.2.

## Tools

| Tool | Job |
|---|---|
| TypeScript | The language. Catches mistakes such as a misspelled move name before the game runs. |
| Phaser 4 | Draws maps and sprites, reads the keyboard, plays sound. |
| Vite | Runs the game locally and reloads it when a file changes. |
| Vitest | Tests the battle rules and the story data. |
| Tiled | Free map editor. Saves maps as JSON, so Git can track them. |

Art and sound: free CC0 packs (for example Kenney) as placeholders, each listed in
`CREDITS.md`. Nothing from existing Pokemon games or fan games.

## Folder layout

```text
src/
  battle/    battle rules only, no graphics
  story/     dialogue runner and story flags
  scenes/    what is on screen: title, map, battle, ending
  data/      characters, moves, dialogue, battles
  main.ts    starts the game
public/      maps, images, sound
tests/
```

Two rules keep it easy to change:

1. `battle/` and `story/` never import Phaser, so they can be tested without a screen.
2. New characters, moves and dialogue go in `data/`, with no new code needed.

Battles and story talk to each other through **flags**, for example
`corin = "won" | "lost" | "talked"`. A battle sets one; later dialogue reads it.

## Steps

Each step is one branch and one pull request, and leaves something that runs.

| # | Branch | Done when |
|---|---|---|
| 0 | first commit on `main` | An empty Phaser window opens with `npm run dev`; `npm test` passes |
| 1 | `feature/battle-rules` | Tests play full battles to all three outcomes |
| 2 | `feature/battle-screen` | You can play the Corin battle with plain shapes |
| 3 | `feature/dialogue` | A conversation with choices sets a flag, and the Corin battle reads it |
| 4 | `feature/map` | You walk around the square, talk to someone, and start a battle |
| 5 | `feature/chapter-one` | All scenes, battles and both endings can be played through |
| 6 | `feature/save-and-sound` | Closing the tab and returning continues the story |
| 7 | `feature/publish` | Someone else can play it from a link |

**Checkpoint after step 2.** Play the Corin battle five times. If you don't want a
sixth, change the battle rules before building anything else.

## Finished means

- A new player gets from the title to an ending without help.
- All nine battle outcomes have been reached, and each changes at least one later line.
- Two people other than you have played it and said what confused them.
