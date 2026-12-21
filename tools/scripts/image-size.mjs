// Reads the width and height of a PNG or a JPEG from its bytes, for a check that holds an image to a size.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_WIDTH = 16;
const PNG_HEIGHT = 20;
const JPEG_START = 0xffd8;
const MARKER = 0xff;
// The start-of-frame markers that carry a JPEG's size, every one from 0xc0 to 0xcf but 0xc4, 0xc8 and 0xcc.
const FRAME_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
// Markers that stand alone, with no length after them.
const BARE_MARKERS = new Set([0x01, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7]);

// { format, width, height } of the image, or undefined for bytes that are neither a PNG nor a JPEG.
export function imageSize(bytes) {
  if (bytes.length >= PNG_HEIGHT + 4 && bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    return { format: 'PNG', width: bytes.readUInt32BE(PNG_WIDTH), height: bytes.readUInt32BE(PNG_HEIGHT) };
  }
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== JPEG_START) {
    return undefined;
  }
  let at = 2;
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== MARKER) {
      return undefined;
    }
    const marker = bytes[at + 1];
    if (marker === MARKER) {
      at += 1;
      continue;
    }
    if (BARE_MARKERS.has(marker)) {
      at += 2;
      continue;
    }
    if (FRAME_MARKERS.has(marker)) {
      if (at + 9 > bytes.length) {
        return undefined;
      }
      return { format: 'JPG', height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
    }
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  return undefined;
}
