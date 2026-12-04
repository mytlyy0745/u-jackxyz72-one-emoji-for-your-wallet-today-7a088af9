// Entry program for make.fun competition u-jackxyz72-one-emoji-for-your-wallet-today-7a088af9.
// Reads entry.txt, enforces the competition's output gate, writes the text
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// reads the output back and exits non-zero unless the bytes match.
// Node 22+, standard library only, deterministic: no network, no randomness.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error('gate failed: ' + message);
  process.exit(1);
}

// Improvement B: validate the whole output gate up front, BEFORE any
// filesystem side effect (no directory is created, no file is written).
// Collects every violation and fails fast with one clear message listing
// them all, instead of stopping at the first problem or writing output
// that could never pass the gate.
function validateGate(text) {
  const violations = [];
  if (text.trim().length === 0) violations.push('entry must not be only white space');
  // Gate for "One Emoji for Your Wallet Today": 1 to 280 characters and
  // exactly one single emoji, nothing else.
  const chars = [...text].length;
  if (chars < 1 || chars > 280) violations.push('entry must be 1 to 280 characters, got ' + chars);
  const segments = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)];
  if (segments.length !== 1) {
    violations.push('entry must be exactly one emoji, got ' + segments.length + ' grapheme clusters');
  } else if (!/\p{Extended_Pictographic}/u.test(segments[0].segment)) {
    violations.push('entry must be exactly one emoji');
  }
  return violations;
}

const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, 'entry.txt');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const outPath = join(outDir, 'entry.txt');

const bytes = readFileSync(inputPath);
const text = bytes.toString('utf8');
const violations = validateGate(text);
if (violations.length > 0) fail('entry violates the output gate: ' + violations.join('; '));

// Improvement A: make sure the output file's parent directory exists before
// writing. Create it if missing, then verify it is actually a directory;
// a stale file at that path (or a failed mkdir) must fail loudly here
// instead of surfacing later as a confusing write error.
const parentDir = dirname(outPath);
mkdirSync(parentDir, { recursive: true });
if (!existsSync(parentDir) || !statSync(parentDir).isDirectory()) {
  fail('output directory is not available: ' + parentDir);
}

writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  console.error('output mismatch: bytes written differ from entry.txt');
  process.exit(1);
}
console.log('ok: wrote ' + written.length + ' bytes to ' + outPath);
