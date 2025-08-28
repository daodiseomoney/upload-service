const express = require('express');
const router = express.Router();

// Quest-Style Opportunities Data
const OPPORTUNITY_STATUSES = ['published', 'draft', 'joined', 'active', 'completed'];

const SAMPLE_OPPORTUNITIES = [
  {
    id: 'opp-001',
    title: 'Heritage Building Documentation',
    type: 'Heritage Development',
    difficulty: 'hard',
    location: 'Tbilisi Old Town',
    description: 'Document historic building for restoration project',
    reward: 1500,
    priority: 'High Priority',
    deadline: '2025-09-15',
    status: 'published',
    questGiver: 'Heritage Commission',
    questGiverAvatar: '/avatars/heritage.jpg',
    backgroundImage: '/opportunities/heritage-bg.jpg',
    tags: ['Historic', 'BIM', 'Documentation'],
    experiencePoints: 250,
    participants: 3,
    maxParticipants: 5,
    phase: 'construction',
    requiredFiles: ['IFC', 'PDF', 'Images']
  },
  {
    id: 'opp-002', 
    title: 'Market Research Analysis',
    type: 'Market Research',
    difficulty: 'medium',
    location: 'Batumi Seaside',
    description: 'Analyze vacation rental market potential',
    reward: 800,
    priority: 'Medium Priority', 
    deadline: '2025-09-01',
    status: 'published',
    questGiver: 'Investment Group',
    questGiverAvatar: '/avatars/investor.jpg',
    backgroundImage: '/opportunities/market-bg.jpg',
    tags: ['Analysis', 'Market', 'Investment'],
    experiencePoints: 150,
    participants: 1,
    maxParticipants: 3,
    phase: 'feasibility',
    requiredFiles: ['XLS', 'PDF', 'JSON']
  },
  {
    id: 'opp-003',
    title: 'Broker Deal Sourcing', 
    type: 'Broker Deal Sourcing',
    difficulty: 'easy',
    location: 'Tbilisi Center',
    description: 'Source potential investment properties',
    reward: 500,
    priority: 'Low Priority',
    deadline: '2025-08-30',
    status: 'urgent',
    questGiver: 'Real Estate Agency',
    questGiverAvatar: '/avatars/broker.jpg', 
    backgroundImage: '/opportunities/broker-bg.jpg',
    tags: ['Sourcing', 'Properties', 'Investment'],
    experiencePoints: 100,
    participants: 8,
    maxParticipants: 10,
    phase: 'forming',
    requiredFiles: ['WEB_LINK', 'PDF', 'Images']
  },
  {
    id: 'opp-004',
    title: 'Development Deal Analysis',
    type: 'Development Deal Analysis', 
    difficulty: 'hard',
    location: 'Kutaisi Center',
    description: 'Analyze potential development opportunity',
    reward: 1200,
    priority: 'High Priority',
    deadline: '2025-09-10',
    status: 'published',
    questGiver: 'Development Firm',
    questGiverAvatar: '/avatars/developer.jpg',
    backgroundImage: '/opportunities/development-bg.jpg',
    tags: ['Development', 'Analysis', 'Investment'],
    experiencePoints: 200,
    participants: 2,
    maxParticipants: 4,
    phase: 'feasibility',
    requiredFiles: ['IFC', 'DWG', 'PDF', 'XLS']
  }
];

// GET all opportunities
router.get('/', (req, res) => {
  try {
    const { status, difficulty, phase, limit = 20 } = req.query;
    let opportunities = [...SAMPLE_OPPORTUNITIES];

    // Filter by status
    if (status && status !== 'all') {
      opportunities = opportunities.filter(opp => opp.status === status);
    }

    // Filter by difficulty
    if (difficulty && difficulty !== 'all') {
      opportunities = opportunities.filter(opp => opp.difficulty === difficulty);
    }

    // Filter by phase
    if (phase && phase !== 'all') {
      opportunities = opportunities.filter(opp => opp.phase === phase);
    }

    // Limit results
    opportunities = opportunities.slice(0, parseInt(limit));

    res.json({
      success: true,
      opportunities,
      total: opportunities.length,
      filters: {
        status: status || 'all',
        difficulty: difficulty || 'all', 
        phase: phase || 'all',
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get opportunities error:', error);
    res.status(500).json({ error: 'Failed to fetch opportunities' });
  }
});

// GET opportunity by ID
router.get('/:id', (req, res) => {
  try {
    const opportunityId = req.params.id;
    const opportunity = SAMPLE_OPPORTUNITIES.find(opp => opp.id === opportunityId);
    
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    res.json({
      success: true,
      opportunity
    });
  } catch (error) {
    console.error('Get opportunity details error:', error);
    res.status(500).json({ error: 'Failed to fetch opportunity details' });
  }
});

// POST select opportunity
router.post('/:id/select', (req, res) => {
  try {
    const opportunityId = req.params.id;
    const { userId } = req.body;
    
    const opportunity = SAMPLE_OPPORTUNITIES.find(opp => opp.id === opportunityId);
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    // Log selection (in production, update database)
    console.log(`User ${userId} selected opportunity ${opportunityId}`);

    res.json({
      success: true,
      opportunity,
      selection: {
        userId,
        opportunityId,
        selectedAt: new Date().toISOString(),
        status: 'selected',
        nextSteps: `Upload ${opportunity.requiredFiles.join(' or ')} files to complete this opportunity.`
      }
    });
  } catch (error) {
    console.error('Select opportunity error:', error);
    res.status(500).json({ error: 'Failed to select opportunity' });
  }
});

// POST join opportunity  
router.post('/:id/join', (req, res) => {
  try {
    const opportunityId = req.params.id;
    const { userId, userProfile } = req.body;
    
    const opportunity = SAMPLE_OPPORTUNITIES.find(opp => opp.id === opportunityId);
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    // Check if already at max participants
    if (opportunity.participants >= opportunity.maxParticipants) {
      return res.status(400).json({ error: 'Opportunity is full' });
    }

    // Log joining (in production, update database)
    console.log(`User ${userId} joined opportunity ${opportunityId}`);

    res.json({
      success: true,
      message: 'Successfully joined opportunity',
      opportunity: {
        ...opportunity,
        participants: opportunity.participants + 1
      },
      join: {
        userId,
        opportunityId,
        joinedAt: new Date().toISOString(),
        status: 'joined'
      }
    });
  } catch (error) {
    console.error('Join opportunity error:', error);
    res.status(500).json({ error: 'Failed to join opportunity' });
  }
});

// GET opportunities by user
router.get('/user/:userId', (req, res) => {
  try {
    const userId = req.params.userId;
    const { status = 'all' } = req.query;

    // Mock user opportunities (in production, query database)
    const userOpportunities = SAMPLE_OPPORTUNITIES.slice(0, 2).map(opp => ({
      ...opp,
      userStatus: 'joined',
      joinedAt: '2025-08-27T10:00:00Z',
      progress: Math.floor(Math.random() * 100)
    }));

    res.json({
      success: true,
      opportunities: userOpportunities,
      total: userOpportunities.length
    });
  } catch (error) {
    console.error('Get user opportunities error:', error);
    res.status(500).json({ error: 'Failed to fetch user opportunities' });
  }
});

module.exports = router;