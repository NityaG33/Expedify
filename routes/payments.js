const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payments");
const {isLoggedIn} = require("../middleware");

router.post("/create-order", isLoggedIn, paymentController.createOrder);
router.post("/verify", isLoggedIn, paymentController.verifyPayment);
module.exports = router;