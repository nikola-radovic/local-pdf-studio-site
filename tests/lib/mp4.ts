/**
 * What the suite reads from an MP4 file: its tracks' handler types (`vide`
 * for pictures, `soun` for sound) and the movie's length, from the boxes
 * ISO/IEC 14496-12 defines (`ftyp`, `moov`, `mvhd`, `trak`, `mdia`, `hdlr`).
 * Nothing else of the file is read: a film the browser cannot play may still
 * pass here, and a file that is not built this way reads as null.
 */

export interface Mp4Info {
  /** One handler type per track, in the file's order. */
  handlers: string[];
  /** The movie header's duration over its time scale, or null without one. */
  seconds: number | null;
}

interface Box {
  type: string;
  /** Where the box's content starts and where the box ends, in the file. */
  start: number;
  end: number;
}

/** The boxes between `from` and `to`, or null when one claims more bytes than there are. */
function boxesIn(bytes: Buffer, from: number, to: number): Box[] | null {
  const boxes: Box[] = [];
  let at = from;
  while (at < to) {
    if (to - at < 8) return null;
    let size = bytes.readUInt32BE(at);
    const type = bytes.toString('latin1', at + 4, at + 8);
    let header = 8;
    if (size === 1) {
      if (to - at < 16) return null;
      size = Number(bytes.readBigUInt64BE(at + 8));
      header = 16;
    } else if (size === 0) {
      size = to - at;
    }
    if (size < header || at + size > to) return null;
    boxes.push({ type, start: at + header, end: at + size });
    at += size;
  }
  return boxes;
}

function child(bytes: Buffer, box: Box, type: string): Box[] | null {
  const boxes = boxesIn(bytes, box.start, box.end);
  return boxes === null ? null : boxes.filter((entry) => entry.type === type);
}

/** Reads an MP4 file's tracks and length, or null when it does not start with `ftyp` or has no readable `moov`. */
export function readMp4(bytes: Buffer): Mp4Info | null {
  const top = boxesIn(bytes, 0, bytes.length);
  if (top === null || top[0]?.type !== 'ftyp') return null;
  const moov = top.find((box) => box.type === 'moov');
  if (!moov) return null;

  let seconds: number | null = null;
  const mvhd = child(bytes, moov, 'mvhd');
  if (mvhd === null) return null;
  const header = mvhd[0];
  if (header) {
    const version = bytes.readUInt8(header.start);
    const scaleAt = header.start + (version === 1 ? 20 : 12);
    const durationAt = scaleAt + 4;
    if (durationAt + (version === 1 ? 8 : 4) > header.end) return null;
    const scale = bytes.readUInt32BE(scaleAt);
    const duration = version === 1 ? Number(bytes.readBigUInt64BE(durationAt)) : bytes.readUInt32BE(durationAt);
    seconds = scale > 0 ? duration / scale : null;
  }

  const handlers: string[] = [];
  const traks = child(bytes, moov, 'trak');
  if (traks === null) return null;
  for (const trak of traks) {
    const mdia = child(bytes, trak, 'mdia');
    if (mdia === null) return null;
    const hdlr = mdia[0] ? child(bytes, mdia[0], 'hdlr') : [];
    if (hdlr === null) return null;
    const box = hdlr[0];
    // A full box: version and flags (4 bytes), pre_defined (4), then the handler type (4).
    if (!box || box.start + 12 > box.end) handlers.push('');
    else handlers.push(bytes.toString('latin1', box.start + 8, box.start + 12));
  }
  return { handlers, seconds };
}

/** A minimal MP4 the fixtures write: `ftyp`, then `moov` with `mvhd` and one `trak` per handler type. */
export function mp4File(handlers: readonly string[], seconds: number): Buffer {
  const box = (type: string, ...content: Buffer[]): Buffer => {
    const body = Buffer.concat(content);
    const head = Buffer.alloc(8);
    head.writeUInt32BE(8 + body.length, 0);
    head.write(type, 4, 'latin1');
    return Buffer.concat([head, body]);
  };
  const ftyp = box('ftyp', Buffer.from('isom', 'latin1'), Buffer.alloc(4), Buffer.from('isomavc1', 'latin1'));
  const mvhd = Buffer.alloc(100);
  mvhd.writeUInt32BE(1000, 12); // time scale: a thousandth of a second
  mvhd.writeUInt32BE(Math.round(seconds * 1000), 16);
  const traks = handlers.map((handler) => {
    const hdlr = Buffer.alloc(25);
    hdlr.write(handler, 8, 'latin1');
    return box('trak', box('mdia', box('hdlr', hdlr)));
  });
  return Buffer.concat([ftyp, box('moov', box('mvhd', mvhd), ...traks), box('mdat')]);
}
