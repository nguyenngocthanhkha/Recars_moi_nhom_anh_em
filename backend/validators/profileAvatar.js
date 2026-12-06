import { fail } from '../utils/http.js';

const maxBytes = 60 * 1024;
const maxDataUrlLength = 82 * 1024;

const signatures = {
  jpeg: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  png: (bytes) =>
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  webp: (bytes) =>
    bytes.length >= 12 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP',
};

export function validateAvatarDataUrl(value) {
  if (value === '') return '';
  if (typeof value !== 'string' || value.length > maxDataUrlLength)
    fail(400, 'Ảnh đại diện không hợp lệ hoặc quá lớn.');

  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) fail(400, 'Ảnh đại diện chỉ hỗ trợ JPG, PNG hoặc WebP.');

  const bytes = Buffer.from(match[2], 'base64');
  if (
    bytes.length === 0 ||
    bytes.length > maxBytes ||
    bytes.toString('base64') !== match[2] ||
    !signatures[match[1]](bytes)
  )
    fail(400, 'Dữ liệu ảnh đại diện không hợp lệ hoặc quá lớn.');

  return value;
}
