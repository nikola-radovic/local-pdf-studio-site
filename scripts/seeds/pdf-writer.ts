/**
 * A minimal PDF writer for the fictional seed documents in this folder: numbered
 * objects, streams, a cross-reference table and a trailer. No dependency, so Node
 * runs the generators directly by stripping types. Text is ASCII only: every
 * string goes through `pdfText`, which refuses anything else.
 */

const encoder = new TextEncoder();

export type PdfBody = string | Uint8Array;

const toBytes = (body: PdfBody): Uint8Array =>
  typeof body === 'string' ? encoder.encode(body) : body;

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** `n 0 R`, a reference to object `n`. */
export const ref = (num: number): string => `${num} 0 R`;

/** A PDF literal string: printable ASCII only, with `\`, `(` and `)` escaped. */
export function pdfText(text: string): string {
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (code < 32 || code > 126) throw new Error(`Not printable ASCII: ${JSON.stringify(text)}`);
  }
  return `(${text.replaceAll('\\', '\\\\').replaceAll('(', '\\(').replaceAll(')', '\\)')})`;
}

/** A stream object's body: its dictionary entries, `/Length`, and the data. */
export function stream(dictEntries: string, data: PdfBody): Uint8Array {
  const bytes = toBytes(data);
  return concat([
    encoder.encode(`<< ${dictEntries} /Length ${bytes.length} >>\nstream\n`),
    bytes,
    encoder.encode('\nendstream'),
  ]);
}

export class PdfWriter {
  private readonly bodies: (Uint8Array | undefined)[] = [];

  /** Reserves the next object number, for an object that refers to one made later. */
  reserve(): number {
    this.bodies.push(undefined);
    return this.bodies.length;
  }

  set(num: number, body: PdfBody): void {
    this.bodies[num - 1] = toBytes(body);
  }

  add(body: PdfBody): number {
    const num = this.reserve();
    this.set(num, body);
    return num;
  }

  /** The whole file: header, objects, cross-reference table and trailer. */
  toBytes(root: number, info: number, id: string): Uint8Array {
    // The second line's high bytes mark the file as binary, as the PDF reference advises.
    const parts: Uint8Array[] = [encoder.encode('%PDF-1.7\n'), new Uint8Array([37, 226, 227, 207, 211, 10])];
    let offset = parts[0].length + parts[1].length;
    const offsets: number[] = [];
    this.bodies.forEach((body, index) => {
      if (!body) throw new Error(`Object ${index + 1} was reserved and never set.`);
      const object = concat([encoder.encode(`${index + 1} 0 obj\n`), body, encoder.encode('\nendobj\n')]);
      offsets.push(offset);
      parts.push(object);
      offset += object.length;
    });
    const rows = offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('');
    const size = this.bodies.length + 1;
    parts.push(
      encoder.encode(
        `xref\n0 ${size}\n0000000000 65535 f \n${rows}` +
          `trailer\n<< /Size ${size} /Root ${ref(root)} /Info ${ref(info)} /ID [<${id}> <${id}>] >>\n` +
          `startxref\n${offset}\n%%EOF\n`,
      ),
    );
    return concat(parts);
  }
}

/** A 32-digit hex file identifier derived from a name, so a rerun writes the same bytes. */
export function fileId(name: string): string {
  let hex = '';
  for (let round = 0; hex.length < 32; round++) {
    let hash = 2166136261 ^ round;
    for (const char of name) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    hex += (hash >>> 0).toString(16).padStart(8, '0');
  }
  return hex.slice(0, 32).toUpperCase();
}
