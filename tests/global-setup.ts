import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { ROOT } from './lib/paths.ts';

/** Builds the site once, before any test file runs; the suites read dist/. */
export function setup(): void {
  const astro = resolve(ROOT, 'node_modules/astro/bin/astro.mjs');
  try {
    execFileSync(process.execPath, [astro, 'build'], { cwd: ROOT, stdio: 'pipe' });
  } catch (error) {
    const failure = error as { stdout?: Buffer; stderr?: Buffer };
    const output = `${failure.stdout?.toString() ?? ''}${failure.stderr?.toString() ?? ''}`;
    throw new Error(`astro build failed:\n${output}`, { cause: error });
  }
}
