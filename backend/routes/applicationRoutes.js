const express = require('express');
const {
  applyForJob,
  getCandidateApplications,
  getJobApplicants,
  updateApplicationStatus
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorize('candidate'), applyForJob);
router.get('/candidate', protect, authorize('candidate'), getCandidateApplications);
router.get('/job/:jobId', protect, authorize('recruiter'), getJobApplicants);
router.patch('/:id/status', protect, authorize('recruiter'), updateApplicationStatus);

module.exports = router;
