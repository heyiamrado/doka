import { randomUUID } from 'node:crypto';

import sharp from 'sharp';

import { AppError } from '../errors.js';

export const avatarSize = 512;

export async function toAvatar(input: Buffer) {
  try {
    return await sharp(input, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(avatarSize, avatarSize, { fit: 'cover' })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new AppError(415, 'unsupported_image', 'This file is not a supported image');
  }
}

export const avatarKey = (userId: string) => `avatars/${userId}/${randomUUID()}.webp`;
