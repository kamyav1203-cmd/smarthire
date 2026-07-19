const { OpenAI } = require('openai');
const logger = require('../config/logger');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key'
});

/**
 * Analyzes resume text against general standards or a specific job role.
 * Returns parsed resume feedback: score, summary, strengths, improvements, and suggested questions.
 */
const analyzeResumeText = async (resumeText) => {
  // If OpenAI key is missing or is dummy, run local mock analysis
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy_key') {
    logger.info('OpenAI API Key not found. Falling back to local Mock AI Analysis.');
    return generateMockAnalysis(resumeText);
  }

  try {
    const prompt = `
      You are an expert AI Recruiting Assistant and ATS (Applicant Tracking System) optimizer.
      Analyze the following resume text and provide a structured JSON response.

      The JSON response MUST follow this exact structure:
      {
        "score": <number between 0 and 100 representing suitability and resume quality>,
        "summary": "<a professional 3-sentence summary of the candidate's experience and main profile>",
        "strengths": ["strength 1", "strength 2", "strength 3"],
        "improvements": ["improvement 1", "improvement 2", "improvement 3"],
        "suggestedQuestions": ["interview question 1", "interview question 2", "interview question 3", "interview question 4", "interview question 5"]
      }

      Return ONLY the raw JSON object. Do not wrap it in markdown code blocks like \`\`\`json.

      Resume Text:
      "${resumeText.replace(/"/g, '\\"')}"
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content);
  } catch (error) {
    logger.error(`OpenAI service call failed: ${error.message}. Falling back to Mock analysis.`);
    return generateMockAnalysis(resumeText);
  }
};

/**
 * Fallback local mockup analyser that parses common technology keywords in the resume 
 * to generate dynamic, professional analysis feedback.
 */
const generateMockAnalysis = (text = '') => {
  const lowercaseText = text.toLowerCase();
  
  // Keyword scoring map
  const techKeywords = {
    react: 8,
    node: 8,
    express: 6,
    mongodb: 6,
    javascript: 7,
    typescript: 8,
    python: 7,
    docker: 8,
    aws: 8,
    kubernetes: 9,
    sql: 5,
    git: 4,
    css: 3,
    tailwind: 4,
    html: 3
  };

  let score = 55; // Base score
  const detectedTechs = [];

  for (const [key, val] of Object.entries(techKeywords)) {
    if (lowercaseText.includes(key)) {
      score += val;
      // Capitalize first letter
      detectedTechs.push(key.charAt(0).toUpperCase() + key.slice(1));
    }
  }

  // Cap score at 98 (always leave room for improvement)
  score = Math.min(score, 98);

  // If resume is very short, lower the score
  if (text.length < 150) {
    score = Math.max(score - 30, 20);
  }

  // Extract candidate profile details for tailored summary
  let roleTitle = 'Software Engineer';
  if (lowercaseText.includes('frontend') || lowercaseText.includes('react')) {
    roleTitle = 'Frontend Engineer';
  } else if (lowercaseText.includes('backend') || lowercaseText.includes('node') || lowercaseText.includes('python')) {
    roleTitle = 'Backend Engineer';
  } else if (lowercaseText.includes('full stack') || lowercaseText.includes('fullstack')) {
    roleTitle = 'Full Stack Engineer';
  }

  const summary = `Candidate presents a profile suitable for a ${roleTitle} role. ${
    detectedTechs.length > 0 
      ? `They demonstrate solid technical proficiency in key technologies including ${detectedTechs.slice(0, 4).join(', ')}.` 
      : 'Their profile details foundational skills in software engineering.'
  } The resume indicates readiness for developmental and associate level projects, with room for additional technical and design standardizations.`;

  // Generate dynamic strengths
  const strengths = [];
  if (detectedTechs.length >= 3) {
    strengths.push(`Diverse technology stack including ${detectedTechs.slice(0, 3).join(', ')}`);
  } else {
    strengths.push('Covers essential web development technologies');
  }
  
  if (lowercaseText.includes('lead') || lowercaseText.includes('manage') || lowercaseText.includes('senior')) {
    strengths.push('Demonstrates leadership or project management capabilities');
  } else {
    strengths.push('Strong focus on core engineering principles and individual contributions');
  }
  
  if (text.length > 800) {
    strengths.push('Comprehensive detail of projects and work experience');
  } else {
    strengths.push('Concise, direct, and easy-to-read resume layout');
  }

  // Generate dynamic improvements
  const improvements = [];
  if (detectedTechs.length < 5) {
    improvements.push('Expand technical skillset with modern tools like Docker, AWS, or TypeScript');
  } else {
    improvements.push('Include metrics and quantifiable impacts for projects (e.g., improved load speed by 20%)');
  }

  if (!lowercaseText.includes('testing') && !lowercaseText.includes('jest') && !lowercaseText.includes('cypress')) {
    improvements.push('Mention experience with automated unit and integration testing tools');
  }
  
  if (text.length < 500) {
    improvements.push('Add more details about professional projects, team collaborations, and responsibilities');
  } else {
    improvements.push('Structure career achievements with action verbs (e.g., Engineered, Spearheaded, Optimized)');
  }

  // Generate custom interview questions
  const suggestedQuestions = [
    `Can you describe a challenging project you built using ${detectedTechs[0] || 'JavaScript'} and how you overcame technical hurdles?`,
    'How do you manage state and handle performance bottlenecks in your applications?',
    `Your resume lists ${detectedTechs[1] || 'Node.js'}. Can you explain how this fits into your standard stack and database integration?`,
    'Tell me about a time you had to learn a new tool or technology quickly. What was your approach?',
    'What strategies do you use to ensure your code is clean, testable, and maintainable?'
  ];

  return {
    score,
    summary,
    strengths,
    improvements,
    suggestedQuestions
  };
};

module.exports = { analyzeResumeText };
