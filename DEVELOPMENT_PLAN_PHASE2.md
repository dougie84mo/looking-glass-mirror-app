# Smart Mirror Fleet Management - Phase 2 Development Plan
## From MVP Demo to Production-Ready SaaS Platform

---

## 📋 Current Status (Phase 1 - Completed)

### ✅ What's Working:
- **Backend API**: FastAPI + GraphQL + MongoDB running in Docker
- **Web Application**: React + Material-UI with mobile-first design
- **Core Features**:
  - Demo authentication (no real OIDC)
  - Device registration endpoint (REST API for devices)
  - Device fleet list with real-time data
  - Device details with health metrics
  - Team member management UI
  - GraphQL queries fetching from database
  - Demo mode allowing unauthenticated access

### 🎯 What's Missing (Moving to Production):
- Real authentication (OAuth2/OIDC)
- Tenant onboarding workflow
- Subscription plans and billing
- Payment processing (Stripe)
- Role-based permissions (enforced)
- Email notifications
- Data security hardening
- Production deployment strategy

---

## 🚀 Phase 2: Production Authentication & Onboarding

**Goal**: Replace demo mode with real OAuth2 authentication and implement proper tenant onboarding.

### 2.1 Authentication System

#### Auth0 Integration (Recommended)
```yaml
Features:
  - OAuth2/OIDC provider
  - Social login (Google, Microsoft, Apple)
  - MFA support
  - User management dashboard
  - Free tier: 7,000 active users

Implementation:
  Backend:
    - Configure Auth0 application
    - Update OIDC_ISSUER, OIDC_AUDIENCE in .env
    - Enable JWT validation (already coded, needs config)
    - Remove demo mode fallbacks in query.py
  
  Frontend:
    - Install @auth0/auth0-react
    - Replace demo login with Auth0Provider
    - Implement callback route
    - Handle token refresh
    - Store tokens securely in localStorage
```

#### Auth Flow:
```
1. User clicks "Sign In"
2. Redirect to Auth0 login page
3. User authenticates (email/password or social)
4. Auth0 redirects back with authorization code
5. Exchange code for JWT tokens (access + refresh)
6. Store tokens in browser
7. Attach Bearer token to all GraphQL requests
8. Backend validates JWT and loads user
```

#### User States:
- **New User (First Time)**: Redirect to onboarding wizard
- **Existing User (No Tenant)**: Redirect to join/create tenant flow
- **Existing User (Has Tenant)**: Redirect to dashboard

### 2.2 Tenant Onboarding Wizard

#### Flow:
```
Step 1: Business Profile
  - Business name (required)
  - Business type: Barber / Salon / Spa (dropdown)
  - Logo upload (optional, to Cloudinary/S3)
  - Industry: [Hair Care, Beauty, Wellness, Other]
  
Step 2: First Location
  - Location name (e.g., "Downtown Store")
  - Address (street, city, state, zip)
  - Phone number (formatted: (555) 123-4567)
  - Timezone (auto-detect or select)
  - Operating hours (optional)

Step 3: Choose Plan
  - Starter ($29/mo - 1 device)
  - Pro ($99/mo - 5 devices)
  - Enterprise ($299/mo - 25 devices)
  - Display features comparison table
  - "Start 14-day free trial" button

Step 4: Payment Setup
  - Stripe Elements for credit card
  - Name on card
  - Billing address (same as business or different)
  - Terms of service checkbox
  - "Complete Setup" button

Step 5: Confirmation
  - "Your account is ready!"
  - Quick tour highlights
  - "Pair your first device" CTA
  - "Invite team members" CTA
```

