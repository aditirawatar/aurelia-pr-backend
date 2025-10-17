Aurelia PR App - Database Setup
Overview
A hybrid database system for an AI-powered PR management application with tiered subscriptions (Starter, Pro, Elite).

Database Architecture
PostgreSQL: Structured data (users, subscriptions, transactions)

MongoDB: Unstructured AI data (brand personas, crisis simulations, analytics, influencer match)

Features Implemented:
    PostgreSQL Models
        Users with role-based access (Admin/User)
        SubscriptionFeatures with tier-based limits
        PressReleases with version control
        MonitoringAlerts with sentiment tracking
        AuditLogs for security compliance
        UserActivities for behavior analytics

    MongoDB Collections
        BrandPersonas - AI-generated brand voices
        CrisisSimulations - AI crisis scenarios
        InfluencerMatches - AI-recommended influencers
        ReputationAnalytics - Real-time sentiment data

Tech Stack
    -PostgreSQL: Prisma ORM with TypeScript
    -MongoDB: Mongoose ODM with TypeScript
    -Containerization: Docker & Docker Compose
    -Environment: Node.js with TypeScript

Development Setup


Start Databases:
    bash
    docker-compose up -d

Install Dependencies:
    bash
    npm install

Generate Prisma Client:
    bash
    npx prisma generate
    
Run Migrations:
    bash
    npx prisma migrate dev

Seed Data:
    bash
    npm run seed

Test Connections:
    bash
    npx ts-node src/utils/testMongoConnection.ts


Key Features
🔐 Row-level security
⚡ Performance indexing
🗑️ Soft delete implementation
📊 Real-time analytics ready
🤖 ML/AI integration prepared

Status
✅ Database layer complete - Ready for authentication and Real-time Pipelines integeration.