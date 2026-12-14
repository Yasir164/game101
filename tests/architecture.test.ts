import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Battle and story rules must run without a screen, so they can be tested quickly.
const SCREEN_FREE_FOLDERS = ['src/battle', 'src/story'];

function importsPhaser(code: string): boolean {
  return /(?:from|import)\s*\(?\s*['"]phaser(?:\/[^'"]*)?['"]/.test(code);
}

function typescriptFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.ts'))
    .map((name) => join(folder, name));
}

describe('importsPhaser', () => {
  it.each([
    [`import { Scene } from 'phaser';`, true],
    [`import 'phaser';`, true],
    [`const p = await import("phaser");`, true],
    [`import { damage } from './damage';`, false],
    [`// phaser is not allowed here`, false],
  ])('%s -> %s', (code, expected) => {
    expect(importsPhaser(code)).toBe(expected);
  });
});

describe('folder rules', () => {
  it.each(SCREEN_FREE_FOLDERS)('%s does not import Phaser', (folder) => {
    const offenders = typescriptFiles(folder).filter((file) =>
      importsPhaser(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
