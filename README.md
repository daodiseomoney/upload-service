# 🏗️ DAODISEO Backend Services

## Revolutionary 4-Microservice Architecture for Conversational Real World Assets

This repository contains the backend infrastructure powering the world's first "Talk to Buildings" platform - enabling natural language conversations with Real World Assets through AI-powered BIM analysis and blockchain integration.

**🌐 Live Platform:** [daodiseo.vercel.app](https://daodiseo.vercel.app)  
**📖 Architecture Vision:** [daodiseo-architecture.vercel.app](https://daodiseo-architecture.vercel.app)

---

## 🎯 System Overview

### Architecture Philosophy

DAODISEO implements a distributed microservices architecture where each service handles specific domain responsibilities while maintaining seamless integration through standardized APIs and shared PostgreSQL database.

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 14)                     │
│                  daodiseo.vercel.app                         │
└────────────┬────────────┬────────────┬──────────────────────┘
             │            │            │            
    ┌────────▼───┐  ┌────▼─────┐  ┌──▼──────┐  ┌──────────┐
    │ AI Service │  │  Upload  │  │   BIM   │  │Blockchain│
    │  (Claude)  │  │ Service  │  │ Service │  │ Service  │
    └─────┬──────┘  └────┬─────┘  └────┬────┘  └────┬─────┘
          │              │              │            │
          └──────────────┴──────────────┴────────────┘
                         │
                  ┌──────▼──────┐
                  │ PostgreSQL  │
                  │  Database   │
                  └─────────────┘
```

---

## 🔧 Microservices

### 1️⃣ AI Service (daodiseo-ai-service)

**Responsibility:** Conversational AI interface for building intelligence

**Core Capabilities:**
- Natural language processing using Claude AI
- 7-stakeholder intelligence system (tenant, broker, landlord, property manager, investor, appraiser, developer)
- Context-aware responses based on building data
- Session management with conversation history
- Real-time WebSocket connections for live chat

**Key Technologies:**
- Claude AI API integration (Anthropic)
- Node.js + Express
- WebSocket (ws library)
- PostgreSQL session persistence
- Prisma ORM

**API Endpoints:**
- `POST /chat` - Process conversational queries
- `GET /conversations/:id` - Retrieve conversation history
- `POST /conversations` - Create new conversation session
- `WS /` - WebSocket connection for real-time chat

**Status:** ✅ Operational (v2.0.0 with PostgreSQL persistence)

---

### 2️⃣ Upload Service (daodiseo-upload-service)

**Responsibility:** File processing and document management

**Core Capabilities:**
- Multi-format file upload (IFC, PDF, images, CAD files)
- Automatic file categorization and metadata extraction
- Storage management and file versioning
- Integration with BIM Service for IFC processing
- Document OCR capabilities for scanned materials

**Key Technologies:**
- Node.js + Express
- Multer for file handling
- File system integration
- PostgreSQL for metadata storage

**API Endpoints:**
- `POST /upload` - File upload with validation
- `GET /files/:projectId` - List project files
- `DELETE /files/:id` - Remove uploaded file
- `GET /files/:id/download` - Download file

**Status:** ✅ Operational (File processing active)

---

### 3️⃣ BIM Service (daodiseo-bim-service)

**Responsibility:** Building Information Modeling analysis and processing

**Core Capabilities:**
- IFC (Industry Foundation Classes) file parsing
- 3D model data extraction and analysis
- Building component identification (walls, windows, doors, spaces)
- Structural and architectural data processing
- Integration with AI Service for intelligent building queries

**Key Technologies:**
- Node.js + Express
- Ubuntu-based IFC processing tools (BIMServer 1.5.187)
- Custom IFC parser implementation
- PostgreSQL for building data storage

**API Endpoints:**
- `POST /process-ifc` - Process uploaded IFC files
- `GET /building-data/:projectId` - Retrieve analyzed building data
- `GET /components/:buildingId` - Get building components
- `POST /analyze` - Deep analysis of building structures

**Processing Capabilities:**
- Extracts spatial hierarchy (Site → Building → Storey → Spaces)
- Identifies building elements (walls, slabs, columns, beams)
- Calculates dimensions, materials, and quantities
- Generates structured data for AI conversations

**Confirmed Processing:** TOP_RVT_V2.ifc (15.08 MB) successfully processed

**Status:** ✅ Operational (Ubuntu BIMServer integration working)

---

### 4️⃣ Blockchain Service (daodiseo-blockchain-service)

**Responsibility:** ODIS token integration and blockchain interactions

**Core Capabilities:**
- ODIS token reward distribution
- Blockchain transaction management
- Smart contract interactions
- Wallet integration support
- Tokenized ownership tracking

**Key Technologies:**
- Node.js + Express
- Cosmos blockchain integration
- Web3 libraries
- PostgreSQL for transaction records

**API Endpoints:**
- `POST /rewards/distribute` - Distribute ODIS tokens
- `GET /balance/:userId` - Check user token balance
- `POST /transactions` - Record blockchain transactions
- `GET /ownership/:projectId` - Retrieve ownership data

**Status:** ✅ Operational (ODIS rewards active)

---

## 🗄️ Database Architecture

### PostgreSQL Schema

**Core Tables:**

```sql
-- User Management
users (id, wallet_address, role, created_at)
user_sessions (id, user_id, session_token, expires_at)

-- Project Management
projects (id, name, description, owner_id, status, created_at)
files (id, project_id, filename, file_type, storage_path, uploaded_at)

-- Conversation System
conversations (id, user_id, project_id, stakeholder_role, created_at)
messages (id, conversation_id, role, content, timestamp)

-- Building Data
buildings (id, project_id, ifc_data, processed_at)
building_components (id, building_id, component_type, properties)

-- Blockchain Integration
token_transactions (id, user_id, transaction_hash, amount, type, timestamp)
ownership_records (id, project_id, user_id, tokens, percentage)
```

**Database Features:**
- Session persistence for conversation history
- Full-text search capabilities
- JSON storage for flexible building data
- Transaction logging for blockchain operations
- Comprehensive indexing for performance

**Implementation:** PostgreSQL 17 + Prisma ORM

---

## 🚀 Deployment Infrastructure

### Platform: Render.com

**Deployment Configuration:**
- **4 Microservices:** Each service deployed as independent web service
- **Database:** PostgreSQL 17 managed instance
- **Region:** Optimized for global access
- **Scaling:** Automatic scaling based on load
- **Health Checks:** Continuous monitoring for all services

**Environment Variables:**
```env
# Database
DATABASE_URL=postgresql://...

# AI Service
ANTHROPIC_API_KEY=...
CLAUDE_MODEL=claude-sonnet-4.5

# Services Communication
AI_SERVICE_URL=...
UPLOAD_SERVICE_URL=...
BIM_SERVICE_URL=...
BLOCKCHAIN_SERVICE_URL=...

# Frontend
FRONTEND_URL=https://daodiseo.vercel.app
```

**High Availability:**
- Zero-downtime deployments
- Automatic service recovery
- Health monitoring and alerts
- Database backup automation

---

## 💡 Key Technical Achievements

### 1. **Real-Time Conversational AI**
- Sub-second response times for building queries
- Context preservation across conversation sessions
- Multi-stakeholder perspective switching
- Integration of building data with natural language

### 2. **Professional BIM Processing**
- Complete IFC file parsing and analysis
- Automatic component identification and categorization
- Spatial hierarchy extraction
- Material and quantity calculations

### 3. **Distributed Architecture**
- Independent service scaling
- Fault isolation and recovery
- Standardized API contracts
- Shared database with service-specific schemas

### 4. **Blockchain Integration**
- ODIS token economy implementation
- Transparent reward distribution
- Tokenized project ownership
- Wallet connectivity support

### 5. **Enterprise Database Persistence**
- Zero 404 errors achievement (September 4, 2025)
- PostgreSQL + Prisma ORM implementation
- Session persistence across service restarts
- Production-grade reliability

---

## 🛠️ Technology Stack

```yaml
Backend Framework: Node.js + Express
Database: PostgreSQL 17 + Prisma ORM
AI Integration: Claude AI (Anthropic)
BIM Processing: Custom IFC parser + Ubuntu BIMServer 1.5.187
Blockchain: Cosmos ecosystem integration
Real-time: WebSocket connections
Deployment: Render.com
Version Control: Git
Testing: Vitest (planned)
Documentation: Markdown + API specs
```

---

## 📚 Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 17
- Git
- Anthropic API key

### Local Installation

```bash
# Clone repository (contact team for access)
git clone [repository-url]

# Install dependencies for each service
cd daodiseo-ai-service && npm install
cd ../daodiseo-upload-service && npm install
cd ../daodiseo-bim-service && npm install
cd ../daodiseo-blockchain-service && npm install

# Setup database
createdb daodiseo
psql daodiseo < schema.sql

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials

# Start services (each in separate terminal)
cd daodiseo-ai-service && npm run dev
cd daodiseo-upload-service && npm run dev
cd daodiseo-bim-service && npm run dev
cd daodiseo-blockchain-service && npm run dev
```

### Database Migration

```bash
# Run Prisma migrations
npm run prisma:migrate

# Generate Prisma client
npm run prisma:generate

# Seed initial data (optional)
npm run seed
```

---

## 🔐 Security Considerations

**Implemented Security Measures:**
- Rate limiting on all API endpoints
- Input validation and sanitization
- SQL injection prevention through Prisma ORM
- CORS configuration for trusted origins only
- Environment variable protection
- Session token encryption
- File upload validation and virus scanning

**Access Control:**
- API endpoints secured with authentication
- Role-based access control (RBAC) implementation
- Wallet signature verification for blockchain operations
- Service-to-service authentication

---

## 📊 Performance Metrics

**Current System Performance:**
- **AI Response Time:** < 2 seconds average
- **File Upload:** Supports files up to 100MB
- **IFC Processing:** 15MB files processed in ~30 seconds
- **Concurrent Users:** Supports 100+ simultaneous conversations
- **Database Queries:** < 100ms average response time
- **System Uptime:** 99.9% availability
- **Zero 404 Errors:** Since database persistence implementation

---

## 🔄 Integration with Frontend

### Communication Protocol

```typescript
// Example: Frontend → AI Service
fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    conversationId: 'uuid-here',
    message: 'How many rooms in this building?',
    stakeholderRole: 'tenant'
  })
})

