# Phase 2 Testing Guide

This guide helps you test the Auth0, onboarding, billing, and email features implemented in Phase 2.

## Prerequisites

Before testing, ensure you've completed the setup in `THIRD_PARTY_SETUP_GUIDE.md`:

- ✅ Auth0 application configured
- ✅ Stripe account with test products
- ✅ SendGrid account with templates
- ✅ Environment variables set in `.env` files

## Starting the Application

### Backend
```bash
cd backend

# Option 1: Docker Compose (recommended)
docker compose up

# Option 2: Local development
docker compose up mongodb redis -d
poetry install
poetry shell
uvicorn app.main:app --reload --port 4000
```

### Frontend
```bash
cd web
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

## Test Flows

### 1. Authentication Flow (Auth0)

#### Test: New User Sign-Up
1. Navigate to `http://localhost:3000/login`
2. Click "Sign In with Auth0"
3. Click "Sign up" on the Auth0 login form
4. Enter email and password
5. **Expected**: Redirected to `/callback`, then to `/onboarding`
6. **Verify**: 
   - Check backend logs for "User created" message
   - JWT token stored in `localStorage` (check DevTools → Application → Local Storage)
   - User document created in MongoDB with `onboarding_completed: false`

#### Test: Existing User Sign-In
1. Navigate to `http://localhost:3000/login`
2. Click "Sign In with Auth0"
3. Enter existing credentials
4. **Expected**: Redirected to `/callback`, then to `/dashboard`
5. **Verify**:
   - JWT token in `localStorage`
   - User data loaded in Zustand store

#### Test: Google OAuth (if enabled)
1. Click "Continue with Google"
2. Select Google account
3. **Expected**: Same flow as email/password
4. **Verify**: User created with `oidc_sub` starting with `google-oauth2|`

#### Test: Token Expiration & Refresh
1. Sign in successfully
2. Wait for token to expire (default: 60 minutes)
3. Make a GraphQL request
4. **Expected**: Token auto-refreshes via Auth0
5. **Verify**: New token in `localStorage`, request succeeds

#### Test: Logout
1. Click logout button in app bar
2. **Expected**: 
   - Redirected to `/login`
   - Token cleared from `localStorage`
   - Auth0 session terminated

---

### 2. Onboarding Flow

#### Test: Complete Onboarding (New User)
1. Sign up with new email
2. You should be redirected to `/onboarding`
3. **Step 1: Business Profile**
   - Enter "Test Barbershop" as business name
   - Select "Barber Shop" as type
   - (Optional) Add logo URL
   - Click "Continue"
4. **Step 2: First Location**
   - Enter location details:
     - Name: "Main Street Shop"
     - Address: "123 Main St"
     - City: "San Francisco"
     - State: "CA"
     - ZIP: "94102"
     - Phone: "(555) 123-4567"
     - Timezone: "America/Los_Angeles"
   - Click "Continue"
5. **Step 3: Plan Selection**
   - Select "Pro" plan ($99/mo, 5 devices)
   - Click "Complete Setup"
6. **Step 4: Completion**
   - See success message
   - Click "Go to Dashboard"
7. **Expected**: Redirected to `/dashboard`
8. **Verify**:
   - MongoDB: Tenant document created with `business_name: "Test Barbershop"`
   - MongoDB: Location document created with `name: "Main Street Shop"`
   - MongoDB: User document updated with `onboarding_completed: true`, `role: "owner"`
   - Check backend logs for welcome email queued
   - Check email inbox for welcome email (may be in spam)

#### Test: Form Validation
1. In Step 1, leave business name empty and click "Continue"
2. **Expected**: Error message "Please fill in all required fields"
3. Fill in required fields and proceed

#### Test: Back Navigation
1. Complete Step 1 and Step 2
2. Click "Back" button
3. **Expected**: Return to previous step with data retained
4. Click "Continue" again to proceed

---

### 3. Billing Flow (Stripe)

