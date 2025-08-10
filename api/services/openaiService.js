const OpenAI = require('openai');
const fs = require('fs');
const FormData = require('form-data');
const logger = require('../utils/logger');

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }

    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  /**
   * Transcribe audio file using OpenAI Whisper
   * @param {string} audioFilePath - Path to the audio file
   * @param {object} options - Transcription options
   * @returns {Promise<object>} Transcription result
   */
  async transcribeAudio(audioFilePath, options = {}) {
    try {
      const startTime = Date.now();
      
      logger.info(`Starting transcription for file: ${audioFilePath}`);

      const transcription = await this.openai.audio.transcriptions.create({
        file: fs.createReadStream(audioFilePath),
        model: options.model || 'whisper-1',
        language: options.language || 'en',
        prompt: options.prompt || 'This is a business meeting recording. Please transcribe accurately with proper punctuation.',
        response_format: options.response_format || 'verbose_json',
        temperature: options.temperature || 0,
      });

      const processingTime = Date.now() - startTime;
      
      logger.info(`Transcription completed in ${processingTime}ms`);

      return {
        text: transcription.text,
        language: transcription.language,
        duration: transcription.duration,
        segments: transcription.segments || [],
        processingTime
      };
    } catch (error) {
      logger.error('Error during transcription:', error);
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }

  /**
   * Generate meeting summary using GPT-4
   * @param {string} transcript - Meeting transcript
   * @param {object} options - Summarization options
   * @returns {Promise<object>} Summary result
   */
  async generateSummary(transcript, options = {}) {
    try {
      const startTime = Date.now();
      
      logger.info('Starting meeting summary generation');

      const systemPrompt = `You are an expert meeting minutes assistant. Analyze the following meeting transcript and provide a comprehensive summary with the following structure:

1. Executive Summary (2-3 sentences)
2. Key Discussion Points (bullet points)
3. Decisions Made (bullet points)
4. Action Items (detailed with assignee if mentioned, priority, and suggested due dates)

Format your response as valid JSON with the following structure:
{
  "executiveSummary": "...",
  "keyPoints": [...],
  "decisionsMade": [...],
  "actionItems": [
    {
      "title": "...",
      "description": "...",
      "assignee": "...",
      "priority": "high|medium|low",
      "suggestedDueDate": "YYYY-MM-DD"
    }
  ]
}

Be thorough but concise. Extract all meaningful action items, even if not explicitly stated as tasks.`;

      const completion = await this.openai.chat.completions.create({
        model: options.model || 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Please analyze this meeting transcript:\n\n${transcript}`
          }
        ],
        temperature: options.temperature || 0.3,
        max_tokens: options.max_tokens || 2000,
      });

      const processingTime = Date.now() - startTime;
      
      logger.info(`Summary generation completed in ${processingTime}ms`);

      // Parse the JSON response
      const content = completion.choices[0].message.content;
      let parsedSummary;
      
      try {
        parsedSummary = JSON.parse(content);
      } catch (parseError) {
        logger.error('Failed to parse GPT response as JSON:', parseError);
        throw new Error('Invalid response format from AI model');
      }

      return {
        summary: parsedSummary,
        model: options.model || 'gpt-4-turbo-preview',
        processingTime,
        usage: completion.usage
      };
    } catch (error) {
      logger.error('Error during summary generation:', error);
      throw new Error(`Summary generation failed: ${error.message}`);
    }
  }

  /**
   * Extract action items from transcript
   * @param {string} transcript - Meeting transcript
   * @param {object} options - Extraction options
   * @returns {Promise<object>} Action items result
   */
  async extractActionItems(transcript, options = {}) {
    try {
      const startTime = Date.now();
      
      logger.info('Starting action items extraction');

      const systemPrompt = `You are an expert at extracting action items from meeting transcripts. 

Analyze the transcript and identify ALL action items, including:
- Explicit tasks assigned to people
- Implied tasks or follow-ups mentioned
- Decisions that require implementation
- Commitments made by participants

For each action item, provide:
- Clear, actionable title
- Detailed description
- Assignee (if mentioned)
- Priority level (urgent/high/medium/low)
- Suggested due date based on context
- Any relevant tags or categories

Format response as JSON array:
[
  {
    "title": "...",
    "description": "...",
    "assignee": "...",
    "priority": "high|medium|low|urgent",
    "suggestedDueDate": "YYYY-MM-DD",
    "tags": ["tag1", "tag2"],
    "category": "development|marketing|operations|etc"
  }
]`;

      const completion = await this.openai.chat.completions.create({
        model: options.model || 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Extract action items from this transcript:\n\n${transcript}`
          }
        ],
        temperature: 0.2,
        max_tokens: 1500,
      });

      const processingTime = Date.now() - startTime;
      
      logger.info(`Action items extraction completed in ${processingTime}ms`);

      // Parse the JSON response
      const content = completion.choices[0].message.content;
      let actionItems;
      
      try {
        actionItems = JSON.parse(content);
      } catch (parseError) {
        logger.error('Failed to parse action items response as JSON:', parseError);
        throw new Error('Invalid response format from AI model');
      }

      return {
        actionItems: Array.isArray(actionItems) ? actionItems : [],
        model: options.model || 'gpt-4-turbo-preview',
        processingTime,
        usage: completion.usage
      };
    } catch (error) {
      logger.error('Error during action items extraction:', error);
      throw new Error(`Action items extraction failed: ${error.message}`);
    }
  }

  /**
   * Generate meeting title from transcript excerpt
   * @param {string} transcriptExcerpt - First few minutes of transcript
   * @returns {Promise<string>} Generated title
   */
  async generateMeetingTitle(transcriptExcerpt) {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Generate a concise, descriptive meeting title based on the transcript excerpt. Keep it under 60 characters.'
          },
          {
            role: 'user',
            content: `Generate a meeting title from this transcript excerpt:\n\n${transcriptExcerpt.substring(0, 1000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 50,
      });

      return completion.choices[0].message.content.trim().replace(/"/g, '');
    } catch (error) {
      logger.error('Error generating meeting title:', error);
      return 'Meeting Recording';
    }
  }

  /**
   * Check API key validity and get usage info
   * @returns {Promise<object>} API status
   */
  async checkApiStatus() {
    try {
      // Test with a minimal request
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 5
      });

      return {
        status: 'active',
        model: 'gpt-3.5-turbo',
        usage: completion.usage
      };
    } catch (error) {
      logger.error('OpenAI API status check failed:', error);
      return {
        status: 'error',
        error: error.message
      };
    }
  }
}

module.exports = new OpenAIService();