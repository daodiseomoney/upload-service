const express = require('express');
const router = express.Router();

// Web link processing configuration
const LINK_TYPES = {
  'property_listing': { reward: 100, icon: 'ri-home-line' },
  'market_data': { reward: 150, icon: 'ri-line-chart-line' },
  'news_article': { reward: 50, icon: 'ri-newspaper-line' },
  'research_report': { reward: 200, icon: 'ri-file-text-line' },
  'regulatory_info': { reward: 120, icon: 'ri-government-line' },
  'financial_data': { reward: 180, icon: 'ri-money-dollar-circle-line' },
  'architectural_reference': { reward: 90, icon: 'ri-building-line' },
  'unknown': { reward: 30, icon: 'ri-links-line' }
};

// Helper function to categorize web links
function categorizeWebLink(url) {
  const urlLower = url.toLowerCase();
  
  // Property listing sites
  if (urlLower.includes('rightmove') || urlLower.includes('zoopla') || 
      urlLower.includes('realtor.com') || urlLower.includes('property')) {
    return 'property_listing';
  }
  
  // Market data sites
  if (urlLower.includes('bloomberg') || urlLower.includes('reuters') || 
      urlLower.includes('marketwatch') || urlLower.includes('chart')) {
    return 'market_data';
  }
  
  // News sites
  if (urlLower.includes('news') || urlLower.includes('bbc') || 
      urlLower.includes('cnn') || urlLower.includes('article')) {
    return 'news_article';
  }
  
  // Research and reports
  if (urlLower.includes('research') || urlLower.includes('report') || 
      urlLower.includes('study') || urlLower.includes('analysis')) {
    return 'research_report';
  }
  
  // Government and regulatory
  if (urlLower.includes('gov') || urlLower.includes('.org') || 
      urlLower.includes('regulation') || urlLower.includes('legal')) {
    return 'regulatory_info';
  }
  
  // Financial data
  if (urlLower.includes('finance') || urlLower.includes('bank') || 
      urlLower.includes('mortgage') || urlLower.includes('investment')) {
    return 'financial_data';
  }
  
  // Architectural references
  if (urlLower.includes('architect') || urlLower.includes('design') || 
      urlLower.includes('building') || urlLower.includes('construction')) {
    return 'architectural_reference';
  }
  
  return 'unknown';
}

// Helper function to extract metadata from URL
function extractLinkMetadata(url) {
  try {
    const urlObj = new URL(url);
    return {
      domain: urlObj.hostname,
      protocol: urlObj.protocol,
      path: urlObj.pathname,
      isSecure: urlObj.protocol === 'https:',
      estimatedReliability: urlObj.hostname.includes('gov') ? 'high' : 
                           urlObj.hostname.includes('.edu') ? 'high' : 
                           urlObj.hostname.includes('.org') ? 'medium' : 'standard'
    };
  } catch (error) {
    return {
      domain: 'invalid',
      protocol: 'unknown',
      path: '',
      isSecure: false,
      estimatedReliability: 'low'
    };
  }
}

