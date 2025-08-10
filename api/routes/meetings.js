const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const db = require('../config/database');
const openaiService = require('../services/openaiService');
const logger = require('../utils/logger');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a', 'audio/x-m4a',
    'video/mp4', 'video/quicktime', 'video/x-msvideo'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only audio and video files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  }
});

// Validation middleware
const createMeetingValidation = [
  body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Title is required and must be less than 255 characters'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
  body('participants').optional().isLength({ max: 500 }).withMessage('Participants must be less than 500 characters'),
];

// GET /api/meetings - Get all meetings
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const offset = (page - 1) * limit;

    let query = db('meetings')
      .select(
        'id', 'title', 'description', 'audio_file_name', 'audio_file_size',
        'audio_duration', 'status', 'created_at', 'updated_at', 'processed_at'
      )
      .orderBy('created_at', 'desc');

    // Apply filters
    if (status) {
      query = query.where('status', status);
    }

    if (search) {
      query = query.where(function() {
        this.where('title', 'ilike', `%${search}%`)
            .orWhere('description', 'ilike', `%${search}%`);
      });
    }

    // Get total count for pagination
    const totalQuery = query.clone();
    const [{ count }] = await totalQuery.count('* as count');
    const total = parseInt(count);

    // Apply pagination
    const meetings = await query.limit(limit).offset(offset);

    res.json({
      meetings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching meetings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/meetings/recent - Get recent meetings
router.get('/recent', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const meetings = await db('meetings')
      .select('id', 'title', 'status', 'created_at')
      .orderBy('created_at', 'desc')
      .limit(limit);

    res.json(meetings);
  } catch (error) {
    logger.error('Error fetching recent meetings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/meetings/:id - Get specific meeting
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const meeting = await db('meetings')
      .where('id', id)
      .first();

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    // Get related data
    const [transcript, summary, actionItems, participants] = await Promise.all([
      db('transcripts').where('meeting_id', id).first(),
      db('summaries').where('meeting_id', id).first(),
      db('action_items').where('meeting_id', id).orderBy('priority').orderBy('created_at'),
      db('participants').where('meeting_id', id).orderBy('name')
    ]);

    res.json({
      ...meeting,
      transcript,
      summary,
      actionItems,
      participants
    });
  } catch (error) {
    logger.error('Error fetching meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/meetings/upload - Upload and create new meeting
router.post('/upload', upload.single('audio'), createMeetingValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Clean up uploaded file if validation failed
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const { title, description, participants } = req.body;
    const meetingId = uuidv4();

    // Create meeting record
    await db('meetings').insert({
      id: meetingId,
      title,
      description,
      audio_file_path: req.file.path,
      audio_file_name: req.file.originalname,
      audio_file_size: req.file.size,
      status: 'uploaded'
    });

    // Add participants if provided
    if (participants) {
      const participantNames = participants.split(',').map(name => name.trim()).filter(Boolean);
      if (participantNames.length > 0) {
        const participantRecords = participantNames.map(name => ({
          id: uuidv4(),
          meeting_id: meetingId,
          name
        }));
        await db('participants').insert(participantRecords);
      }
    }

    // Start processing in background
    processMeeting(meetingId, req.file.path).catch(error => {
      logger.error(`Background processing failed for meeting ${meetingId}:`, error);
    });

    logger.info(`Meeting uploaded successfully: ${meetingId}`);

    res.status(201).json({
      meetingId,
      message: 'Meeting uploaded successfully. Processing started.',
      status: 'uploaded'
    });
  } catch (error) {
    logger.error('Error uploading meeting:', error);
    
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/meetings/:id/process - Manual trigger processing
router.post('/:id/process', async (req, res) => {
  try {
    const { id } = req.params;

    const meeting = await db('meetings').where('id', id).first();
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    if (meeting.status === 'processing') {
      return res.status(400).json({ error: 'Meeting is already being processed' });
    }

    if (meeting.status === 'completed') {
      return res.status(400).json({ error: 'Meeting has already been processed' });
    }

    // Start processing
    processMessage(id, meeting.audio_file_path).catch(error => {
      logger.error(`Manual processing failed for meeting ${id}:`, error);
    });

    res.json({ message: 'Processing started' });
  } catch (error) {
    logger.error('Error starting manual processing:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/meetings/:id/status - Get processing status
router.get('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;

    const meeting = await db('meetings')
      .select('id', 'status', 'created_at', 'processed_at')
      .where('id', id)
      .first();

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    const logs = await db('processing_logs')
      .where('meeting_id', id)
      .orderBy('created_at', 'desc')
      .limit(10);

    res.json({
      ...meeting,
      logs
    });
  } catch (error) {
    logger.error('Error fetching meeting status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Background processing function
async function processMessage(meetingId, audioFilePath) {
  const logProgress = async (step, status, message, error = null) => {
    await db('processing_logs').insert({
      id: uuidv4(),
      meeting_id: meetingId,
      step,
      status,
      message,
      error_details: error ? JSON.stringify(error) : null
    });
  };

  try {
    // Update meeting status to processing
    await db('meetings')
      .where('id', meetingId)
      .update({ status: 'processing' });

    await logProgress('processing', 'started', 'Starting meeting processing');

    // Step 1: Transcription
    await logProgress('transcription', 'started', 'Starting audio transcription');
    
    const transcriptionResult = await openaiService.transcribeAudio(audioFilePath);
    
    await db('transcripts').insert({
      id: uuidv4(),
      meeting_id: meetingId,
      raw_transcript: transcriptionResult.text,
      confidence_score: 0.95, // Whisper doesn't provide confidence, so we use a default
      language: transcriptionResult.language || 'en',
      processing_time: transcriptionResult.processingTime
    });

    await logProgress('transcription', 'completed', 'Audio transcription completed');

    // Step 2: Summary generation
    await logProgress('summarization', 'started', 'Generating meeting summary');
    
    const summaryResult = await openaiService.generateSummary(transcriptionResult.text);
    
    await db('summaries').insert({
      id: uuidv4(),
      meeting_id: meetingId,
      executive_summary: summaryResult.summary.executiveSummary,
      key_points: JSON.stringify(summaryResult.summary.keyPoints),
      decisions_made: JSON.stringify(summaryResult.summary.decisionsMade),
      model_used: summaryResult.model,
      processing_time: summaryResult.processingTime
    });

    await logProgress('summarization', 'completed', 'Meeting summary generated');

    // Step 3: Action items extraction
    await logProgress('action_items', 'started', 'Extracting action items');
    
    if (summaryResult.summary.actionItems && summaryResult.summary.actionItems.length > 0) {
      const actionItemRecords = summaryResult.summary.actionItems.map(item => ({
        id: uuidv4(),
        meeting_id: meetingId,
        title: item.title,
        description: item.description,
        assignee: item.assignee || null,
        priority: item.priority || 'medium',
        due_date: item.suggestedDueDate || null,
        status: 'pending'
      }));

      await db('action_items').insert(actionItemRecords);
    }

    await logProgress('action_items', 'completed', 'Action items extracted');

    // Update meeting status to completed
    await db('meetings')
      .where('id', meetingId)
      .update({ 
        status: 'completed',
        processed_at: new Date()
      });

    await logProgress('processing', 'completed', 'Meeting processing completed successfully');

    logger.info(`Meeting processing completed successfully: ${meetingId}`);

  } catch (error) {
    logger.error(`Error processing meeting ${meetingId}:`, error);
    
    await logProgress('processing', 'failed', 'Meeting processing failed', {
      message: error.message,
      stack: error.stack
    });

    // Update meeting status to failed
    await db('meetings')
      .where('id', meetingId)
      .update({ status: 'failed' });
  }
}

module.exports = router;