#### Setup: Stripe CLI for Local Webhooks
```bash
# Install Stripe CLI
stripe login

# Forward webhooks to local backend
stripe listen --forward-to localhost:4000/api/stripe/webhook

# Keep this terminal open
```

#### Test: Create Subscription (Simulated)
**Note**: Full payment flow requires Stripe Elements integration. For now, we test backend logic.

1. Sign in as a user who has completed onboarding
2. Navigate to `/billing`
3. **Expected**: See current plan (from onboarding)
4. Select a different plan (e.g., "Enterprise")
5. Click "Confirm Change"
6. **Expected**: 
   - Loading indicator
   - Success message or error
7. **Verify**:
   - MongoDB: Tenant updated with new `plan` and `device_limit`
   - Stripe Dashboard: Subscription created/updated

#### Test: Stripe Webhooks

**Test subscription.updated event:**
```bash
# In terminal with Stripe CLI running
stripe trigger customer.subscription.updated
```

**Verify**:
- Backend logs show "Received Stripe webhook: customer.subscription.updated"
- Tenant subscription data updated in MongoDB

**Test invoice.payment_failed event:**
```bash
stripe trigger invoice.payment_failed
```

**Verify**:
- Backend logs show "Payment failed for tenant X"
- Email queued (check Celery logs)
- (If SendGrid configured) Email sent to tenant owner

#### Test: Cancel Subscription
1. In `/billing`, click "Cancel Subscription"
2. Confirm in dialog
3. **Expected**: 
   - Success message
   - Chip shows "Canceling"
   - Warning message about end of period
4. **Verify**:
   - MongoDB: `subscription_cancel_at_period_end: true`
   - Stripe Dashboard: Subscription marked to cancel

#### Test: Invoice History
1. Navigate to `/billing`
2. Scroll to "Invoice History" table
3. **Expected**: 
   - If no invoices: "No invoices yet"
   - If invoices exist: List with date, amount, status, PDF link
4. Click "View PDF" on an invoice
5. **Expected**: Opens Stripe-hosted PDF in new tab

---

### 4. Email Notifications

#### Setup: Monitor Celery Worker
```bash
# In backend directory
docker compose logs -f smart-mirror-celery

# Or if running locally
celery -A app.tasks.celery_app worker --loglevel=info
```

#### Test: Welcome Email (Onboarding)
1. Complete onboarding as new user
2. **Verify**:
   - Celery logs: `send_welcome_email` task executed
   - SendGrid Dashboard: Email sent
   - Email inbox: Welcome email received (check spam)

#### Test: Invitation Email
1. Navigate to `/team/invite`
2. Enter employee details:
   - Email: test-employee@example.com
   - Name: "Test Employee"
   - Role: "Manager"
3. Click "Send Invite"
4. **Verify**:
   - Celery logs: `send_invitation_email` task executed
   - Email sent with invitation link

#### Test: Payment Failed Email
1. Trigger `invoice.payment_failed` webhook via Stripe CLI
2. **Verify**:
   - Celery logs: `send_payment_failed_email` task executed
   - Email sent to tenant owner

#### Test: Device Offline Alert (Scheduled Task)
**Note**: This requires Celery Beat running.

```bash
# Start Celery Beat
celery -A app.tasks.celery_app beat --loglevel=info
```

1. Set a device's `last_seen` to > 1 hour ago in MongoDB
2. Wait 15 minutes (or manually trigger task)
3. **Verify**:
   - Celery logs: `check_offline_devices` task executed
   - Email queued for offline device

#### Test: Email Retry Logic
1. Temporarily set invalid SendGrid API key
2. Trigger an email (e.g., complete onboarding)
3. **Verify**:
   - Celery logs show retry attempts (up to 3 times)
   - Backoff increases: 60s, 120s, 240s

---

## Common Issues & Troubleshooting

### Authentication Issues

**Issue**: "Token validation failed" in backend logs
- **Fix**: Check `OIDC_ISSUER`, `OIDC_AUDIENCE`, `OIDC_JWKS_URI` in `backend/.env`
- **Fix**: Ensure OIDC_ISSUER ends with `/`

