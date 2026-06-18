const router = require('express').Router();
const { upload, uploadImage } = require('../controllers/uploadController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.post('/image', authMiddleware, adminMiddleware, upload.single('image'), uploadImage);

module.exports = router;
