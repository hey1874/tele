import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Organize files by date
    const date = new Date().toISOString().split('T')[0];
    const dateDir = path.join(uploadDir, date);

    if (!fs.existsSync(dateDir)) {
      fs.mkdirSync(dateDir, { recursive: true });
    }

    cb(null, dateDir);
  },
  filename: (req, file, cb) => {
    // Fix encoding issue for non-ASCII filenames (e.g., Chinese characters)
    // Multer receives filenames in latin1 encoding, convert to utf8
    const originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');

    // Generate unique filename: timestamp-originalname
    const timestamp = Date.now();
    const ext = path.extname(originalname);
    const basename = path.basename(originalname, ext);
    const uniqueName = `${timestamp}-${basename}${ext}`;
    cb(null, uniqueName);
  }
});

// File filter - allow all file types
const fileFilter = (req, file, cb) => {
  // 允许所有文件类型，无限制
  cb(null, true);
};

// Create multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 // 50MB default
  }
});

export default upload;