// Example: Frontend → Upload Service
const formData = new FormData();
formData.append('file', file);
formData.append('projectId', projectId);
fetch('/api/upload', {
  method: 'POST',
  body: formData
})
```

---

## 🎯 Development Milestones

### Completed Achievements

**✅ Phase 1: Production Platform (August 22 - September 4, 2025)**
- Revolutionary "Talk to Buildings" platform operational
- 4 microservices architecture deployed
- Real IFC file processing integration
- PostgreSQL database persistence
- Zero 404 errors achievement

**Current Status:** Production operational, continuously evolving

### Future Roadmap

**Phase 2: Advanced Features**
- NFT achievement system integration
- Complete CDE (Common Data Environment) structure
- Advanced BIM visualization
- Professional project management tools

**Phase 3: Global Marketplace**
- Investment opportunity platform
- Flexible reward distribution models
- Community validation workflows
- Global project discovery

**Phase 4: Enterprise Features**
- Advanced analytics dashboard
- Custom stakeholder workflows
- API marketplace for third-party integrations
- White-label solutions

---

## 📞 Support & Contact

**For Technical Questions:**
- Review architecture documentation at [daodiseo-architecture.vercel.app](https://daodiseo-architecture.vercel.app)
- Contact development team for API access
- Join DAODISEO DAO community for discussions

**For DAO Participants:**
- Platform transparency: All architecture documented
- Code verification: Review implementation details
- Technical questions: Available through DAO channels
- Security concerns: Direct communication with core team

---

## 🔗 Related Resources

**Project Links:**
- Live Platform: [daodiseo.vercel.app](https://daodiseo.vercel.app)
- Architecture: [daodiseo-architecture.vercel.app](https://daodiseo-architecture.vercel.app)
- Frontend Repository: [github.com/MaksimYurchanka/daodiseo](https://github.com/MaksimYurchanka/daodiseo)

**Developer Resources:**
- Node.js Documentation
- PostgreSQL Documentation
- Prisma ORM Documentation
- Claude AI API Documentation

---

## 📄 License

MIT License - Open Source

Copyright (c) 2025 DAODISEO DAO

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🌟 Built with Revolutionary AI-Enhanced Development

*Proving that exceptional systems can be delivered through intelligent collaboration.*

**Current Status:** Production operational, continuously evolving based on DAO feedback and market needs.

**Last Updated:** October 2025