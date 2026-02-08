# Smart Mirror Fleet Management - Phase 2 Complete

A production-ready fleet management system for Smart Mirror devices with Auth0 authentication, tenant onboarding, Stripe billing, and email notifications.

## 🎯 Phase 2 Features

### ✅ Completed Features

- **Authentication (Auth0)**
  - OAuth2/OIDC integration
  - Google OAuth support
  - JWT token validation
  - Automatic user creation on first login
  - Secure logout with session cleanup

- **Tenant Onboarding**
  - 4-step onboarding wizard
  - Business profile setup
  - First location creation
  - Plan selection (Starter/Pro/Enterprise)
  - Automatic tenant and location creation

- **Billing (Stripe)**
  - Subscription management
  - Plan upgrades/downgrades
  - Payment method handling
  - Invoice history
  - Device limit enforcement
  - Webhook integration for real-time updates

- **Email Notifications (SendGrid)**
  - Welcome email
  - Employee invitation
  - Payment failed alert
  - Device offline notification
  - Trial ending reminder
  - Async delivery via Celery
  - Retry logic with exponential backoff

- **Background Tasks (Celery)**
  - Scheduled device monitoring
  - Automated email delivery
  - Webhook event processing

## 📁 Project Structure

```
mirror/
├── backend/                    # FastAPI + GraphQL API
│   ├── app/
│   │   ├── api/               # REST endpoints (devices, webhooks)
│   │   ├── db/                # MongoDB repositories
│   │   ├── graphql/           # GraphQL schema & resolvers
│   │   ├── models/            # Pydantic models
│   │   ├── services/          # Business logic
│   │   │   ├── auth_service.py
│   │   │   ├── billing_service.py
│   │   │   ├── email_service.py
│   │   │   └── onboarding_service.py
│   │   ├── tasks/             # Celery tasks
│   │   │   ├── billing_webhooks.py
│   │   │   ├── email_tasks.py
│   │   │   └── device_monitoring.py
│   │   └── utils/             # JWT validation, etc.
│   ├── docker-compose.yml     # MongoDB, Redis, API, Celery
│   └── .env.example           # Environment template
├── web/                       # React web app
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── graphql/           # GraphQL queries & mutations
│   │   ├── pages/             # Route components
│   │   │   ├── auth/          # Login, Callback, OnboardingWizard
│   │   │   ├── billing/       # Subscription management
│   │   │   ├── dashboard/
│   │   │   ├── devices/
│   │   │   ├── team/
│   │   │   └── settings/
│   │   ├── stores/            # Zustand state management
│   │   └── types/             # TypeScript types
│   └── .env.example
├── mobile/                    # React Native app (Phase 1)
├── THIRD_PARTY_SETUP_GUIDE.md # Setup instructions
├── TESTING_GUIDE.md           # Testing procedures
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Docker & Docker Compose
- Auth0 account
- Stripe account (test mode)
- SendGrid account

### 1. Third-Party Service Setup

Follow the detailed instructions in `THIRD_PARTY_SETUP_GUIDE.md` to set up:

1. **Auth0**: Create application, configure OAuth
2. **Stripe**: Create products, set up webhooks
3. **SendGrid**: Create email templates

### 2. Backend Setup

```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
# - OIDC_ISSUER, OIDC_AUDIENCE, OIDC_JWKS_URI (from Auth0)
# - STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_ID_* (from Stripe)
# - SENDGRID_API_KEY, SENDGRID_TEMPLATE_* (from SendGrid)

# Start all services with Docker Compose
docker compose up

# Services will be available at:
# - API: http://localhost:4000
# - GraphQL Playground: http://localhost:4000/graphql
# - MongoDB: localhost:27017
# - Redis: localhost:6379
```

### 3. Frontend Setup

```bash
cd web

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your Auth0 credentials
# VITE_OIDC_ISSUER=your-tenant.auth0.com
# VITE_OIDC_CLIENT_ID=your_client_id
# VITE_OIDC_AUDIENCE=https://api.smartmirror.com

# Start development server
npm run dev

# App will be available at http://localhost:3000
```

### 4. Stripe Webhook Setup (Local Development)

```bash
# Install Stripe CLI
# Windows: scoop install stripe
# Mac: brew install stripe/stripe-cli/stripe
# Linux: Download from https://stripe.com/docs/stripe-cli

# Login to Stripe
stripe login

# Forward webhooks to local backend
stripe listen --forward-to localhost:4000/api/stripe/webhook

