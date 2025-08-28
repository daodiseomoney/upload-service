/**
 * ODIS Reward Calculator Service
 * Based on FileUploadSection.tsx analysis - calculates token rewards for file uploads
 */

// Base reward configuration from frontend analysis
const BASE_REWARDS = {
  'IFC': 1000,   // BIM models - highest reward
  'JSON': 900,   // Structured data
  'RVT': 800,    // Revit files
  'DWG': 500,    // CAD drawings
  'XLS': 300,    // Spreadsheets
  'PDF': 150,    // Documents
  'DOC': 120,    // Word documents
  'Images': 100, // Photos/images
  'WEB_LINK': 80 // Web links
};

// Phase multipliers (from 5-phase system analysis)
const PHASE_MULTIPLIERS = {
  'forming': 1.0,      // Base multiplier
  'feasibility': 1.2,  // Higher value for research phase
  'dealmaking': 1.5,   // Premium for legal/negotiation docs
  'construction': 2.0, // Highest value for construction files
  'operations': 1.3    // Ongoing operations bonus
};

// Quality bonuses based on file characteristics
const QUALITY_BONUSES = {
  size: {
    small: 0,      // < 1MB
    medium: 0.1,   // 1-10MB
    large: 0.2,    // 10-50MB
    xlarge: 0.3    // > 50MB
  },
  naming: {
    good: 0.1,     // Proper naming convention
    excellent: 0.2 // Detailed descriptive names
  }
};

// Opportunity difficulty bonuses (from quest-style system)
const OPPORTUNITY_BONUSES = {
  'easy': 1.0,
  'medium': 1.3,
  'hard': 1.6,
  'expert': 2.0
};

class RewardCalculator {
  /**
   * Calculate total ODIS reward for file upload
   * @param {Object} params - File and context parameters
   * @returns {Object} Detailed reward calculation
   */
  calculateFileReward({
    fileType,
    fileSize,
    fileName,
    phaseId = 'forming',
    opportunityId = null,
    qualityScore = null
  }) {
    try {
      // Base reward for file type
      const baseReward = BASE_REWARDS[fileType] || 50;
      
      // Phase multiplier
      const phaseMultiplier = PHASE_MULTIPLIERS[phaseId] || 1.0;
      const phaseBonus = baseReward * (phaseMultiplier - 1);
      
      // Size-based quality bonus
      const sizeBonus = this.calculateSizeBonus(fileSize, baseReward);
      
      // Naming quality bonus
      const namingBonus = this.calculateNamingBonus(fileName, baseReward);
      
      // Opportunity difficulty bonus (mock data for now)
      const opportunityBonus = this.calculateOpportunityBonus(
        opportunityId, 
        baseReward
      );
      
      // Total calculation
      const totalBeforeMultiplier = baseReward + sizeBonus + namingBonus + opportunityBonus;
      const totalReward = Math.round(totalBeforeMultiplier * phaseMultiplier);
      
      return {
        success: true,
        totalReward,
        breakdown: {
          baseReward,
          phaseBonus: Math.round(phaseBonus),
          sizeBonus: Math.round(sizeBonus),
          namingBonus: Math.round(namingBonus),
          opportunityBonus: Math.round(opportunityBonus),
          phaseMultiplier,
          phase: phaseId
        },
        formatted: `${totalReward} ODIS`,
        category: this.getRewardCategory(totalReward)
      };
      
    } catch (error) {
      console.error('Reward calculation error:', error);
      return {
        success: false,
        totalReward: BASE_REWARDS[fileType] || 50,
        error: error.message
      };
    }
  }
  
  /**
   * Calculate size-based bonus
   */
  calculateSizeBonus(fileSize, baseReward) {
    const sizeMB = fileSize / (1024 * 1024);
    
    if (sizeMB < 1) return 0;
    if (sizeMB < 10) return baseReward * QUALITY_BONUSES.size.medium;
    if (sizeMB < 50) return baseReward * QUALITY_BONUSES.size.large;
    return baseReward * QUALITY_BONUSES.size.xlarge;
  }
  
  /**
   * Calculate naming quality bonus
   */
  calculateNamingBonus(fileName, baseReward) {
    const name = fileName.toLowerCase();
    
    // Check for good naming patterns
    const hasVersion = /v\d+|version|_\d+/.test(name);
    const hasDate = /\d{4}[-_]\d{2}[-_]\d{2}|\d{2}[-_]\d{2}[-_]\d{4}/.test(name);
    const hasDescriptiveWords = name.split(/[-_\s]/).length > 2;
    const noSpaces = !name.includes(' ');
    
    let qualityLevel = 0;
    if (hasVersion) qualityLevel++;
    if (hasDate) qualityLevel++;
    if (hasDescriptiveWords) qualityLevel++;
    if (noSpaces) qualityLevel++;
    
    if (qualityLevel >= 3) {
      return baseReward * QUALITY_BONUSES.naming.excellent;
    } else if (qualityLevel >= 2) {
      return baseReward * QUALITY_BONUSES.naming.good;
    }
    
    return 0;
  }
  
  /**
   * Calculate opportunity-based bonus
   */
  calculateOpportunityBonus(opportunityId, baseReward) {
    if (!opportunityId) return 0;
    
    // Mock opportunity difficulty lookup
    // In production: query database for opportunity details
    const mockDifficulty = ['easy', 'medium', 'hard', 'expert'][
      Math.floor(Math.random() * 4)
    ];
    
    const multiplier = OPPORTUNITY_BONUSES[mockDifficulty] || 1.0;
    return baseReward * (multiplier - 1);
  }
  
  /**
   * Get reward category for display
   */
  getRewardCategory(totalReward) {
    if (totalReward >= 1500) return 'legendary';
    if (totalReward >= 1000) return 'epic';
    if (totalReward >= 500) return 'rare';
    if (totalReward >= 200) return 'uncommon';
    return 'common';
  }
  
  /**
   * Calculate batch upload rewards
   */
  calculateBatchRewards(files, context = {}) {
    const results = files.map(file => 
      this.calculateFileReward({ ...file, ...context })
    );
    
    const totalReward = results.reduce((sum, r) => sum + r.totalReward, 0);
    const batchBonus = files.length > 5 ? Math.round(totalReward * 0.1) : 0;
    
    return {
      success: true,
      files: results,
      summary: {
        totalFiles: files.length,
        baseTotal: totalReward,
        batchBonus,
        finalTotal: totalReward + batchBonus,
        averagePerFile: Math.round(totalReward / files.length)
      }
    };
  }
  
  /**
   * Get reward preview without processing
   */
  previewReward(fileType, phaseId = 'forming') {
    const baseReward = BASE_REWARDS[fileType] || 50;
    const phaseMultiplier = PHASE_MULTIPLIERS[phaseId] || 1.0;
    
    return {
      baseReward,
      estimatedRange: {
        min: Math.round(baseReward * phaseMultiplier),
        max: Math.round(baseReward * phaseMultiplier * 2.0) // With all bonuses
      },
      phaseMultiplier,
      phase: phaseId,
      formatted: `${Math.round(baseReward * phaseMultiplier)}+ ODIS`
    };
  }
  
  /**
   * Get all supported file types with rewards
   */
  getFileTypeRewards(phaseId = 'forming') {
    return Object.entries(BASE_REWARDS).map(([fileType, baseReward]) => {
      const preview = this.previewReward(fileType, phaseId);
      return {
        fileType,
        baseReward,
        currentPhaseReward: preview.estimatedRange.min,
        maxPotentialReward: preview.estimatedRange.max,
        formatted: preview.formatted
      };
    });
  }
}

module.exports = new RewardCalculator();