# 🚀 Smart Mirror Fleet Management - Phase 2 Development Prompt

Use this prompt to continue development in your next session with Claude/Cursor.

---

## Context

We've built an MVP Smart Mirror fleet management system with:
- ✅ FastAPI + GraphQL backend (running on Docker)
- ✅ React web app with mobile-first UI
- ✅ Demo authentication (no real OIDC yet)
- ✅ Device fleet management screens
- ✅ Team management UI
- ✅ Basic GraphQL queries working

**Current Status**: Demo mode working locally. Backend on `localhost:4000`, web app on `localhost:3000`.

---

## 🎯 Phase 2 Goal: Production-Ready Authentication & Billing

**Implement the following in priority order:**

### Priority 1: Real Authentication with Auth0

Replace demo login with production OAuth2/OIDC:

1. **Auth0 Setup**:
   - Create Auth0 account (free tier)
   - Create application (Single Page Application)
   - Configure callback URL: `http://localhost:3000/callback`
   - Note the Domain, Client ID, and Audience

2. **Backend Changes**:
   - Update `backend/.env` with real Auth0 credentials:
     ```
     OIDC_ISSUER=https://YOUR_TENANT.auth0.com/
     OIDC_AUDIENCE=https://api.smartmirror.com
     OIDC_JWKS_URI=https://YOUR_TENANT.auth0.com/.well-known/jwks.json
     ```
   - Remove demo mode fallbacks in `backend/app/graphql/resolvers/query.py`
   - Re-enable authentication requirements (tenant_id checks)
   - Test JWT validation works

3. **Frontend Changes**:
   - Install `@auth0/auth0-react`
   - Wrap app in `<Auth0Provider>`
   - Replace demo login in `web/src/pages/auth/Login.tsx` with Auth0 login button
   - Implement callback route to handle Auth0 redirect
   - Store JWT token in localStorage
   - Update Apollo Client to send token in Authorization header
   - Test login/logout flow

4. **User Linking**:
   - When user logs in, check if user exists in database (by oidc_sub)
   - If not exists, redirect to onboarding wizard
   - If exists, load user data and redirect to dashboard

**Acceptance Criteria**:
- [ ] User can sign up with email/password via Auth0
- [ ] User can sign in with Google (if enabled in Auth0)
- [ ] JWT token is validated by backend
- [ ] GraphQL queries require authentication
- [ ] Token auto-refreshes before expiry
- [ ] Logout clears tokens and redirects to login

---

### Priority 2: Tenant Onboarding Wizard

Build the complete onboarding flow for new tenants:

1. **Backend Mutations**:
   ```graphql
   mutation CompleteOnboarding($input: OnboardingInput!) {
     completeOnboarding(input: $input) {
       success
       tenant { id businessName }
       user { id role }
       errors { code message }
     }
   }
   ```

2. **Frontend Wizard** (`web/src/pages/auth/OnboardingWizard.tsx`):
   - **Step 1**: Business profile (name, type, logo upload)
   - **Step 2**: First location (address, phone, timezone)
   - **Step 3**: Plan selection (Starter/Pro/Enterprise)
   - **Step 4**: Payment setup (Stripe Elements - can be placeholder for now)
   - Progress indicator (1/4, 2/4, etc.)
   - "Back" and "Continue" buttons
   - Form validation with Zod

3. **Implementation Flow**:
   - After Auth0 login, check if user has `onboarding_completed: false`
   - If false, redirect to `/onboarding`
   - On completion, create:
     - Tenant record
     - Location record
     - Associate user with tenant as Owner
     - Mark `onboarding_completed: true`
   - Redirect to dashboard

**Acceptance Criteria**:
- [ ] New user completes 4-step onboarding
- [ ] Tenant and location are created in database
- [ ] User is marked as Owner role
- [ ] Logo upload works (save to S3 or temp storage)
- [ ] Validation prevents skipping required fields
- [ ] User can go back to previous steps

---

### Priority 3: Stripe Subscription Integration

Implement subscription plans and payment processing:

1. **Stripe Account Setup**:
   - Create Stripe account (test mode)
   - Create 3 products:
     - Starter ($29/mo, 1 device)
     - Pro ($99/mo, 5 devices)
     - Enterprise ($299/mo, 25 devices)
   - Copy Price IDs to environment variables
   - Set up webhook endpoint: `https://YOUR_DOMAIN/api/stripe/webhook`

2. **Backend Implementation**:
   - Create `backend/app/services/billing_service.py`:
     - `create_subscription(tenant_id, plan, payment_method_id)`
     - `update_subscription(tenant_id, new_plan)`
     - `cancel_subscription(tenant_id)`
     - `get_invoices(tenant_id)`
   - Create webhook handler in `backend/app/api/webhooks.py`:
     - Handle subscription.updated
     - Handle invoice.payment_succeeded
     - Handle invoice.payment_failed
     - Update database on each event
   - Add Celery tasks for async processing

