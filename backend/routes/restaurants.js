const router = require('express').Router();
const { getAll, getOne, getMenu } = require('../controllers/restaurantController');

router.get('/', getAll);
router.get('/:id', getOne);
router.get('/:id/menu', getMenu);

module.exports = router;