#### Backend Implementation:
```graphql
mutation CompleteOnboarding($input: OnboardingInput!) {
  completeOnboarding(input: $input) {
    success
    tenant {
      id
      businessName
      plan
      trialEndsAt
    }
    stripeCustomerId
    errors { code message }
  }
}

input OnboardingInput {
  businessName: String!
  businessType: BusinessType!
  logoUrl: String
  
  locationName: String!
  address: AddressInput!
  phoneNumber: String!
  
  plan: SubscriptionPlan!
  paymentMethodId: String!  # From Stripe Elements
}
```

### 2.3 Database Schema Updates

```python
# New fields for User model
class User:
    onboarding_completed: bool = False
    onboarded_at: Optional[datetime] = None
    terms_accepted_at: Optional[datetime] = None

# New fields for Tenant model
class Tenant:
    stripe_customer_id: Optional[str] = None
    trial_ends_at: Optional[datetime] = None
    is_trial: bool = True
    
# New Subscription model (already defined)
class Subscription:
    trial_ends_at: Optional[datetime]
    trial_days_remaining: int
```

---

## 💳 Phase 3: Subscription & Billing System

**Goal**: Implement Stripe integration for subscription management and payments.

### 3.1 Stripe Setup

#### Account Configuration:
```yaml
Create Stripe Account:
  - Test mode for development
  - Add business details
  - Create webhook endpoint
  - Note: Use test keys (pk_test_..., sk_test_...)

Products & Prices:
  Starter Plan:
    - Price: $29/month
    - Device limit: 1
    - Features: Basic support, core features
  
  Pro Plan:
    - Price: $99/month  
    - Device limit: 5
    - Features: Priority support, analytics, bulk operations
  
  Enterprise Plan:
    - Price: $299/month
    - Device limit: 25
    - Features: Dedicated support, SSO, custom integrations
```

#### Environment Variables:
```bash
# Add to backend/.env
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Stripe Product IDs
STRIPE_STARTER_PRICE_ID=price_1ABC...
STRIPE_PRO_PRICE_ID=price_2DEF...
STRIPE_ENTERPRISE_PRICE_ID=price_3GHI...

# Add to web/.env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

### 3.2 Subscription Flow

#### Creating Subscription:
```python
# backend/app/services/billing_service.py

async def create_subscription(
    tenant_id: str,
    plan: str,
    payment_method_id: str
) -> dict:
    """
    Create Stripe customer and subscription.
    
    Steps:
    1. Create Stripe customer
    2. Attach payment method
    3. Create subscription with 14-day trial
    4. Store subscription in database
    5. Update tenant with customer ID
    """
    tenant = await tenant_repo.find_by_id(tenant_id)
    
    # Create Stripe customer
    customer = stripe.Customer.create(
        email=tenant["owner_email"],
        name=tenant["business_name"],
        payment_method=payment_method_id,
        invoice_settings={"default_payment_method": payment_method_id}
    )
    
    # Create subscription with trial
    subscription = stripe.Subscription.create(
        customer=customer.id,
        items=[{"price": get_price_id(plan)}],
        trial_period_days=14,
        metadata={"tenant_id": tenant_id}
    )
    
    # Save to database
    await subscription_repo.create({
        "tenant_id": tenant_id,
        "stripe_customer_id": customer.id,
        "stripe_subscription_id": subscription.id,
        "plan": plan,
        "status": "trialing",
        "trial_ends_at": datetime.fromtimestamp(subscription.trial_end)
    })
    
    return subscription
```

#### Webhook Handler:
```python
# backend/app/api/webhooks.py

@router.post("/stripe/webhook")
async def stripe_webhook(request: Request):
    """
    Handle Stripe webhook events.
    
    Events to handle:
    - customer.subscription.updated
    - customer.subscription.deleted
    - invoice.payment_succeeded
    - invoice.payment_failed
    - customer.subscription.trial_will_end (3 days before)
    """
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    event = stripe.Webhook.construct_event(
        payload, sig_header, settings.stripe_webhook_secret
    )
    
    if event.type == "customer.subscription.updated":
        await handle_subscription_updated(event.data.object)
    
    elif event.type == "invoice.payment_failed":
        await handle_payment_failed(event.data.object)
        # Send email notification
        # Update subscription status to "past_due"
        # Optionally restrict access after grace period
    
    return {"status": "success"}
