const router = require('express').Router();
const { placeOrder, getOrders, getOne } = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', placeOrder);
router.get('/', getOrders);
router.get('/:id', getOne);

module.exports = router;
