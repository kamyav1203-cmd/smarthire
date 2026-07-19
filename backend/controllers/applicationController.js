const Application = require('../models/Application');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const logger = require('../config/logger');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Candidate only)
exports.applyForJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Please provide a Job ID' });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check if candidate has uploaded a resume
    const resume = await Resume.findOne({ candidateId: req.user.id });
    if (!resume) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your resume in the Dashboard before applying for jobs'
      });
    }

    // Check for duplicate application
    const alreadyApplied = await Application.findOne({
      jobId,
      candidateId: req.user.id
    });

    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    // Create application
    const application = await Application.create({
      jobId,
      candidateId: req.user.id,
      resumeId: resume._id
    });

    logger.info(`Candidate ID ${req.user.id} applied for Job ID ${jobId}`);

    res.status(201).json({
      success: true,
      message: 'Applied for job successfully',
      application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate's job applications
// @route   GET /api/applications/candidate
// @access  Private (Candidate only)
exports.getCandidateApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user.id })
      .populate({
        path: 'jobId',
        select: 'title company location type salary'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applicants for a specific job
// @route   GET /api/applications/job/:jobId
// @access  Private (Recruiter only)
exports.getJobApplicants = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Verify job belongs to this recruiter
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applicants for this job'
      });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('candidateId', 'name email profile')
      .populate('resumeId', 'fileName filePath aiAnalysis')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (Shortlist or Reject)
// @route   PATCH /api/applications/:id/status
// @access  Private (Recruiter only)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['Shortlisted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Choose Shortlisted or Rejected.'
      });
    }

    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Check if recruiter owns the job associated with application
    if (application.jobId.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update status on this application'
      });
    }

    application.status = status;
    await application.save();

    logger.info(
      `Application ID ${application._id} status updated to ${status} by Recruiter ID ${req.user.id}`
    );

    res.status(200).json({
      success: true,
      message: `Candidate application successfully ${status.toLowerCase()}`,
      application
    });
  } catch (error) {
    next(error);
  }
};
