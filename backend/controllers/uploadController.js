const multer = require('multer');
const { uploadToBlob } = require('../config/blob');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

async function uploadImage(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  try {
    const url = await uploadToBlob(req.file.buffer, req.file.originalname, req.file.mimetype);
    res.json({ url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Upload failed' });
  }
}

module.exports = { upload, uploadImage };
