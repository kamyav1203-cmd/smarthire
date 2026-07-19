const Job = require('../models/Job');
const logger = require('../config/logger');

// @desc    Get all jobs (with optional search/filters)
// @route   GET /api/jobs
// @access  Public
exports.getJobs = async (req, res, next) => {
  try {
    const { search, location, type } = req.query;
    const query = {};

    // Basic text search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Location filter
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Job type filter (Full-time, Part-time, Remote, etc.)
    if (type) {
      query.type = type;
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 }).populate('createdBy', 'name email');
    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
exports.getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new job post
// @route   POST /api/jobs
// @access  Private (Recruiter only)
exports.createJob = async (req, res, next) => {
  try {
    const { title, company, location, type, description, requirements, salary } = req.body;

    const job = await Job.create({
      title,
      company,
      location,
      type,
      description,
      requirements,
      salary,
      createdBy: req.user.id
    });

    logger.info(`Job created: "${job.title}" by Recruiter ID: ${req.user.id}`);

    res.status(201).json({
      success: true,
      job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job post
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter only)
exports.updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Make sure user is the job owner (creator)
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: `User ${req.user.id} is not authorized to update this job`
      });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    logger.info(`Job updated: "${job.title}" by Recruiter ID: ${req.user.id}`);

    res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job post
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter only)
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Make sure user is the job owner (creator)
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: `User ${req.user.id} is not authorized to delete this job`
      });
    }

    await job.deleteOne();
    logger.info(`Job deleted: "${job.title}" by Recruiter ID: ${req.user.id}`);

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
