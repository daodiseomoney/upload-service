const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const rewardCalculator = require('../services/reward-calculator');
const fileProcessor = require('../services/file-processor');

const router = express.Router();

// File Type Configuration (from FileUploadSection.tsx analysis)
const FILE_CONFIGURATIONS = {
  'IFC': { 
    reward: 1000, 
    icon: 'ri-building-line', 
    category: 'BIM', 
    description: 'BIM Model Files',
    extensions: ['.ifc'],
    maxSize: 100 * 1024 * 1024 // 100MB
  },
  'RVT': { 
    reward: 800, 
    icon: 'ri-building-2-line', 
    category: 'BIM', 
    description: 'Revit Files',
    extensions: ['.rvt'],
    maxSize: 50 * 1024 * 1024
  },
  'DWG': { 
    reward: 500, 
    icon: 'ri-pencil-ruler-line', 
    category: 'CAD', 
    description: 'AutoCAD Files',
    extensions: ['.dwg'],
    maxSize: 25 * 1024 * 1024
  },
  'JSON': { 
    reward: 900, 
    icon: 'ri-code-line', 
    category: 'Data', 
    description: 'Structured Data',
    extensions: ['.json'],
    maxSize: 10 * 1024 * 1024
  },
  'PDF': { 
    reward: 150, 
    icon: 'ri-file-pdf-line', 
    category: 'Documents', 
    description: 'Documents',
    extensions: ['.pdf'],
    maxSize: 20 * 1024 * 1024
  },
  'XLS': { 
    reward: 300, 
    icon: 'ri-file-excel-line', 
    category: 'Spreadsheet', 
    description: 'Spreadsheets',
    extensions: ['.xls', '.xlsx'],
    maxSize: 15 * 1024 * 1024
  },
  'DOC': { 
    reward: 120, 
    icon: 'ri-file-word-line', 
    category: 'Documents', 
    description: 'Word Documents',
    extensions: ['.doc', '.docx'],
    maxSize: 10 * 1024 * 1024
  },
  'Images': { 
    reward: 100, 
    icon: 'ri-image-line', 
    category: 'Media', 
    description: 'Images & Photos',
    extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    maxSize: 10 * 1024 * 1024
  }
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = 'uploads/';
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { 
    fileSize: 100 * 1024 * 1024, // 100MB global limit
    files: 10 // Max 10 files per upload
  },
  fileFilter: (req, file, cb) => {
    const fileExt = path.extname(file.originalname).toLowerCase();
    const supportedExts = Object.values(FILE_CONFIGURATIONS)
      .flatMap(config => config.extensions);
    
    if (supportedExts.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${fileExt}`), false);
    }
  }
});

// GET /api/files/types - Get supported file types and rewards
router.get('/types', (req, res) => {
  try {
    const fileTypes = Object.entries(FILE_CONFIGURATIONS).map(([type, config]) => ({
      type,
      ...config,
      formattedReward: `${config.reward}+ ODIS`,
      maxSizeMB: Math.round(config.maxSize / (1024 * 1024))
    }));
    
    res.json({
      success: true,
      data: fileTypes,
      meta: {
        totalTypes: fileTypes.length,
        categories: [...new Set(fileTypes.map(f => f.category))]
      }
    });
  } catch (error) {
    console.error('Get file types error:', error);
    res.status(500).json({ error: 'Failed to fetch file types' });
  }
});

// POST /api/files/upload - Multi-format file upload
router.post('/upload', upload.array('files', 10), async (req, res) => {
  try {
    const { userId, projectId, phaseId, opportunityId } = req.body;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }
    
    const uploadResults = [];
    
    for (const file of req.files) {
      try {
        // Determine file type and configuration
        const fileType = fileProcessor.determineFileType(file.originalname);
        const config = FILE_CONFIGURATIONS[fileType];
        
        if (!config) {
          throw new Error(`Unsupported file type: ${fileType}`);
        }
        
        // Generate thumbnail for images
        let thumbnailPath = null;
        if (fileType === 'Images') {
          thumbnailPath = await generateThumbnail(file.path, file.filename);
        }
        
        // Calculate ODIS rewards
        const rewardInfo = rewardCalculator.calculateFileReward({
          fileType,
          fileSize: file.size,
          fileName: file.originalname,
          phaseId,
          opportunityId
        });
        
        const fileRecord = {
          id: uuidv4(),
          name: file.originalname,
          type: fileType,
          size: file.size,
          path: file.path,
          thumbnailPath,
          reward: rewardInfo.totalReward,
          rewardBreakdown: rewardInfo.breakdown,
          status: 'uploaded',
          uploadedAt: new Date().toISOString(),
          userId,
          projectId,
          phaseId,
          opportunityId
        };
        
        // In production: save to database
        console.log(`File uploaded: ${file.originalname}, reward: ${rewardInfo.totalReward} ODIS`);
        
        uploadResults.push(fileRecord);
        
      } catch (fileError) {
        console.error(`Error processing file ${file.originalname}:`, fileError);
        uploadResults.push({
          name: file.originalname,
          error: fileError.message,
          status: 'failed'
        });
      }
    }
    
    const successCount = uploadResults.filter(r => r.status === 'uploaded').length;
    const totalRewards = uploadResults
      .filter(r => r.reward)
      .reduce((sum, r) => sum + r.reward, 0);
    
    res.json({
      success: true,
      message: `${successCount}/${req.files.length} files uploaded successfully`,
      data: uploadResults,
      summary: {
        totalFiles: req.files.length,
        successfulUploads: successCount,
        totalRewards,
        formattedRewards: `${totalRewards} ODIS earned`
      }
    });
    
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ error: 'File upload failed' });
  }
});

// GET /api/files/:id/status - Get file processing status
router.get('/:id/status', (req, res) => {
  try {
    const fileId = req.params.id;
    
    // Mock processing status (in production: query database)
    const statuses = ['uploaded', 'processing', 'processed', 'failed'];
    const mockStatus = {
      id: fileId,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      progress: Math.floor(Math.random() * 100),
      message: 'File processing in progress...',
      startedAt: new Date(Date.now() - Math.random() * 60000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: mockStatus
    });
  } catch (error) {
    console.error('Get file status error:', error);
    res.status(500).json({ error: 'Failed to fetch file status' });
  }
});

// GET /api/files/user/:userId - Get user's uploaded files
router.get('/user/:userId', (req, res) => {
  try {
    const userId = req.params.userId;
    const { projectId, phaseId, limit = 20, offset = 0 } = req.query;
    
    // Mock file listing (in production: query database with filters)
    const mockFiles = [
      {
        id: 'file-001',
        name: 'Building_Model_V2.ifc',
        type: 'IFC',
        size: 15728640,
        reward: 1200,
        status: 'processed',
        uploadedAt: '2025-08-27T10:30:00Z',
        thumbnailPath: '/uploads/thumbs/building-thumb.jpg',
        phaseId: 'construction'
      },
      {
        id: 'file-002',
        name: 'Floor_Plans.dwg',
        type: 'DWG',
        size: 5242880,
        reward: 650,
        status: 'processing',
        uploadedAt: '2025-08-27T11:15:00Z',
        phaseId: 'construction'
      },
      {
        id: 'file-003',
        name: 'Market_Analysis.xlsx',
        type: 'XLS',
        size: 2097152,
        reward: 380,
        status: 'processed',
        uploadedAt: '2025-08-27T09:45:00Z',
        phaseId: 'feasibility'
      }
    ];
    
    // Apply filters
    let filteredFiles = mockFiles.filter(f => f.id.includes(userId.slice(-3)));
    if (projectId) filteredFiles = filteredFiles.filter(f => f.projectId === projectId);
    if (phaseId) filteredFiles = filteredFiles.filter(f => f.phaseId === phaseId);
    
    const paginatedFiles = filteredFiles.slice(offset, offset + parseInt(limit));
    
    res.json({
      success: true,
      data: paginatedFiles,
      meta: {
        total: filteredFiles.length,
        limit: parseInt(limit),
        offset: parseInt(offset),
        totalRewards: filteredFiles.reduce((sum, f) => sum + f.reward, 0)
      }
    });
  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({ error: 'Failed to fetch user files' });
  }
});

// DELETE /api/files/:id - Delete uploaded file
router.delete('/:id', async (req, res) => {
  try {
    const fileId = req.params.id;
    const { userId } = req.body;
    
    // In production: verify ownership and delete from database
    // Also delete physical file and thumbnail
    console.log(`User ${userId} requested deletion of file ${fileId}`);
    
    res.json({
      success: true,
      message: 'File deleted successfully',
      data: { deletedFileId: fileId }
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

// Helper function to generate thumbnails for images
async function generateThumbnail(filePath, filename) {
  try {
    const thumbnailDir = 'uploads/thumbs/';
    await fs.mkdir(thumbnailDir, { recursive: true });
    
    const thumbnailPath = path.join(thumbnailDir, `thumb-${filename}.webp`);
    
    await sharp(filePath)
      .resize(300, 200, { fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(thumbnailPath);
      
    return thumbnailPath;
  } catch (error) {
    console.error('Thumbnail generation error:', error);
    return null;
  }
}

module.exports = router;