import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SIZES = [16, 32, 48, 96, 128];
const OUT_DIR = join(import.meta.dir, "..", "public", "icon");
const SAMPLES = 4;

const BACKGROUND = [0x17, 0x17, 0x17];

type Segment = [number, number, number, number];
const SEGMENTS: Segment[] = [
	[9, 10.5, 14.5, 16],
	[14.5, 16, 9, 21.5],
	[16, 10.5, 21.5, 16],
	[21.5, 16, 16, 21.5],
	[24, 10.5, 24, 21.5],
];
const STROKE = 2.8 / 2;
const RADIUS = 8;

function insideRoundedRect(x: number, y: number): boolean {
	const cx = Math.min(Math.max(x, RADIUS), 32 - RADIUS);
	const cy = Math.min(Math.max(y, RADIUS), 32 - RADIUS);
	return (x - cx) ** 2 + (y - cy) ** 2 <= RADIUS ** 2 && x >= 0 && x <= 32 && y >= 0 && y <= 32;
}

function distanceToSegment(px: number, py: number, [ax, ay, bx, by]: Segment): number {
	const dx = bx - ax;
	const dy = by - ay;
	const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
	return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function render(size: number): Buffer {
	const strokeScale = size <= 16 ? 1.25 : 1;
	const rows: Buffer[] = [];
	for (let y = 0; y < size; y++) {
		const row = Buffer.alloc(1 + size * 4);
		for (let x = 0; x < size; x++) {
			let r = 0;
			let g = 0;
			let b = 0;
			let a = 0;
			for (let sy = 0; sy < SAMPLES; sy++) {
				for (let sx = 0; sx < SAMPLES; sx++) {
					const u = ((x + (sx + 0.5) / SAMPLES) / size) * 32;
					const v = ((y + (sy + 0.5) / SAMPLES) / size) * 32;
					if (!insideRoundedRect(u, v)) continue;
					const onStroke = SEGMENTS.some((segment) => distanceToSegment(u, v, segment) <= STROKE * strokeScale);
					const color = onStroke ? [255, 255, 255] : BACKGROUND;
					r += color[0];
					g += color[1];
					b += color[2];
					a += 1;
				}
			}
			const offset = 1 + x * 4;
			if (a > 0) {
				row[offset] = Math.round(r / a);
				row[offset + 1] = Math.round(g / a);
				row[offset + 2] = Math.round(b / a);
			}
			row[offset + 3] = Math.round((a / (SAMPLES * SAMPLES)) * 255);
		}
		rows.push(row);
	}
	return encodePng(size, Buffer.concat(rows));
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
	let c = n;
	for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
	return c >>> 0;
});

function crc32(buffer: Buffer): number {
	let crc = 0xffffffff;
	for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
	return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
	const length = Buffer.alloc(4);
	length.writeUInt32BE(data.length);
	const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
	const crc = Buffer.alloc(4);
	crc.writeUInt32BE(crc32(body));
	return Buffer.concat([length, body, crc]);
}

function encodePng(size: number, raw: Buffer): Buffer {
	const header = Buffer.alloc(13);
	header.writeUInt32BE(size, 0);
	header.writeUInt32BE(size, 4);
	header[8] = 8;
	header[9] = 6;
	return Buffer.concat([
		Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
		chunk("IHDR", header),
		chunk("IDAT", deflateSync(raw)),
		chunk("IEND", Buffer.alloc(0)),
	]);
}

mkdirSync(OUT_DIR, { recursive: true });
for (const size of SIZES) {
	writeFileSync(join(OUT_DIR, `${size}.png`), render(size));
	console.log(`icon/${size}.png`);
}
