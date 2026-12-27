import multer from 'multer';

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

/** Single optional image, held in memory and then stored with the post. */
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5 },
}).single('image');
