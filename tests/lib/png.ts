/**
 * Reads the pixels of a PNG file with 8-bit channels, colour (type 2) or
 * colour with alpha (type 6), not interlaced: what headless Chrome writes for
 * the films' posters. Any other kind of PNG reads as null, so a test that
 * needs the pixels fails rather than reading them wrong.
 */
import { inflateSync } from 'node:zlib';

export interface PngPixels {
  width: number;
  height: number;
  /** 3 (colour) or 4 (colour with alpha). */
  channels: number;
  /** Row after row, `channels` bytes a pixel, no filter bytes. */
  data: Uint8Array;
}

const SIGNATURE = '89504e470d0a1a0a';

function paeth(left: number, up: number, upLeft: number): number {
  const estimate = left + up - upLeft;
  const toLeft = Math.abs(estimate - left);
  const toUp = Math.abs(estimate - up);
  const toUpLeft = Math.abs(estimate - upLeft);
  if (toLeft <= toUp && toLeft <= toUpLeft) return left;
  return toUp <= toUpLeft ? up : upLeft;
}

export function readPng(bytes: Uint8Array): PngPixels | null {
  const file = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (file.length < 33 || file.subarray(0, 8).toString('hex') !== SIGNATURE) return null;
  let offset = 8;
  let header: { width: number; height: number; depth: number; type: number; interlace: number } | null = null;
  const compressed: Buffer[] = [];
  while (offset + 8 <= file.length) {
    const length = file.readUInt32BE(offset);
    const type = file.toString('latin1', offset + 4, offset + 8);
    const content = file.subarray(offset + 8, offset + 8 + length);
    if (content.length !== length) return null;
    if (type === 'IHDR') {
      header = {
        width: content.readUInt32BE(0),
        height: content.readUInt32BE(4),
        depth: content[8] ?? 0,
        type: content[9] ?? 0,
        interlace: content[12] ?? 0,
      };
    } else if (type === 'IDAT') compressed.push(content);
    else if (type === 'IEND') break;
    offset += 12 + length;
  }
  if (!header || header.depth !== 8 || header.interlace !== 0) return null;
  const channels = header.type === 2 ? 3 : header.type === 6 ? 4 : 0;
  if (channels === 0 || compressed.length === 0) return null;

  const raw = inflateSync(Buffer.concat(compressed));
  const stride = header.width * channels;
  if (raw.length !== header.height * (stride + 1)) return null;
  const data = new Uint8Array(header.height * stride);
  for (let row = 0; row < header.height; row += 1) {
    const filter = raw[row * (stride + 1)];
    const source = row * (stride + 1) + 1;
    const target = row * stride;
    for (let index = 0; index < stride; index += 1) {
      const value = raw[source + index] ?? 0;
      const left = index >= channels ? (data[target + index - channels] ?? 0) : 0;
      const up = row > 0 ? (data[target - stride + index] ?? 0) : 0;
      const upLeft = row > 0 && index >= channels ? (data[target - stride + index - channels] ?? 0) : 0;
      let decoded: number;
      if (filter === 0) decoded = value;
      else if (filter === 1) decoded = value + left;
      else if (filter === 2) decoded = value + up;
      else if (filter === 3) decoded = value + Math.floor((left + up) / 2);
      else if (filter === 4) decoded = value + paeth(left, up, upLeft);
      else return null;
      data[target + index] = decoded & 0xff;
    }
  }
  return { width: header.width, height: header.height, channels, data };
}
