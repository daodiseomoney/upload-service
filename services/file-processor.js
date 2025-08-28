/**
 * File Processor Service
 * Handles file type detection, validation, and processing coordination
 */

const path = require('path');
const fs = require('fs').promises;

class FileProcessor {
  constructor() {
    // File type mappings based on extensions
    this.fileTypeMap = {
      // BIM Files
      '.ifc': 'IFC',
      '.rvt': 'RVT',
      '.rfa': 'RVT',
      
      // CAD Files  
      '.dwg': 'DWG',
      '.dxf': 'DWG',
      '.dwf': 'DWG',
      
      // Data Files
      '.json': 'JSON',
      '.xml': 'JSON',
      '.csv': 'JSON',
      
      // Documents
      '.pdf': 'PDF',
      '.doc': 'DOC',
      '.docx': 'DOC',
      '.txt': 'DOC',
      '.rtf': 'DOC',
      
      // Spreadsheets
      '.xls': 'XLS',
      '.xlsx': 'XLS',
      '.ods': 'XLS',
      
      // Images
      '.jpg': 'Images',
      '.jpeg': 'Images',
      '.png': 'Images',
      '.gif': 'Images',
      '.webp': 'Images',
      '.svg': 'Images',
      '.bmp': 'Images',
      '.tiff': 'Images',
      
      // Presentations
      '.ppt': 'DOC',
      '.pptx': 'DOC',
      '.odp': 'DOC'
    };
    
    // MIME type validation for security
    this.mimeTypeMap = {
      'IFC': ['text/plain', 'application/octet-stream'],
      'RVT': ['application/octet-stream'],
      'DWG': ['application/octet-stream', 'image/vnd.dwg'],
      'JSON': ['application/json', 'text/plain'],
      'PDF': ['application/pdf'],
      'DOC': ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
      'XLS': ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
      'Images': ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff']
    };
  }
  
  /**
   * Determine file type from filename
   */
  determineFileType(filename) {
    const ext = path.extname(filename.toLowerCase());
    return this.fileTypeMap[ext] || 'Unknown';
  }
  
  /**
   * Validate file type and MIME type
   */
  validateFile(file) {
    try {
      const fileType = this.determineFileType(file.originalname);
      
      if (fileType === 'Unknown') {
        return {
          valid: false,
          error: `Unsupported file type: ${path.extname(file.originalname)}`,
          fileType: null
        };
      }
      
      // Check MIME type
      const allowedMimes = this.mimeTypeMap[fileType] || [];
      if (allowedMimes.length > 0 && !allowedMimes.includes(file.mimetype)) {
        return {
          valid: false,
          error: `Invalid MIME type for ${fileType}: ${file.mimetype}`,
          fileType
        };
      }
      
      return {
        valid: true,
        fileType,
        category: this.getFileCategory(fileType),
        extension: path.extname(file.originalname)
      };
      
    } catch (error) {
      return {
        valid: false,
        error: `File validation error: ${error.message}`,
        fileType: null
      };
    }
  }
  
  /**
   * Get file category for organization
   */
  getFileCategory(fileType) {
    const categories = {
      'IFC': 'BIM',
      'RVT': 'BIM', 
      'DWG': 'CAD',
      'JSON': 'Data',
      'PDF': 'Documents',
      'DOC': 'Documents',
      'XLS': 'Spreadsheets',
      'Images': 'Media'
    };
    
    return categories[fileType] || 'Other';
  }
  
  /**
   * Extract basic file metadata
   */
  async extractMetadata(filePath, fileType) {
    try {
      const stats = await fs.stat(filePath);
      const basicMetadata = {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        type: fileType,
        category: this.getFileCategory(fileType)
      };
      
      // Add type-specific metadata extraction
      switch (fileType) {
        case 'IFC':
          return { ...basicMetadata, ...(await this.extractIFCMetadata(filePath)) };
        
        case 'JSON':
          return { ...basicMetadata, ...(await this.extractJSONMetadata(filePath)) };
        
        case 'Images':
          return { ...basicMetadata, ...(await this.extractImageMetadata(filePath)) };
        
        default:
          return basicMetadata;
      }
      
    } catch (error) {
      console.error('Metadata extraction error:', error);
      return { error: error.message };
    }
  }
  
