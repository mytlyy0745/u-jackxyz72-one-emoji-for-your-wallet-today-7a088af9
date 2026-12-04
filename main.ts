// Entry program for make.fun competition u-jackxyz72-one-emoji-for-your-wallet-today-7a088af9.
// Reads entry.txt, enforces the competition's output gate, writes the text
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// reads the output back and exits non-zero unless the bytes match.
// Node 22+, standard library only, deterministic: no network, no randomness.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error('gate failed: ' + message);
  process.exit(1);
}

const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, 'entry.txt');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const outPath = join(outDir, 'entry.txt');

const bytes = readFileSync(inputPath);
const text = bytes.toString('utf8');
if (text.trim().length === 0) fail('entry must not be only white space');
// Gate for "One Emoji for Your Wallet Today": 1 to 280 characters and
// exactly one single emoji, nothing else.
const chars = [...text].length;
if (chars < 1 || chars > 280) fail('entry must be 1 to 280 characters, got ' + chars);
const segments = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)];
if (segments.length !== 1) fail('entry must be exactly one emoji, got ' + segments.length + ' grapheme clusters');
if (!/\p{Extended_Pictographic}/u.test(segments[0].segment)) fail('entry must be exactly one emoji');

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  console.error('output mismatch: bytes written differ from entry.txt');
  process.exit(1);
}
console.log('ok: wrote ' + written.length + ' bytes to ' + outPath);