```

### 3.3 Billing Dashboard (Web)

#### Subscription Screen Features:
```typescript
// web/src/pages/billing/Subscription.tsx

Features:
  Current Plan Section:
    - Plan name with badge (TRIAL / ACTIVE / PAST DUE)
    - Device usage: "3 / 5 devices used"
    - Billing cycle: "Next payment: $99 on Feb 15, 2026"
    - Trial countdown: "14 days left in trial"
  
  Plan Upgrade/Downgrade:
    - Show all plans with current highlighted
    - Compare features
    - "Upgrade" or "Downgrade" buttons
    - Proration calculation preview
  
  Payment Method:
    - Last 4 digits of card
    - Expiration date
    - "Update payment method" button (Stripe Elements modal)
  
  Billing History:
    - Table: Date | Amount | Status | Invoice PDF
    - Filter: Last 6 months / 1 year / All time
    - Export to CSV
  
  Cancel Subscription:
    - "Cancel subscription" link (bottom)
    - Confirmation modal with survey
    - Option: Cancel immediately vs. at period end
```

#### Upgrade Flow:
```typescript
const handleUpgrade = async (newPlan: string) => {
  const [updateSubscription, { loading }] = useMutation(UPDATE_SUBSCRIPTION)
  
  // Show proration preview
  const preview = await getProrationPreview(newPlan)
  // "You'll be charged $70 today (prorated)"
  
  if (confirm) {
    await updateSubscription({ variables: { plan: newPlan } })
    // Backend calls Stripe API to update subscription
    // User is charged prorated amount immediately
    // Device limit updated in database
  }
}
```

### 3.4 Usage Enforcement

```python
# Backend: Enforce device limits

@mutation.field("claimDevice")
async def resolve_claim_device(input: dict):
    # Check device count vs. subscription limit
    device_count = await device_repo.count_by_tenant(tenant_id)
    subscription = await subscription_repo.find_by_tenant(tenant_id)
    
    if device_count >= subscription["device_limit"]:
        return {
            "success": False,
            "errors": [{
                "code": "DEVICE_LIMIT_REACHED",
                "message": f"You've reached your plan limit of {subscription['device_limit']} devices. Upgrade to add more."
            }]
        }
    
    # Proceed with pairing...
```

---

## 📧 Phase 4: Email Notifications & Communications

**Goal**: Implement transactional emails for critical events.

### 4.1 Email Service Setup

#### SendGrid Integration:
```bash
# backend/.env
SENDGRID_API_KEY=SG.your_api_key
FROM_EMAIL=noreply@smartmirror.com
FROM_NAME="Smart Mirror Fleet"
```

#### Email Templates (SendGrid Dynamic Templates):
```yaml
Welcome Email:
  Trigger: After onboarding completion
  Content: 
    - Welcome message
    - Quick start guide
    - Link to pair first device
    - Link to invite team members

Device Paired:
  Trigger: Device successfully paired
  To: Owner + Managers at location
  Content:
    - Device name and ID
    - Location
    - "View device" button

Device Offline Alert:
  Trigger: Device offline > 1 hour
  To: Owner + Managers
  Content:
    - Device name and location
    - Last seen timestamp
    - Troubleshooting tips
    - "View device status" button

Payment Failed:
  Trigger: Stripe invoice.payment_failed webhook
  To: Owner only
  Content:
    - Amount and date
    - Reason for failure
    - "Update payment method" button
    - Grace period notice (3 days)

Trial Ending Soon:
  Trigger: 3 days before trial ends
  To: Owner
  Content:
    - Trial end date
    - Plan details and pricing
    - "Add payment method" button
    - Features you'll keep

