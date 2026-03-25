const express = require('express');
const router = express.Router();
const paypalController = require('../controllers/paypalController');

router.post('/create-order', paypalController.createPayPalOrder);
router.post('/capture-order/:orderID', paypalController.capturePayPalOrder);

module.exports = router;