3. **Frontend Implementation**:
   - Install `@stripe/stripe-js` and `@stripe/react-stripe-js`
   - Build billing dashboard (`web/src/pages/billing/Subscription.tsx`):
     - Current plan card with usage
     - Upgrade/downgrade buttons
     - Payment method management (Stripe Elements modal)
     - Invoice history table
     - Cancel subscription button
   - Show device limit on device pairing screen
   - Block pairing if limit reached, show upgrade CTA

4. **Testing**:
   - Use Stripe test cards: `4242 4242 4242 4242`
   - Test subscription creation
   - Test webhook events (use Stripe CLI)
   - Test plan upgrades/downgrades
   - Test payment failures

**Acceptance Criteria**:
- [ ] User can choose plan during onboarding
- [ ] Stripe customer and subscription are created
- [ ] Payment method is saved
- [ ] Webhooks update database correctly
- [ ] User can upgrade/downgrade plan
- [ ] Device limit is enforced
- [ ] Invoice history displays correctly
- [ ] Payment failures trigger alerts

---

### Priority 4: Email Notifications

Implement transactional emails for key events:

1. **SendGrid Setup**:
   - Create SendGrid account (free tier: 100 emails/day)
   - Verify sender email
   - Create dynamic templates for:
     - Welcome email
     - Employee invitation
     - Payment failed
     - Trial ending soon
     - Device offline alert

2. **Backend Email Service** (`backend/app/services/email_service.py`):
   - Implement send methods for each template
   - Queue emails via Celery (don't block requests)
   - Handle failures gracefully (retry 3x)
   - Log all sent emails

3. **Trigger Points**:
   - Onboarding complete → Welcome email
   - Employee invited → Invitation email with magic link
   - Device offline > 1 hour → Alert to owner
   - Payment fails → Alert with update payment link
   - 3 days before trial ends → Reminder email

**Acceptance Criteria**:
- [ ] All email templates created and tested
- [ ] Emails send successfully (check spam folder)
- [ ] Emails are queued async (don't slow down API)
- [ ] Failed sends are retried
- [ ] Unsubscribe links work (for marketing emails)

---

## 🔧 Technical Requirements

### Backend Requirements:
- Python 3.11+
- All existing code in `backend/` folder
- MongoDB Atlas or local MongoDB
- Redis for Celery
- Docker Compose working

### Frontend Requirements:
- React 18 + TypeScript + Vite
- All existing code in `web/` folder
- Material-UI components
- Apollo Client configured

### Third-Party Services Needed:
1. **Auth0**: Free tier (sign up at auth0.com)
2. **Stripe**: Test mode (sign up at stripe.com)
3. **SendGrid**: Free tier (sign up at sendgrid.com)
4. **AWS S3**: For logo uploads (optional, can use placeholder URLs)

---

## 📝 Development Approach

For each priority:

1. **Backend First**: Implement GraphQL mutations, services, tests
2. **Frontend Second**: Build UI, forms, connect to backend
3. **Integration Test**: Test complete flow end-to-end
4. **Document**: Update README with setup instructions

---

## 🎬 Starting Phase 2 Development

**When you're ready to begin, use this prompt:**

```
I'm continuing development on the Smart Mirror Fleet Management system. 

Current status:
- Backend API running on Docker (FastAPI + GraphQL + MongoDB)
- Web app with demo authentication works
- Files in: backend/ and web/ folders

Next phase goal: Implement production authentication with Auth0, tenant onboarding wizard, and Stripe subscription billing.

Please implement Priority 1 (Real Authentication with Auth0):
1. Update backend to require real JWT tokens
2. Integrate Auth0 in the web frontend
3. Replace demo login with Auth0 login
4. Test complete auth flow

I have Auth0 credentials ready:
- Domain: [YOUR_DOMAIN]
- Client ID: [YOUR_CLIENT_ID]
- Audience: [YOUR_AUDIENCE]

Start with updating the backend authentication to remove demo mode and require real tokens.
```

---

## 📚 Additional Features (Phase 3+)

**Future Enhancements** (after core billing is complete):

- Device groups/tags for organization
- Bulk device operations (update 10 at once)
- Advanced analytics dashboard (Charts.js/Recharts)
- Push notifications (FCM for web)
- Audit log viewer (compliance)
- Device firmware update management
- Portfolio photo management (if mirrors capture photos)
- Multi-language support (i18n)
- White-label option for franchise customers
- Mobile app version (React Native - already architected)
- Admin super-user panel for support team

---

**You now have everything you need to take this to production! 🎉**

The foundation is solid, the architecture is scalable, and this plan will guide you through production readiness step by step.