Subscription Renewed:
  Trigger: Successful payment
  To: Owner
  Content:
    - Receipt with amount
    - Next billing date
    - "Download invoice" link

Team Invitation:
  Trigger: Owner invites employee
  To: Invited email
  Content:
    - Invitation from [Business Name]
    - Role description
    - "Accept Invitation" button (magic link)
    - Expires in 7 days
```

### 4.2 Email Service Implementation

```python
# backend/app/services/email_service.py

import sendgrid
from sendgrid.helpers.mail import Mail

class EmailService:
    def __init__(self):
        self.sg = sendgrid.SendGridAPIClient(settings.sendgrid_api_key)
    
    async def send_welcome_email(self, user: dict, tenant: dict):
        """Send welcome email after onboarding."""
        message = Mail(
            from_email=(settings.from_email, settings.from_name),
            to_emails=user["email"]
        )
        message.template_id = "d-welcome_template_id"
        message.dynamic_template_data = {
            "user_name": user["name"],
            "business_name": tenant["business_name"],
            "dashboard_url": f"{settings.app_url}/dashboard",
            "pair_device_url": f"{settings.app_url}/devices/pair"
        }
        
        await self.sg.send(message)
    
    async def send_device_offline_alert(self, device: dict, recipients: list):
        """Alert when device goes offline."""
        # Implementation...
    
    async def send_payment_failed_alert(self, tenant: dict, invoice: dict):
        """Alert when payment fails."""
        # Implementation...
```

---

## 🔐 Phase 5: Security Hardening

**Goal**: Secure the application for production use.

### 5.1 Backend Security

```yaml
Authentication:
  - Remove demo mode fallbacks ✅
  - Enforce JWT validation on all queries
  - Implement token refresh flow
  - Add rate limiting (100 req/min per user)
  - Log failed auth attempts

Authorization:
  - Enforce RBAC on all mutations
  - Tenant data isolation (verify on every query)
  - Location-based access control
  - API key authentication for devices

Input Validation:
  - Validate all GraphQL inputs (already using Pydantic)
  - Sanitize strings (remove control characters)
  - File upload validation (logo: max 5MB, PNG/JPG only)
  - SQL injection: N/A (using MongoDB)
  - XSS prevention: GraphQL auto-escapes

Data Protection:
  - Encrypt sensitive data at rest (Stripe customer IDs)
  - Use HTTPS only in production
  - Secure cookie settings (httpOnly, secure, sameSite)
  - Database backups (daily, retain 30 days)
  - Audit logs for sensitive operations

Environment Variables:
  - Never commit .env files
  - Use secrets manager (AWS Secrets Manager / HashiCorp Vault)
  - Rotate keys quarterly
  - Different keys per environment (dev/staging/prod)
```

### 5.2 Frontend Security

```yaml
Token Management:
  - Store in httpOnly cookies (not localStorage)
  - Implement token refresh (30 min before expiry)
  - Clear tokens on logout
  - Handle token expiration gracefully

Content Security:
  - Implement CSP headers
  - CORS configuration (whitelist domains)
  - Prevent clickjacking (X-Frame-Options)
  - XSS protection headers

