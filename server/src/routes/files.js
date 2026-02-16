import express from 'express';
import upload from '../middleware/upload.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');

// Upload file
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Fix encoding for filename (same as in upload middleware)
    const originalname = Buffer.from(req.file.originalname, 'latin1').toString('utf8');

    const fileInfo = {
      fileName: originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      storedName: req.file.filename,
      relativePath: path.relative(uploadDir, req.file.path)
    };

    res.json({
      success: true,
      file: fileInfo
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Download/serve file
router.get('/:date/:filename', (req, res) => {
  try {
    const { date, filename } = req.params;
    const filePath = path.join(uploadDir, date, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Security check: ensure the resolved path is within uploadDir
    const resolvedPath = path.resolve(filePath);
    const resolvedUploadDir = path.resolve(uploadDir);
    if (!resolvedPath.startsWith(resolvedUploadDir)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Send file
    res.sendFile(filePath);
  } catch (error) {
    console.error('Error serving file:', error);
    res.status(500).json({ error: 'Failed to serve file' });
  }
});

// List files (optional)
router.get('/', async (req, res) => {
  try {
    const files = [];

    // Read upload directory
    if (fs.existsSync(uploadDir)) {
      const dates = fs.readdirSync(uploadDir);

      for (const date of dates) {
        const datePath = path.join(uploadDir, date);
        if (fs.statSync(datePath).isDirectory()) {
          const dateFiles = fs.readdirSync(datePath);

          for (const filename of dateFiles) {
            const filePath = path.join(datePath, filename);
            const stats = fs.statSync(filePath);

            files.push({
              filename,
              date,
              size: stats.size,
              createdAt: stats.birthtime.getTime(),
              url: `/api/files/${date}/${filename}`
            });
          }
        }
      }
    }

    // Sort by creation time (newest first)
    files.sort((a, b) => b.createdAt - a.createdAt);

    res.json({ files });
  } catch (error) {
    console.error('Error listing files:', error);
    res.status(500).json({ error: 'Failed to list files' });
  }
});

export default router;