// POST process web link
router.post('/process', (req, res) => {
  try {
    const { url, userId, projectId, phaseId, opportunityId, description } = req.body;

    if (!url || !userId) {
      return res.status(400).json({ 
        error: 'URL and userId are required',
        required: ['url', 'userId']
      });
    }

    // Categorize and extract metadata
    const linkType = categorizeWebLink(url);
    const metadata = extractLinkMetadata(url);
    const linkConfig = LINK_TYPES[linkType];

    // Calculate reward with bonuses
    let baseReward = linkConfig.reward;
    let qualityBonus = 0;
    
    // Reliability bonus
    if (metadata.estimatedReliability === 'high') {
      qualityBonus += Math.floor(baseReward * 0.5);
    } else if (metadata.estimatedReliability === 'medium') {
      qualityBonus += Math.floor(baseReward * 0.25);
    }
    
    // Security bonus
    if (metadata.isSecure) {
      qualityBonus += Math.floor(baseReward * 0.1);
    }

    const totalReward = baseReward + qualityBonus;

    // Create web link record
    const webLinkRecord = {
      id: `link-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      url,
      userId,
      projectId: projectId || null,
      phaseId: phaseId || null,
      opportunityId: opportunityId || null,
      description: description || '',
      linkType,
      metadata,
      reward: {
        base: baseReward,
        qualityBonus,
        total: totalReward
      },
      status: 'processed',
      processedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    // Log processing (in production, save to database)
    console.log(`Web link processed: ${url} -> Type: ${linkType}, Reward: ${totalReward} ODIS`);

    res.json({
      success: true,
      message: 'Web link processed successfully',
      webLink: webLinkRecord,
      rewards: {
        odisEarned: totalReward,
        breakdown: `Base reward: ${baseReward} ODIS + Quality bonus: ${qualityBonus} ODIS`
      }
    });

  } catch (error) {
    console.error('Process web link error:', error);
    res.status(500).json({ 
      error: 'Failed to process web link',
      details: error.message 
    });
  }
});

// GET web links for user
router.get('/user/:userId', (req, res) => {
  try {
    const userId = req.params.userId;
    const { linkType, limit = 20 } = req.query;

    // Mock user web links (in production, query database)
    const mockWebLinks = [
      {
        id: 'link-001',
        url: 'https://www.rightmove.co.uk/properties/123456',
        linkType: 'property_listing',
        description: 'Luxury apartment in London',
        reward: { total: 150 },
        status: 'processed',
        processedAt: '2025-08-27T09:00:00Z'
      },
      {
        id: 'link-002',
        url: 'https://www.bloomberg.com/real-estate-market-report',
        linkType: 'market_data',
        description: 'Q3 2025 Real Estate Market Analysis',
        reward: { total: 225 },
        status: 'processed',
        processedAt: '2025-08-27T11:30:00Z'
      }
    ];

    let filteredLinks = mockWebLinks;
    
    if (linkType && linkType !== 'all') {
      filteredLinks = mockWebLinks.filter(link => link.linkType === linkType);
    }

    res.json({
      success: true,
      webLinks: filteredLinks.slice(0, parseInt(limit)),
      total: filteredLinks.length,
      linkTypes: Object.keys(LINK_TYPES)
    });

  } catch (error) {
    console.error('Get user web links error:', error);
    res.status(500).json({ error: 'Failed to fetch user web links' });
  }
});

// GET web link details
router.get('/:id', (req, res) => {
  try {
    const linkId = req.params.id;
    
    // Mock link details (in production, query database)
    const mockLink = {
      id: linkId,
      url: 'https://example.com/property/12345',
      linkType: 'property_listing',
      description: 'Sample property listing',
      metadata: {
        domain: 'example.com',
        protocol: 'https:',
        isSecure: true,
        estimatedReliability: 'standard'
      },
      reward: { base: 100, qualityBonus: 10, total: 110 },
      status: 'processed',
      processedAt: '2025-08-27T10:00:00Z'
    };

    res.json({
      success: true,
      webLink: mockLink
    });

  } catch (error) {
    console.error('Get web link details error:', error);
    res.status(500).json({ error: 'Failed to fetch web link details' });
  }
});

// GET link types and configuration
router.get('/config/types', (req, res) => {
  try {
    res.json({
      success: true,
      linkTypes: LINK_TYPES,
      totalTypes: Object.keys(LINK_TYPES).length
    });
  } catch (error) {
    console.error('Get link types error:', error);
    res.status(500).json({ error: 'Failed to fetch link types' });
  }
});

// DELETE web link
router.delete('/:id', (req, res) => {
  try {
    const linkId = req.params.id;
    const { userId } = req.body;

    // Log deletion (in production, update database)
    console.log(`User ${userId} deleted web link ${linkId}`);

    res.json({
      success: true,
      message: 'Web link deleted successfully',
      deletedLinkId: linkId
    });

  } catch (error) {
    console.error('Delete web link error:', error);
    res.status(500).json({ error: 'Failed to delete web link' });
  }
});

module.exports = router;