Error Handling:
  - Don't expose stack traces to users
  - Log errors to Sentry
  - Generic error messages (don't leak info)
```

---

## 📊 Phase 6: Analytics & Monitoring

**Goal**: Track usage, performance, and business metrics.

### 6.1 Application Monitoring

```yaml
Error Tracking (Sentry):
  Backend:
    - Python SDK integration
    - Capture exceptions with context
    - Performance monitoring (slow queries)
  
  Frontend:
    - React SDK integration
    - Capture JavaScript errors
    - Session replay for bug reproduction

Application Performance (Grafana):
  Metrics:
    - API response times (p50, p95, p99)
    - GraphQL query performance
    - Database query times
    - WebSocket connection count
    - Device health check latency
  
  Alerts:
    - API error rate > 1%
    - Response time > 2s
    - Database CPU > 80%
    - Device offline rate > 10%

Logs (CloudWatch / Elasticsearch):
  - Structured JSON logs
  - Correlation IDs across services
  - Log levels: DEBUG, INFO, WARNING, ERROR
  - Retention: 90 days
```

### 6.2 Business Analytics

```yaml
Key Metrics:
  User Metrics:
    - New signups per day/week/month
    - Trial conversion rate
    - Churn rate (monthly)
    - MRR (Monthly Recurring Revenue)
    - Customer LTV (Lifetime Value)
  
  Device Metrics:
    - Devices paired per tenant (avg)
    - Device online percentage
    - Device pairing success rate
    - Average device uptime
  
  Feature Usage:
    - Commands issued per day
    - Team invites sent
    - Settings changes
    - Most used features

Dashboard:
  - Admin dashboard for internal use
  - Charts: Line, bar, pie
  - Date range selector
  - Export to CSV
  - Cohort analysis
```

---

## 🚢 Phase 7: Production Deployment

**Goal**: Deploy to production infrastructure.

### 7.1 Infrastructure (AWS Recommended)

```yaml
Architecture:
  Load Balancer (ALB):
    - HTTPS termination
    - SSL certificate (ACM)
    - Route traffic to ECS

  Compute (ECS Fargate):
    - API containers (2+ for redundancy)
    - Auto-scaling (CPU > 70%)
    - Rolling deployments (zero downtime)
  
  Database:
    - MongoDB Atlas (M10 or higher)
    - Replica set (3 nodes)
    - Automated backups
    - Point-in-time recovery
  
  Cache:
    - ElastiCache Redis (cache.t3.medium)
    - Session storage
    - GraphQL query caching
  
  Storage:
    - S3 bucket for logos/images
    - CloudFront CDN
    - Lifecycle policies (delete old logs)
  
  DNS:
    - Route 53 hosted zone
    - A record: api.smartmirror.com → ALB
    - A record: app.smartmirror.com → CloudFront

Environment Variables:
  - AWS Systems Manager Parameter Store
  - Separate params for dev/staging/prod
  - Auto-rotation for secrets
```

### 7.2 CI/CD Pipeline

```yaml
GitHub Actions Workflow:

  On Pull Request:
    - Run linters (backend: ruff, frontend: eslint)
    - Run type checkers (mypy, tsc)
    - Run unit tests
    - Build Docker images
    - Run E2E tests (Playwright)
  
  On Merge to Main:
    - Build production Docker images
    - Push to ECR (Elastic Container Registry)
    - Deploy to staging environment
    - Run smoke tests
    - Manual approval required for production
    - Deploy to production (rolling update)
    - Run post-deployment health checks
    - Rollback if health checks fail

Deployment Strategy:
  - Blue/Green deployments for major releases
  - Rolling updates for minor changes
  - Feature flags for gradual rollouts
  - Canary deployments (10% → 50% → 100%)
```

### 7.3 Domain Setup

```yaml
Domains:
  Main App: app.smartmirror.com
  API: api.smartmirror.com
  Marketing Site: smartmirror.com
  Documentation: docs.smartmirror.com

SSL Certificates:
  - AWS Certificate Manager (free)
  - Auto-renewal
  - Wildcard cert: *.smartmirror.com

DNS Records:
  app.smartmirror.com → CloudFront (web app)
  api.smartmirror.com → ALB (backend API)
  smartmirror.com → Marketing site host
```

---

## ✅ Phase 8: Testing & Quality Assurance

**Goal**: Ensure production readiness through comprehensive testing.

### 8.1 Test Coverage

```yaml
Backend Tests (Pytest):
  Unit Tests (Target: 80% coverage):
    - Services (billing, auth, permissions)
    - Repositories (CRUD operations)
    - Utilities (encryption, validation)
  
  Integration Tests:
    - GraphQL resolvers (with test database)
    - WebSocket connections
    - Stripe webhook handlers
    - Email sending
  
  E2E Tests:
    - Device registration flow
    - Device pairing flow
    - Subscription creation
    - Payment processing

Frontend Tests (Jest + Playwright):
  Unit Tests:
    - Component rendering
    - Store mutations
    - Service functions
  
  Integration Tests:
    - GraphQL queries/mutations
    - Form submissions
    - Navigation flows
  
  E2E Tests (Playwright):
    - User signup → onboarding → dashboard
    - Pair device → view details → issue command
    - Invite employee → accept invitation
    - Upgrade subscription → payment
```

### 8.2 Manual Testing Checklist

```markdown
## Pre-Launch Checklist

### Authentication
- [ ] Sign up with email/password
- [ ] Sign up with Google
- [ ] Login works
- [ ] Logout works
- [ ] Password reset works
- [ ] Token refresh works

### Onboarding
- [ ] Complete full onboarding flow
- [ ] Upload logo (test file size limits)
- [ ] Add payment method (test mode)
- [ ] Trial period starts correctly

### Devices
- [ ] Pair device (scan QR)
- [ ] View device list
- [ ] View device details
- [ ] Issue remote commands
- [ ] Device goes offline (alert triggered)

### Billing
- [ ] View subscription details
- [ ] Upgrade plan (test proration)
- [ ] Update payment method
- [ ] Download invoice PDF
- [ ] Cancel subscription

### Team Management
- [ ] Invite employee
- [ ] Accept invitation
- [ ] Verify role permissions
- [ ] Remove employee

### Edge Cases
- [ ] Try to pair device at limit
- [ ] Payment fails (test webhook)
- [ ] Trial expires (test webhook)
- [ ] Concurrent device pairing
- [ ] Network timeout handling
```

---

## 📈 Success Metrics

```yaml
Phase 2 (Auth & Onboarding):
  - 90% of users complete onboarding
  - < 5 seconds average onboarding time per step
  - Auth0 error rate < 0.1%

Phase 3 (Billing):
  - Trial-to-paid conversion: > 20%
  - Failed payment recovery: > 50%
  - Churn rate: < 5% monthly

Phase 4 (Emails):
  - Email delivery rate: > 98%
  - Open rate: > 40%
  - Device offline alerts: < 5 min delay

Phase 5 (Security):
  - Zero security incidents
  - Penetration test: Pass
  - OWASP Top 10: All mitigated

Phase 6 (Analytics):
  - Monitoring coverage: 100% of services
  - Alert response time: < 15 minutes
  - P95 API response time: < 500ms

Phase 7 (Deployment):
  - Uptime: 99.9%
  - Deploy frequency: 2+ per week
  - Rollback time: < 5 minutes

Phase 8 (Testing):
  - Code coverage: > 80%
  - E2E test success rate: > 95%
  - Zero critical bugs in production
```

---

## 🎯 Implementation Order (Recommended)

```
Sprint 1 (2 weeks): Real Authentication
  - Auth0 setup and integration
  - Remove demo mode
  - Login/logout flows
  - Token management

Sprint 2 (2 weeks): Onboarding
  - Onboarding wizard UI
  - Backend mutations
  - Database schema updates
  - Email welcome message

Sprint 3 (2 weeks): Stripe Integration
  - Stripe account setup
  - Subscription creation
  - Payment method management
  - Webhook handlers

Sprint 4 (2 weeks): Billing Dashboard
  - Subscription screen
  - Upgrade/downgrade flows
  - Invoice history
  - Usage enforcement

Sprint 5 (1 week): Email System
  - SendGrid integration
  - Email templates
  - Notification triggers
  - Email preferences

Sprint 6 (1 week): Security Audit
  - Remove debug code
  - Input validation review
  - RBAC enforcement check
  - Penetration testing

Sprint 7 (1 week): Monitoring
  - Sentry integration
  - Grafana dashboards
  - Alert rules
  - Log aggregation

Sprint 8 (2 weeks): Deployment
  - AWS infrastructure (Terraform)
  - CI/CD pipeline
  - Production deploy
  - Post-launch monitoring

Total: ~14 weeks to production-ready SaaS
```

---

## 💰 Estimated Costs (Monthly)

```yaml
Development Phase:
  - Auth0: Free tier (up to 7K users)
  - Stripe: Free (2.9% + 30¢ per transaction)
  - SendGrid: Free tier (100 emails/day)
  - MongoDB Atlas: $57/month (M10 shared)
  - AWS Dev Environment: ~$100/month
  Total: ~$157/month

Production (Initial):
  - Auth0: $240/month (Essentials, 1000 MAU)
  - Stripe: 2.9% + 30¢ per transaction
  - SendGrid: $20/month (40K emails/month)
  - MongoDB Atlas: $250/month (M10 dedicated)
  - AWS Production: ~$500/month (ECS + RDS + misc)
  - Domain: $15/year
  - SSL: Free (AWS Certificate Manager)
  Total: ~$1,010/month

Scaling (100 customers):
  - Auth0: $1,200/month (5K MAU)
  - MongoDB: $500/month (M20)
  - AWS: $2,000/month
  Total: ~$3,700/month
```

---

## 🔗 Resources & Documentation

```yaml
Authentication:
  - Auth0 Docs: https://auth0.com/docs
  - OIDC Spec: https://openid.net/specs/openid-connect-core-1_0.html
  - JWT Best Practices: https://tools.ietf.org/html/rfc8725

Payments:
  - Stripe Docs: https://stripe.com/docs
  - Stripe React: https://stripe.com/docs/stripe-js/react
  - Subscription Lifecycle: https://stripe.com/docs/billing/subscriptions/overview

Email:
  - SendGrid API: https://docs.sendgrid.com
  - Email Best Practices: https://sendgrid.com/email-best-practices
  - Transactional Templates: https://sendgrid.com/dynamic_templates

Security:
  - OWASP Top 10: https://owasp.org/www-project-top-ten
  - GraphQL Security: https://github.com/dolevf/graphql-security-guide
  - AWS Security Best Practices: https://aws.amazon.com/security/best-practices

Deployment:
  - AWS ECS: https://docs.aws.amazon.com/ecs
  - Terraform: https://registry.terraform.io/providers/hashicorp/aws
  - GitHub Actions: https://docs.github.com/actions
```

---

## 🚨 Risks & Mitigation

```yaml
Technical Risks:
  Risk: Auth0 outage breaks login
  Mitigation: Implement fallback to email magic links

  Risk: Stripe webhook delays
  Mitigation: Polling fallback, idempotency keys

  Risk: Database performance degradation
  Mitigation: Query optimization, read replicas, caching

  Risk: WebSocket connection drops
  Mitigation: Auto-reconnect logic, heartbeat checks

Business Risks:
  Risk: Low trial conversion rate
  Mitigation: Extended trial (30 days), better onboarding

  Risk: High churn rate
  Mitigation: Exit surveys, win-back campaigns, annual plans

  Risk: Payment disputes/fraud
  Mitigation: Stripe Radar, manual review for high-value

  Risk: Support ticket volume overwhelms team
  Mitigation: Comprehensive docs, in-app help, chatbot
```

---

## 📞 Next Steps

To begin Phase 2 development:

1. **Review this plan** with stakeholders
2. **Prioritize features** (what must ship vs. nice-to-have)
3. **Set up accounts**:
   - Auth0 account
   - Stripe account (test mode)
   - SendGrid account
   - AWS account
4. **Update project board** with Phase 2 tasks
5. **Start Sprint 1**: Real Authentication

---

**Questions? Ready to start? Let's build a production-ready SaaS platform!** 🚀
