const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { researchCase } = require('../controllers/researchController');

const router = express.Router();

router.post('/', asyncHandler(researchCase));

module.exports = router;
