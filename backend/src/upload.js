const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const config = require('./config');
const { HttpError } = require('./middleware');

// FYP-10: lawyer credential upload — PDF or JPG, at most 5 MB.
const ALLOWED = { 'application/pdf': '.pdf', 'image/jpeg': '.jpg' };

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const dir = path.join(config.uploadDir, 'credentials');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(req, file, cb) {
    cb(null, `${req.user.id}-${crypto.randomBytes(6).toString('hex')}${ALLOWED[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter(req, file, cb) {
    if (!ALLOWED[file.mimetype]) return cb(new HttpError(400, 'Upload your credentials as a PDF or JPG file'));
    return cb(null, true);
  },
}).single('credential');

// Turns multer errors into clear 400 messages.
function credentialUpload(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return next(new HttpError(400, 'The credential file must be 5 MB or smaller'));
    }
    if (err instanceof HttpError) return next(err);
    return next(new HttpError(400, 'The upload could not be read. Please try again.'));
  });
}

module.exports = { credentialUpload };
