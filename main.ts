import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`makefun entry: ${message}`);
  process.exit(1);
}

function copyTree(name: 'game' | 'screenshots'): void {
  const source = join(repositoryRoot, name);
  const target = join(outputRoot, name);
  if (!existsSync(source) || !statSync(source).isDirectory()) {
    fail(`${name}/ is missing at the repository root`);
  }
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true, dereference: false });
}

mkdirSync(outputRoot, { recursive: true });
copyTree('game');
copyTree('screenshots');
rmSync(join(outputRoot, 'dossier.json'), { force: true });

try {
  const dossier = buildDossier(outputRoot, caps);
  writeFileSync(join(outputRoot, 'dossier.json'), dossier);
  console.log(`makefun entry: wrote ${join(outputRoot, 'dossier.json')} (${dossier.byteLength} bytes)`);
} catch (error) {
  if (error instanceof DossierError) {
    fail(error.message);
  }
  throw error;
}