# Copy the webhook signing secret to backend/.env
# STRIPE_WEBHOOK_SECRET=whsec_...
```

## 📖 Testing

Comprehensive testing instructions are available in `TESTING_GUIDE.md`.

### Quick Test

1. Navigate to `http://localhost:3000/login`
2. Click "Sign In with Auth0"
3. Sign up with a new email
4. Complete the 4-step onboarding wizard
5. Explore the dashboard, billing, and device management

### Test Flows Covered

- ✅ Auth0 sign-up/sign-in
- ✅ Google OAuth
- ✅ Token refresh
- ✅ Onboarding wizard
- ✅ Subscription management
- ✅ Stripe webhooks
- ✅ Email delivery
- ✅ Scheduled tasks

## 🔧 Development

### Backend

```bash
cd backend

# Run without Docker (requires MongoDB and Redis)
poetry install
poetry shell
uvicorn app.main:app --reload --port 4000

# Run tests
pytest

# Run Celery worker
celery -A app.tasks.celery_app worker --loglevel=info

# Run Celery beat (scheduled tasks)
celery -A app.tasks.celery_app beat --loglevel=info
```

### Frontend

```bash
cd web

# Development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```

## 🌐 API Documentation

### GraphQL Schema

Available at `http://localhost:4000/graphql` when backend is running.

Key mutations:
- `completeOnboarding`: Complete tenant onboarding
- `createSubscription`: Create Stripe subscription
- `updateSubscription`: Change subscription plan
- `cancelSubscription`: Cancel at period end

Key queries:
- `viewer`: Current authenticated user
- `tenant`: Current tenant details
- `subscription`: Billing subscription info
- `invoices`: Invoice history

### REST Endpoints

- `POST /api/stripe/webhook`: Stripe webhook handler
- `GET /health`: Health check
- `POST /api/devices/register`: Device registration (Phase 1)

## 🔐 Security

- JWT token validation on all protected routes
- Auth0 JWKS for public key verification
- Stripe webhook signature verification
- Role-based access control (Owner, Manager, Staff)
- Tenant isolation (users can only access their tenant's data)

## 🏗️ Architecture

### Authentication Flow

```
User → Auth0 Login → Callback → JWT Token → Backend Validation → GraphQL Context
```

### Onboarding Flow

```
New User → Auth0 → First Login → Onboarding Wizard → Create Tenant → Dashboard
```

### Billing Flow

```
User → Select Plan → Stripe API → Create Subscription → Webhook → Update DB → Email
```

### Email Flow

```
Event Trigger → Celery Task → SendGrid API → Email Delivery (with retry)
```

## 📊 Monitoring

### Backend Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f smart-mirror-api
docker compose logs -f smart-mirror-celery
```

### Stripe Events

- Dashboard: https://dashboard.stripe.com/test/logs
- Webhook deliveries: https://dashboard.stripe.com/test/webhooks

### SendGrid Activity

- Dashboard: https://app.sendgrid.com/email_activity

## 🚢 Deployment

### Backend

1. Build Docker image:
   ```bash
   docker build -t smart-mirror-api:latest .
   ```

2. Push to registry (Docker Hub, ECR, etc.)

3. Deploy with environment variables:
   - Set production Auth0, Stripe, SendGrid credentials
   - Update `WEB_URL` to production domain
   - Enable HTTPS
   - Set up webhook endpoints with HTTPS

4. Run migrations/indexes:
   ```bash
   docker exec smart-mirror-api python -c "from app.db.mongodb import mongodb; import asyncio; asyncio.run(mongodb.create_indexes())"
   ```

### Frontend

1. Build production bundle:
   ```bash
   npm run build
   ```

2. Deploy `dist/` folder to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Your hosting provider

3. Update Auth0 callback URLs with production domain

4. Update environment variables in hosting platform

## 🔄 Phase 3 Features (Next)

- Advanced analytics dashboard
- Device groups and tags
- Bulk device operations
- Push notifications (FCM)
- Audit log viewer
- Device firmware management
- Multi-language support (i18n)
- Mobile app enhancements

## 📝 License

Proprietary - All rights reserved

## 👥 Contributors

- Phase 1: MVP with device management
- Phase 2: Auth0, onboarding, billing, emails

## 🆘 Support

For issues or questions:

1. Check `TESTING_GUIDE.md` for troubleshooting
2. Review backend logs
3. Check Auth0, Stripe, SendGrid dashboards
4. Refer to API documentation

## 📚 Additional Resources

- [Auth0 Documentation](https://auth0.com/docs)
- [Stripe Documentation](https://stripe.com/docs)
- [SendGrid Documentation](https://docs.sendgrid.com)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [React Documentation](https://react.dev)
- [Celery Documentation](https://docs.celeryq.dev)
