import type { RequestHandler } from 'express';
import multer from 'multer';

import { AppError } from '../errors.js';

export const maxImageBytes = 8 * 1024 * 1024;

const images = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxImageBytes, files: 1, fields: 0 },
  fileFilter: (_req, file, accept) => accept(null, file.mimetype.startsWith('image/')),
});

export const image =
  (field: string): RequestHandler =>
  (req, res, next) => {
    images.single(field)(req, res, (error: unknown) => {
      if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError(413, 'too_large', 'Photo must be 8 MB or smaller'));
      }
      if (error instanceof multer.MulterError) {
        return next(new AppError(400, 'bad_upload', `Send one image in the "${field}" field`));
      }
      if (error) return next(error);
      if (!req.file)
        return next(new AppError(415, 'unsupported_image', 'Send a JPEG, PNG, WebP or HEIC image'));
      next();
    });
  };
