const express = require('express');
const router = express.Router();

// 5-Phase Project Lifecycle (from FileUploadSection.tsx analysis)
const PROJECT_PHASES = {
  forming: {
    id: 'forming',
    name: 'Forming',
    description: 'Project conception and team assembly',
    duration: '2-4 weeks',
    icon: 'ri-lightbulb-line',
    color: '#10B981',
    fileTypes: ['PDF', 'DOC', 'PPT'],
    baseReward: 100,
    activities: [
      'Team formation and role definition',
      'Initial project scope documentation',
      'Stakeholder identification',
      'Preliminary budgeting'
    ]
  },
  feasibility: {
    id: 'feasibility',
    name: 'Feasibility Study',
    description: 'Market research and financial analysis',
    duration: '4-8 weeks',
    icon: 'ri-search-line',
    color: '#3B82F6',
    fileTypes: ['XLS', 'PDF', 'JSON', 'WEB_LINK'],
    baseReward: 200,
    activities: [
      'Market research and analysis',
      'Financial modeling and projections',
      'Risk assessment and mitigation',
      'Regulatory compliance review'
    ]
  },
  dealmaking: {
    id: 'dealmaking',
    name: 'Deal Making',
    description: 'Negotiations and legal documentation',
    duration: '6-12 weeks',
    icon: 'ri-handshake-line',
    color: '#8B5CF6',
    fileTypes: ['PDF', 'DOC', 'LEGAL'],
    baseReward: 300,
    activities: [
      'Contract negotiations',
      'Legal documentation',
      'Financing arrangements',
      'Partnership agreements'
    ]
  },
  construction: {
    id: 'construction',
    name: 'Construction',
    description: 'Building and development execution',
    duration: '12-36 weeks',
    icon: 'ri-hammer-line',
    color: '#F59E0B',
    fileTypes: ['IFC', 'DWG', 'RVT', 'PDF'],
    baseReward: 500,
    activities: [
      'Design and architectural planning',
      'Construction management',
      'Quality control and inspections',
      'Progress monitoring and reporting'
    ]
  },
  operations: {
    id: 'operations',
    name: 'Operations',
    description: 'Asset management and optimization',
    duration: 'Ongoing',
    icon: 'ri-settings-line',
    color: '#6B7280',
    fileTypes: ['IFC', 'JSON', 'XLS', 'PDF'],
    baseReward: 150,
    activities: [
      'Property management',
      'Tenant relations',
      'Maintenance and repairs',
      'Performance optimization'
    ]
  }
};

// GET /api/phases - Get all project phases
router.get('/', (req, res) => {
  try {
    const phases = Object.values(PROJECT_PHASES).map(phase => ({
      ...phase,
      supportedFileCount: phase.fileTypes.length,
      estimatedTimelineWeeks: phase.duration
    }));
    
    res.json({
      success: true,
      data: phases,
      meta: {
        totalPhases: phases.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Get phases error:', error);
    res.status(500).json({ error: 'Failed to fetch project phases' });
  }
});

// GET /api/phases/:id - Get specific phase details
router.get('/:id', (req, res) => {
  try {
    const phaseId = req.params.id;
    const phase = PROJECT_PHASES[phaseId];
    
    if (!phase) {
      return res.status(404).json({ error: 'Phase not found' });
    }
    
    // Add calculated metrics
    const phaseWithMetrics = {
      ...phase,
      metrics: {
        averageRewardPerFile: phase.baseReward,
        maxPotentialReward: phase.baseReward * 2, // With bonuses
        fileTypeVariety: phase.fileTypes.length,
        estimatedDuration: phase.duration
      }
    };
    
    res.json({
      success: true,
      data: phaseWithMetrics
    });
  } catch (error) {
    console.error('Get phase by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch phase details' });
  }
});

// POST /api/phases/:id/select - Track phase selection
router.post('/:id/select', (req, res) => {
  try {
    const phaseId = req.params.id;
    const { userId, projectId } = req.body;
    
    const phase = PROJECT_PHASES[phaseId];
    if (!phase) {
      return res.status(404).json({ error: 'Phase not found' });
    }
    
    // In production: save phase selection to database
    console.log(`User ${userId} selected phase ${phaseId} for project ${projectId}`);
    
    res.json({
      success: true,
      message: `Phase ${phase.name} selected successfully`,
      data: {
        phase: phase,
        selectionTimestamp: new Date().toISOString(),
        userId,
        projectId
      }
    });
  } catch (error) {
    console.error('Phase selection error:', error);
    res.status(500).json({ error: 'Failed to select phase' });
  }
});

// GET /api/phases/:id/opportunities - Get opportunities for specific phase
router.get('/:id/opportunities', async (req, res) => {
  try {
    const phaseId = req.params.id;
    const phase = PROJECT_PHASES[phaseId];
    
    if (!phase) {
      return res.status(404).json({ error: 'Phase not found' });
    }
    
    // Mock opportunities filtered by phase
    const phaseOpportunities = [
      {
        id: 'opp-001',
        title: `${phase.name} Phase Opportunity`,
        description: `Complete ${phase.name.toLowerCase()} phase deliverables`,
        phase: phaseId,
        reward: phase.baseReward * 3,
        status: 'published',
        difficulty: 'medium',
        participants: Math.floor(Math.random() * 10) + 1
      }
    ];
    
    res.json({
      success: true,
      data: phaseOpportunities,
      meta: {
        phase: phase.name,
        count: phaseOpportunities.length
      }
    });
  } catch (error) {
    console.error('Get phase opportunities error:', error);
    res.status(500).json({ error: 'Failed to fetch phase opportunities' });
  }
});

// GET /api/phases/progress/:projectId - Get project phase progress
router.get('/progress/:projectId', (req, res) => {
  try {
    const projectId = req.params.projectId;
    
    // Mock progress data (in production: query from database)
    const progress = {
      projectId,
      currentPhase: 'feasibility',
      completedPhases: ['forming'],
      phaseProgress: {
        forming: { completed: true, progress: 100, filesUploaded: 5 },
        feasibility: { completed: false, progress: 60, filesUploaded: 3 },
        dealmaking: { completed: false, progress: 0, filesUploaded: 0 },
        construction: { completed: false, progress: 0, filesUploaded: 0 },
        operations: { completed: false, progress: 0, filesUploaded: 0 }
      },
      totalRewardsEarned: 850,
      estimatedCompletion: '2025-12-15'
    };
    
    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('Get phase progress error:', error);
    res.status(500).json({ error: 'Failed to fetch phase progress' });
  }
});

module.exports = router;