  /**
   * Extract IFC file metadata (basic implementation)
   */
  async extractIFCMetadata(filePath) {
    try {
      // Read first few KB to extract IFC header information
      const buffer = Buffer.alloc(2048);
      const file = await fs.open(filePath, 'r');
      await file.read(buffer, 0, 2048, 0);
      await file.close();
      
      const header = buffer.toString('utf8');
      const metadata = {};
      
      // Extract IFC version
      const versionMatch = header.match(/FILE_SCHEMA\s*\(\s*\('([^']+)'\)/);
      if (versionMatch) {
        metadata.ifcVersion = versionMatch[1];
      }
      
      // Extract application info
      const appMatch = header.match(/FILE_NAME\s*\([^,]+,\s*'([^']*)',\s*'([^']*)'/);
      if (appMatch) {
        metadata.createdBy = appMatch[1];
        metadata.application = appMatch[2];
      }
      
      return {
        ifcMetadata: metadata,
        hasGeometry: header.includes('IFCGEOMETRICREPRESENTATIONCONTEXT'),
        hasBuilding: header.includes('IFCBUILDING'),
        complexity: header.split('\n').length // Rough complexity measure
      };
      
    } catch (error) {
      console.error('IFC metadata extraction error:', error);
      return { ifcError: error.message };
    }
  }
  
  /**
   * Extract JSON file metadata
   */
  async extractJSONMetadata(filePath) {
    try {
      const data = await fs.readFile(filePath, 'utf8');
      const json = JSON.parse(data);
      
      return {
        jsonKeys: Object.keys(json).length,
        hasArrays: Object.values(json).some(v => Array.isArray(v)),
        hasNestedObjects: Object.values(json).some(v => 
          typeof v === 'object' && v !== null && !Array.isArray(v)
        ),
        topLevelKeys: Object.keys(json).slice(0, 5), // First 5 keys for preview
        estimatedRecords: this.estimateRecordCount(json)
      };
      
    } catch (error) {
      return { jsonError: 'Invalid JSON format' };
    }
  }
  
  /**
   * Extract image metadata (placeholder - would use sharp/exif in production)
   */
  async extractImageMetadata(filePath) {
    try {
      // This would use sharp or similar library for real metadata
      return {
        isImage: true,
        // dimensions: await getImageDimensions(filePath),
        // hasExif: await hasExifData(filePath),
        placeholder: 'Image metadata extraction requires sharp library'
      };
    } catch (error) {
      return { imageError: error.message };
    }
  }
  
  /**
   * Estimate record count in JSON data
   */
  estimateRecordCount(obj) {
    if (Array.isArray(obj)) {
      return obj.length;
    }
    
    // Find the largest array in the object
    let maxArray = 0;
    for (const value of Object.values(obj)) {
      if (Array.isArray(value)) {
        maxArray = Math.max(maxArray, value.length);
      }
    }
    
    return maxArray || 1;
  }
  
  /**
   * Get processing requirements for file type
   */
  getProcessingRequirements(fileType) {
    const requirements = {
      'IFC': {
        needsBIMService: true,
        needsVisualization: true,
        processingTime: 'medium',
        priority: 'high'
      },
      'RVT': {
        needsBIMService: true,
        needsVisualization: true,
        processingTime: 'medium',
        priority: 'high'
      },
      'DWG': {
        needsBIMService: true,
        needsVisualization: true,
        processingTime: 'fast',
        priority: 'medium'
      },
      'JSON': {
        needsDataValidation: true,
        needsIndexing: true,
        processingTime: 'fast',
        priority: 'medium'
      },
      'PDF': {
        needsTextExtraction: true,
        needsIndexing: true,
        processingTime: 'fast',
        priority: 'low'
      },
      'Images': {
        needsThumbnails: true,
        needsCompression: true,
        processingTime: 'fast',
        priority: 'low'
      }
    };
    
    return requirements[fileType] || {
      processingTime: 'fast',
      priority: 'low'
    };
  }
  
  /**
   * Check if file needs special processing
   */
  needsProcessing(fileType) {
    const specialProcessing = ['IFC', 'RVT', 'DWG', 'JSON'];
    return specialProcessing.includes(fileType);
  }
}

module.exports = new FileProcessor();