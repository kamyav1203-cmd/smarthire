const express = require('express');
const { uploadResume, getMyResume } = require('../controllers/resumeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/upload', protect, authorize('candidate'), upload.single('resume'), uploadResume);
router.get('/my-resume', protect, authorize('candidate'), getMyResume);

module.exports = router;
