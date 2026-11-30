// Cutest Cat Picture Showdown — entry program.
//
// The entry is one AI-generated picture of a tiny ginger kitten with a butterfly
// resting on its nose (see cat.png, bundled next to this file). This program does
// exactly one job: it copies that picture, byte for byte, to the output path the
// grader reads, /output/entry.png (or $OUTPUT_DIR/entry.png when set).
//
// The gate requires a whole PNG or JPEG, at most 1 MiB and at most 1024x1024 px.
// cat.png is a 1024x1024 PNG of 958,775 bytes, so the copy passes the gate as-is.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

// CRC-32 (IEEE 802.3) table, built once at startup.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Walk the PNG chunk list: verify every chunk's CRC and read the IHDR dimensions,
// so a structurally broken picture fails here instead of at the sealed gate.
function validatePng(picture: Buffer): { width: number; height: number } {
  let offset = PNG_SIGNATURE.length;
  let width = 0;
  let height = 0;
  let sawIend = false;
  while (offset + 12 <= picture.length) {
    const length = picture.readUInt32BE(offset);
    const type = picture.toString("ascii", offset + 4, offset + 8);
    const dataEnd = offset + 8 + length;
    if (dataEnd + 4 > picture.length) fail(`PNG chunk ${type} is truncated`);
    const storedCrc = picture.readUInt32BE(dataEnd);
    const actualCrc = crc32(picture.subarray(offset + 4, dataEnd));
    if (storedCrc !== actualCrc) fail(`PNG chunk ${type} failed its CRC check`);
    if (type === "IHDR") {
      width = picture.readUInt32BE(offset + 8);
      height = picture.readUInt32BE(offset + 12);
    }
    if (type === "IEND") {
      sawIend = true;
      if (dataEnd + 4 !== picture.length) fail("trailing bytes after PNG IEND chunk");
      break;
    }
    offset = dataEnd + 4;
  }
  if (!sawIend) fail("PNG is missing its IEND chunk");
  if (width === 0 || height === 0) fail("PNG is missing its IHDR chunk");
  return { width, height };
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "cat.png");
  const outputDir = resolve(process.env.OUTPUT_DIR ?? "/output");
  const outputPath = join(outputDir, "entry.png");

  let picture: Buffer;
  try {
    picture = readFileSync(sourcePath);
  } catch {
    fail(`could not read bundled picture at ${sourcePath}`);
  }

  // The gate only accepts a whole PNG or JPEG. Check the PNG signature first so a
  // truncated or wrong file fails loudly here instead of silently at the gate.
  if (!picture.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    fail("cat.png is not a valid PNG (bad signature)");
  }
  if (picture.length > MAX_BYTES) {
    fail(`cat.png is ${picture.length} bytes, over the 1 MiB gate limit`);
  }
  const { width, height } = validatePng(picture);
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    fail(`cat.png is ${width}x${height}, over the 1024x1024 gate limit`);
  }

  // Clear only the CONTENTS of the output directory. The directory itself is a
  // mount point for the grader and must never be removed.
  mkdirSync(outputDir, { recursive: true });
  for (const entry of readdirSync(outputDir)) {
    rmSync(join(outputDir, entry), { recursive: true, force: true });
  }

  writeFileSync(outputPath, picture);

  // Confirm the copy landed byte-identical: read it back and compare hashes.
  const written = readFileSync(outputPath);
  const sourceHash = createHash("sha256").update(picture).digest("hex");
  const writtenHash = createHash("sha256").update(written).digest("hex");
  if (sourceHash !== writtenHash) {
    fail("entry.png does not match cat.png after writing");
  }
  console.log(`wrote ${outputPath} (${picture.length} bytes, PNG ${width}x${height}, sha256 ${sourceHash.slice(0, 16)}…)`);
}

main();
