const router = require('express').Router();
const { getAll, getOne, create, update } = require('../controllers/menuController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', authMiddleware, adminMiddleware, create);
router.put('/:id', authMiddleware, adminMiddleware, update);

module.exports = router;
