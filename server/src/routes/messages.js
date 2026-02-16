import express from 'express';
import database from '../config/db.js';

const router = express.Router();

// Get message history with pagination
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const messages = await database.all(
      'SELECT * FROM messages ORDER BY createdAt DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    // Get total count
    const countResult = await database.get('SELECT COUNT(*) as total FROM messages');
    const total = countResult.total;

    res.json({
      messages: messages.reverse(), // Oldest first
      total,
      limit,
      offset,
      hasMore: offset + limit < total
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get messages by type
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const limit = parseInt(req.query.limit) || 100;

    if (!['text', 'file', 'code'].includes(type)) {
      return res.status(400).json({ error: 'Invalid message type' });
    }

    const messages = await database.all(
      'SELECT * FROM messages WHERE type = ? ORDER BY createdAt DESC LIMIT ?',
      [type, limit]
    );

    res.json({ messages: messages.reverse() });
  } catch (error) {
    console.error('Error fetching messages by type:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get message by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const message = await database.get(
      'SELECT * FROM messages WHERE id = ?',
      [id]
    );

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json({ message });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({ error: 'Failed to fetch message' });
  }
});

export default router;
