const API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

/**
 * Send a prompt to Groq API and get the response text
 */
async function callAI(prompt) {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    throw new Error('Please set your Groq API key in the .env file (VITE_GROQ_API_KEY)');
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

/**
 * Check if the API key is configured
 */
export function isAPIConfigured() {
  return API_KEY && API_KEY !== 'your_api_key_here';
}

/**
 * Analyze resume and return a comprehensive report
 */
export async function analyzeResume(resumeText) {
  const prompt = `You are an expert resume analyst. Analyze the following resume and provide a comprehensive evaluation.

Return your response in this EXACT JSON format (no markdown, no code fences, just raw JSON):
{
  "overallScore": 75,
  "sections": {
    "contactInfo": {"score": 90, "feedback": "Clear and complete contact info"},
    "experience": {"score": 70, "feedback": "Good experience but weak action verbs"},
    "education": {"score": 85, "feedback": "Well-structured education section"},
    "skills": {"score": 65, "feedback": "Skills could be more specific"},
    "formatting": {"score": 80, "feedback": "Clean layout but could be more concise"}
  },
  "strengths": [
    "Strong technical skills",
    "Good project descriptions"
  ],
  "improvements": [
    "Use stronger action verbs like 'spearheaded' instead of 'managed'",
    "Add quantifiable achievements"
  ],
  "keySkills": ["JavaScript", "Python", "Project Management"],
  "suggestedJobTitles": ["Software Engineer", "Full Stack Developer"],
  "grammarScore": 92,
  "atsScore": 78,
  "summary": "A brief 2-3 sentence overall summary of the resume quality."
}

RESUME TEXT:
${resumeText}`;

  const response = await callAI(prompt);
  try {
    const jsonStr = response.substring(response.indexOf('{'), response.lastIndexOf('}') + 1);
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Raw AI response:', response);
    throw new Error('Failed to parse AI analysis. Please try again.');
  }
}

/**
 * Generate personalized interview questions
 */
export async function generateInterviewQuestions(resumeText) {
  const prompt = `You are an expert interview coach. Based on the following resume, generate 12 personalized interview questions that a recruiter or hiring manager would likely ask this candidate.

Categorize each question as: behavioral, technical, or situational.
For each question, provide 2-3 talking points the candidate should cover in their answer, drawing from their actual resume content.

Return your response in this EXACT JSON format (no markdown, no code fences, just raw JSON):
{
  "questions": [
    {
      "id": 1,
      "category": "behavioral",
      "question": "Tell me about a time you led a cross-functional team...",
      "talkingPoints": [
        "Mention your role at [Company] where you...",
        "Highlight the measurable outcome...",
        "Discuss what you learned..."
      ]
    }
  ]
}

Make the questions specific to the candidate's experience, projects, skills, and companies mentioned in their resume.

RESUME TEXT:
${resumeText}`;

  const response = await callAI(prompt);
  try {
    const jsonStr = response.substring(response.indexOf('{'), response.lastIndexOf('}') + 1);
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Raw AI response:', response);
    throw new Error('Failed to parse interview questions. Please try again.');
  }
}

/**
 * Analyze skill gaps for a target role
 */
export async function analyzeSkillGaps(resumeText, targetRole) {
  const prompt = `You are a career advisor and skill gap analyst. Based on the following resume and the target role "${targetRole}", analyze the skill gaps.

Return your response in this EXACT JSON format (no markdown, no code fences, just raw JSON):
{
  "matchPercentage": 72,
  "currentSkills": [
    {"name": "JavaScript", "level": 90, "relevant": true},
    {"name": "Project Management", "level": 75, "relevant": true}
  ],
  "missingSkills": [
    {"name": "Kubernetes", "importance": "high", "suggestion": "Take the CKA certification course on Udemy"},
    {"name": "GraphQL", "importance": "medium", "suggestion": "Build a small project using Apollo GraphQL"}
  ],
  "recommendations": [
    "Focus on learning cloud-native technologies",
    "Get AWS Solutions Architect certification"
  ],
  "targetRoleSummary": "Brief description of what the target role typically requires"
}

Provide honest, actionable feedback based on real industry requirements for the target role.

RESUME TEXT:
${resumeText}`;

  const response = await callAI(prompt);
  try {
    const jsonStr = response.substring(response.indexOf('{'), response.lastIndexOf('}') + 1);
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Raw AI response:', response);
    throw new Error('Failed to parse skill gap analysis. Please try again.');
  }
}
