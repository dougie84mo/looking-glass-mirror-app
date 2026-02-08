# Third-Party Services Setup Guide

This guide will walk you through setting up Auth0, Stripe, and SendGrid for Phase 2 features.

## 1. Auth0 Setup (Authentication)

### Step 1: Create Auth0 Account
1. Go to [auth0.com](https://auth0.com) and sign up for a free account
2. Choose a tenant domain (e.g., `your-company-dev.auth0.com`)

### Step 2: Create Application
1. In Auth0 Dashboard, go to **Applications** → **Applications**
2. Click **Create Application**
3. Name: "Smart Mirror Web App"
4. Type: **Single Page Application**
5. Click **Create**

### Step 3: Configure Application Settings
1. In the application settings, configure:
   - **Allowed Callback URLs**: `http://localhost:3000/callback, http://localhost:3000`
   - **Allowed Logout URLs**: `http://localhost:3000`
   - **Allowed Web Origins**: `http://localhost:3000`
   - **Allowed Origins (CORS)**: `http://localhost:3000`
2. Click **Save Changes**

### Step 4: Create API
1. Go to **Applications** → **APIs**
2. Click **Create API**
3. Configure:
   - **Name**: Smart Mirror API
   - **Identifier (Audience)**: `https://api.smartmirror.com`
   - **Signing Algorithm**: RS256
4. Click **Create**

### Step 5: Get Your Credentials
Copy these values to use in your `.env` files:

```
Domain: your-tenant.auth0.com (from Application settings)
Client ID: [copy from Application settings]
Audience: https://api.smartmirror.com (from API identifier)
JWKS URI: https://your-tenant.auth0.com/.well-known/jwks.json
```

### Step 6: Update Environment Files

**Backend** (`backend/.env`):
```env
OIDC_ISSUER=https://your-tenant.auth0.com/
OIDC_AUDIENCE=https://api.smartmirror.com
OIDC_JWKS_URI=https://your-tenant.auth0.com/.well-known/jwks.json
```

**Frontend** (`web/.env`):
```env
VITE_OIDC_ISSUER=your-tenant.auth0.com
VITE_OIDC_CLIENT_ID=your_client_id_here
VITE_OIDC_REDIRECT_URL=http://localhost:3000/callback
```

### Optional: Enable Social Connections
1. Go to **Authentication** → **Social**
2. Enable **Google** or other providers
3. Follow the setup instructions for each provider

---

## 2. Stripe Setup (Billing)

### Step 1: Create Stripe Account
1. Go to [stripe.com](https://stripe.com) and sign up
2. Complete account setup
3. **Stay in Test Mode** (toggle in top-right corner)

### Step 2: Create Products
1. Go to **Products** in the dashboard
2. Create 3 products:

**Product 1: Starter**
- Name: Starter Plan
- Description: Perfect for single-location businesses
- Price: $29/month (recurring)
- Features: 1 device
- Copy the **Price ID** (starts with `price_`)

**Product 2: Pro** (Recommended)
- Name: Pro Plan
- Description: For growing businesses
- Price: $99/month (recurring)
- Features: 5 devices
- Copy the **Price ID**

**Product 3: Enterprise**
- Name: Enterprise Plan
- Description: For multi-location chains
- Price: $299/month (recurring)
- Features: 25 devices
- Copy the **Price ID**

### Step 3: Get API Keys
1. Go to **Developers** → **API keys**
2. Copy your **Secret key** (starts with `sk_test_`)
3. Keep **Publishable key** handy for frontend (starts with `pk_test_`)

### Step 4: Set Up Webhook Endpoint

For local development, use **Stripe CLI**:

```bash
# Install Stripe CLI (Windows)
scoop install stripe

# Or download from: https://stripe.com/docs/stripe-cli

# Login to Stripe
stripe login

# Forward webhooks to local backend
stripe listen --forward-to localhost:4000/api/stripe/webhook
```

This will give you a webhook signing secret (starts with `whsec_`).

For production:
1. Go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. URL: `https://yourdomain.com/api/stripe/webhook`
4. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the **Signing secret**

### Step 5: Update Environment File

**Backend** (`backend/.env`):
```env
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_PRICE_ID_STARTER=price_xxxxx
STRIPE_PRICE_ID_PRO=price_yyyyy
STRIPE_PRICE_ID_ENTERPRISE=price_zzzzz
```

**Frontend** (`web/.env`):
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

### Test Cards
Use these test cards in development:
- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **Requires Authentication**: 4000 0025 0000 3155
- Any future expiry date, any CVC

---

## 3. SendGrid Setup (Email)

### Step 1: Create SendGrid Account
1. Go to [sendgrid.com](https://sendgrid.com) and sign up
2. Free tier: 100 emails/day (sufficient for development)

### Step 2: Verify Sender Email
1. Go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Enter your email (e.g., `noreply@yourdomain.com` or personal email)
4. Check your email and click verification link

### Step 3: Create API Key
1. Go to **Settings** → **API Keys**
2. Click **Create API Key**
3. Name: "Smart Mirror API Key"
4. Permissions: **Full Access**
5. Click **Create & View**
6. **Copy the API key** (starts with `SG.`) - you won't see it again!

### Step 4: Create Email Templates

Go to **Email API** → **Dynamic Templates** → **Create a Dynamic Template**

**Template 1: Welcome Email**
1. Name: "Welcome Email"
2. Add version, select editor (Code Editor recommended)
3. Subject: `Welcome to Smart Mirror! 🎉`
4. Template content:
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .button { background: #1976d2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Welcome to Smart Mirror, {{name}}!</h1>
    <p>Thank you for joining Smart Mirror Fleet Management. Your account is now active.</p>
    <p>Here's what you can do next:</p>
    <ul>
      <li>Pair your first smart mirror device</li>
      <li>Invite team members to collaborate</li>
      <li>Customize your dashboard</li>
    </ul>
    <p><a href="{{dashboard_url}}" class="button">Go to Dashboard</a></p>
    <p>Need help? Reply to this email or visit our support center.</p>
    <p>Best regards,<br>The Smart Mirror Team</p>
  </div>
</body>
</html>
```
5. Copy the **Template ID** (starts with `d-`)

**Template 2: Employee Invitation**
- Subject: `You've been invited to {{business_name}}`
- Variables: `{{inviter_name}}`, `{{business_name}}`, `{{invitation_link}}`

**Template 3: Payment Failed**
- Subject: `Payment Failed - Update Your Card`
- Variables: `{{name}}`, `{{plan}}`, `{{update_payment_url}}`

**Template 4: Device Offline Alert**
- Subject: `Device Offline: {{device_name}}`
- Variables: `{{device_name}}`, `{{location_name}}`, `{{offline_since}}`

**Template 5: Trial Ending Soon**
- Subject: `Your trial ends in 3 days`
- Variables: `{{name}}`, `{{trial_end_date}}`, `{{subscribe_url}}`

### Step 5: Update Environment File

**Backend** (`backend/.env`):
```env
SENDGRID_API_KEY=SG.your_api_key_here
FROM_EMAIL=your-verified-email@domain.com
SENDGRID_TEMPLATE_WELCOME=d-xxxxx
SENDGRID_TEMPLATE_INVITATION=d-yyyyy
SENDGRID_TEMPLATE_PAYMENT_FAILED=d-zzzzz
SENDGRID_TEMPLATE_DEVICE_OFFLINE=d-aaaaa
SENDGRID_TEMPLATE_TRIAL_ENDING=d-bbbbb
WEB_URL=http://localhost:3000
```

---

## 4. Verify Setup

### Test Auth0
```bash
# Backend should start without JWT errors
cd backend
docker-compose up
```

Visit `http://localhost:3000` and test login flow.

### Test Stripe
```bash
# In separate terminal, run Stripe webhook listener
stripe listen --forward-to localhost:4000/api/stripe/webhook
```

Test payment flows in the app with test card `4242 4242 4242 4242`.

### Test SendGrid
Check backend logs for email sending confirmation:
```bash
docker-compose logs -f smart-mirror-celery
```

Look for successful email deliveries. Check your spam folder for test emails.

---

## Production Checklist

Before deploying to production:

- [ ] Auth0: Create production tenant, update callback URLs with production domain
- [ ] Auth0: Enable rate limiting and security features
- [ ] Stripe: Switch to Live Mode, update keys
- [ ] Stripe: Set up real webhook endpoint (HTTPS required)
- [ ] SendGrid: Verify domain (not just single sender) for better deliverability
- [ ] SendGrid: Upgrade plan if sending >100 emails/day
- [ ] Update all `.env` files with production values
- [ ] Never commit `.env` files to git
- [ ] Use secrets manager (AWS Secrets Manager, Azure Key Vault, etc.)

---

## Troubleshooting

### Auth0 Issues
- **401 Unauthorized**: Check OIDC_ISSUER ends with `/`, JWKS_URI is correct
- **CORS errors**: Add frontend URL to Allowed Origins in Auth0 dashboard
- **Token not found**: Check browser localStorage for `auth_token`

### Stripe Issues
- **Webhook not received**: Ensure Stripe CLI is running or endpoint is public
- **Payment fails**: Check you're using test cards in test mode
- **Subscription not created**: Check Stripe logs in dashboard

### SendGrid Issues
- **Emails not received**: Check spam folder first
- **401 Unauthorized**: Verify API key is correct and has full access
- **Template error**: Ensure all variables in template match what you're sending

---

## Support

For issues with:
- **Auth0**: https://auth0.com/docs
- **Stripe**: https://stripe.com/docs
- **SendGrid**: https://docs.sendgrid.com

For app-specific issues, check the backend logs and contact your development team.
