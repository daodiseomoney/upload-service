# 🏗️ Upload Service - Production Structure

## 📁 Service Directory Structure
```
upload-service/
├── server.js                          # Main Express app
├── routes/
│   ├── phases.js                       # 5-phase lifecycle endpoints
│   ├── opportunities.js                # Quest-style opportunity system
│   ├── files.js                        # Multi-format upload handling
│   └── web-links.js                    # Web link processing
├── services/
│   ├── reward-calculator.js            # ODIS reward calculation engine
│   └── file-processor.js               # File validation and processing
├── config/
│   ├── phases.json                     # 5-phase project configuration
│   ├── opportunities.json              # Sample quest opportunities
│   └── file-types.json                 # File type reward mappings
├── middleware/
│   └── upload.js                       # Multer upload configuration
├── package.json                        # Dependencies and scripts
└── .env.example                        # Environment variables template
```

## 🔧 Key Implementation Files Below ⬇️