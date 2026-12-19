import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Width and height of an MP4's video track, read from its `tkhd` box at build
 * time, so frames on the page can match the recording exactly. Null if the
 * file is missing or unreadable.
 */
export function mp4Size(urlPath: string): { width: number; height: number } | null {
  let buf: Buffer;
  try {
    buf = readFileSync(join(process.cwd(), "public", urlPath.replace(/^\//, "")));
  } catch {
    return null;
  }
  const CONTAINERS = new Set(["moov", "trak", "mdia", "edts"]);
  const walk = (start: number, end: number): { width: number; height: number } | null => {
    let p = start;
    while (p + 8 <= end) {
      let size = buf.readUInt32BE(p);
      const type = buf.toString("latin1", p + 4, p + 8);
      let head = 8;
      if (size === 1) {
        size = Number(buf.readBigUInt64BE(p + 8));
        head = 16;
      } else if (size === 0) size = end - p;
      if (size < head) return null;
      if (CONTAINERS.has(type)) {
        const r = walk(p + head, p + size);
        if (r) return r;
      } else if (type === "tkhd") {
        const c = p + head;
        const off = buf[c] === 1 ? 88 : 76;
        const width = Math.round(buf.readUInt32BE(c + off) / 65536);
        const height = Math.round(buf.readUInt32BE(c + off + 4) / 65536);
        if (width > 0 && height > 0) return { width, height };
      }
      p += size;
    }
    return null;
  };
  try {
    return walk(0, buf.length);
  } catch {
    return null;
  }
}