**Issue**: CORS errors in browser console
- **Fix**: Add frontend URL to Auth0 "Allowed Origins" in dashboard
- **Fix**: Check `CORS_ORIGINS` in `backend/.env`

**Issue**: User not redirected after login
- **Fix**: Check callback URL matches Auth0 settings (`http://localhost:3000/callback`)
- **Fix**: Check browser console for errors

### Onboarding Issues

**Issue**: "Onboarding already completed" error
- **Fix**: User already onboarded. Check MongoDB `users` collection, set `onboarding_completed: false` to test again

**Issue**: GraphQL mutation fails
- **Fix**: Check backend logs for detailed error
- **Fix**: Verify MongoDB is running: `docker compose ps`

### Billing Issues

**Issue**: Webhook not received
- **Fix**: Ensure Stripe CLI is running: `stripe listen --forward-to localhost:4000/api/stripe/webhook`
- **Fix**: Check webhook signature secret matches in `.env`

**Issue**: "Stripe error: No such price"
- **Fix**: Verify price IDs in `backend/.env` match Stripe Dashboard
- **Fix**: Ensure you copied IDs from correct environment (test vs live)

**Issue**: Subscription creation fails
- **Fix**: Check Stripe API key is valid
- **Fix**: Verify customer email is valid
- **Fix**: Check backend logs for Stripe error details

### Email Issues

**Issue**: Emails not sending
- **Fix**: Verify `SENDGRID_API_KEY` in `.env`
- **Fix**: Check sender email is verified in SendGrid
- **Fix**: Check Celery worker is running: `docker compose ps`

**Issue**: Emails in spam folder
- **Solution**: Normal for free SendGrid tier. In production, verify domain for better deliverability.

**Issue**: Template variables not rendering
- **Fix**: Check template IDs match `.env` values
- **Fix**: Verify variable names in template match code (e.g., `{{name}}`)

---

## Test Data Cleanup

After testing, clean up test data:

### MongoDB
```bash
# Connect to MongoDB
docker exec -it smart-mirror-mongodb mongosh smart_mirror

# Delete test tenant
db.tenants.deleteOne({ business_name: "Test Barbershop" })

# Delete test user
db.users.deleteOne({ email: "test@example.com" })
```

### Auth0
- Delete test users in Auth0 Dashboard → User Management → Users

### Stripe
- Cancel test subscriptions in Stripe Dashboard
- Test mode data is automatically cleaned periodically

---

## Automated Testing (Future)

For CI/CD integration, consider:

1. **Unit Tests**: Test individual services and resolvers
2. **Integration Tests**: Test GraphQL mutations end-to-end
3. **E2E Tests**: Use Playwright or Cypress for UI testing

Example test structure:
```
backend/tests/
  test_auth.py
  test_onboarding.py
  test_billing.py
  test_emails.py

web/tests/
  auth.spec.ts
  onboarding.spec.ts
  billing.spec.ts
```

---

## Success Criteria

All tests pass when:

- ✅ User can sign up/sign in with Auth0
- ✅ New user completes 4-step onboarding
- ✅ Tenant, location, and user are created correctly
- ✅ Subscription can be created and updated
- ✅ Stripe webhooks update database
- ✅ Emails are sent for key events
- ✅ Celery scheduled tasks run correctly
- ✅ User can cancel subscription

---

## Next Steps

After successful testing:

1. Deploy to staging environment
2. Test with production Auth0, Stripe, SendGrid credentials
3. Enable real payment flows with Stripe Elements
4. Monitor logs and analytics
5. Move on to Phase 3 features

For issues, check:
- Backend logs: `docker compose logs smart-mirror-api`
- Celery logs: `docker compose logs smart-mirror-celery`
- Frontend console: Browser DevTools
- Stripe Dashboard: stripe.com/test/logs
- SendGrid Activity: sendgrid.com/activity
