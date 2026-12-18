// The portal is one of the two references of the Flipova style (with the brand guidelines site of flipova.assets).
// @flipova/frontend copies its look, so the portal never depends on the kit: it reads the theme from @flipova/assets
// and its texts from @flipova/languages, directly. This test keeps that edge of the dependency graph out.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

describe('the portal depends on the sources of the style, not on the kit', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const declared = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((n) => n.startsWith('@flipova/'));

  it('declares @flipova/assets and @flipova/languages only', () => {
    expect(declared.sort()).toEqual(['@flipova/assets', '@flipova/languages']);
  });

  it('imports no @flipova/frontend module', () => {
    const files = walk(join(ROOT, 'src')).filter((f) => /\.(jsx?|tsx?|css)$/.test(f));
    expect(files.filter((f) => readFileSync(f, 'utf8').includes('@flipova/frontend'))).toEqual([]);
  });
});
