const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const Resume = require('../models/Resume');
const { analyzeResumeText } = require('../services/openaiService');
const logger = require('../config/logger');

// @desc    Upload resume & analyze it using AI
// @route   POST /api/resumes/upload
// @access  Private (Candidate only)
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a resume file' });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let parsedText = '';

    logger.info(`Processing resume upload: ${req.file.originalname} for Candidate ID: ${req.user.id}`);

    // Parse text based on file format
    if (ext === '.pdf') {
      try {
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdf(dataBuffer);
        parsedText = pdfData.text || '';
      } catch (pdfError) {
        logger.error(`Error parsing PDF: ${pdfError.message}. Using basic string fallback.`);
        parsedText = fs.readFileSync(filePath, 'utf-8').replace(/[^\x20-\x7E\n]/g, '');
      }
    } else {
      // DOCX, DOC, or TXT fallback: read as plain text
      try {
        parsedText = fs.readFileSync(filePath, 'utf-8');
      } catch (readError) {
        logger.error(`Error reading file text: ${readError.message}`);
        parsedText = `Simulated resume parsing content for file ${req.file.originalname}`;
      }
    }

    // Clean up parsed text if it's too long
    const cleanText = parsedText.trim().substring(0, 10000);

    // Call OpenAI (or mock fallback) to analyze the text
    const aiAnalysis = await analyzeResumeText(cleanText);

    // Check if Resume already exists for candidate; if yes, overwrite it
    let resume = await Resume.findOne({ candidateId: req.user.id });

    if (resume) {
      // Delete old file if it exists
      if (fs.existsSync(resume.filePath)) {
        try {
          fs.unlinkSync(resume.filePath);
        } catch (err) {
          logger.error(`Failed to delete old file: ${resume.filePath}`);
        }
      }

      resume.fileName = req.file.originalname;
      resume.filePath = filePath;
      resume.parsedText = cleanText;
      resume.aiAnalysis = aiAnalysis;
      await resume.save();
      logger.info(`Resume updated for Candidate ID: ${req.user.id}`);
    } else {
      resume = await Resume.create({
        candidateId: req.user.id,
        fileName: req.file.originalname,
        filePath: filePath,
        parsedText: cleanText,
        aiAnalysis: aiAnalysis
      });
      logger.info(`New resume created for Candidate ID: ${req.user.id}`);
    }

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate's resume and AI analysis
// @route   GET /api/resumes/my-resume
// @access  Private (Candidate only)
exports.getMyResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ candidateId: req.user.id });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'No resume found for this candidate. Please upload one.'
      });
    }

    res.status(200).json({
      success: true,
      resume
    });
  } catch (error) {
    next(error);
  }
};
