# GraphQL Schema Updates for Multi-Tenant Architecture

## Overview

This document outlines the GraphQL schema changes required to support the new multi-tenant architecture, where users can belong to multiple businesses with different roles, and the appointments system.

## Schema Changes

### 1. Remove Forced Onboarding

**Current:**
```graphql
type User {
  id: ID!
  email: String!
  name: String
  onboardingCompleted: Boolean!  # REMOVE THIS
}
```

**Updated:**
```graphql
type User {
  id: ID!
  email: String!
  name: String
  businesses: [BusinessMembership!]!  # NEW: Multi-tenant support
}
```

### 2. Business Membership System

```graphql
type BusinessMembership {
  id: ID!
  user: User!
  business: Business!
  role: BusinessRole!
  joinedAt: DateTime!
  isActive: Boolean!
}

enum BusinessRole {
  OWNER
  MANAGER
  EMPLOYEE
  ADMIN
}
```

### 3. Enhanced Business/Tenant Type

```graphql
type Business {
  id: ID!
  name: String!
  type: BusinessType!
  logoUrl: String
  description: String
  members: [BusinessMembership!]!
  subscription: Subscription
  devices: [Device!]!
  locations: [Location!]!
  appointments: [Appointment!]!
  customers: [Customer!]!
  services: [Service!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum BusinessType {
  BARBER
  SALON
  SPA
}
```

### 4. Subscription System

```graphql
type Subscription {
  id: ID!
  business: Business!
  plan: SubscriptionPlan!
  status: SubscriptionStatus!
  currentPeriodStart: DateTime!
  currentPeriodEnd: DateTime!
  cancelAtPeriodEnd: Boolean!
  trialEndsAt: DateTime
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum SubscriptionPlan {
  STARTER
  PRO
  ENTERPRISE
}

enum SubscriptionStatus {
  ACTIVE
  TRIALING
  PAST_DUE
  CANCELED
  UNPAID
}

type SubscriptionPlanDetails {
  id: String!
  name: String!
  price: Float!
  maxTeamMembers: Int!
  maxDevices: Int!
  features: [String!]!
}
```

### 5. Appointments System

```graphql
type Appointment {
  id: ID!
  business: Business!
  customer: Customer!
  employee: Employee!
  service: Service!
  location: Location!
  startTime: DateTime!
  endTime: DateTime!
  duration: Int!
  status: AppointmentStatus!
  notes: String
  price: Float!
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum AppointmentStatus {
  SCHEDULED
  CONFIRMED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  NO_SHOW
  RESCHEDULED
}

input CreateAppointmentInput {
  businessId: ID!
  customerId: ID!
  employeeId: ID!
  serviceId: ID!
  locationId: ID!
  startTime: DateTime!
  notes: String
}

input UpdateAppointmentInput {
  startTime: DateTime
  status: AppointmentStatus
  notes: String
}

input AppointmentFilters {
  status: AppointmentStatus
  employeeId: ID
  customerId: ID
  startDate: DateTime
  endDate: DateTime
}
```

### 6. Customer Management

```graphql
type Customer {
  id: ID!
  business: Business!
  name: String!
  email: String
  phone: String
  notes: String
  appointments: [Appointment!]!
  totalAppointments: Int!
  totalSpent: Float!
  lastVisit: DateTime
  createdAt: DateTime!
  updatedAt: DateTime!
}

input CreateCustomerInput {
  businessId: ID!
  name: String!
  email: String
  phone: String
  notes: String
}

input UpdateCustomerInput {
  name: String
  email: String
  phone: String
  notes: String
}
```

### 7. Service Catalog

```graphql
type Service {
  id: ID!
  business: Business!
  name: String!
  description: String
  duration: Int!
  price: Float!
  category: String
  isActive: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}

input CreateServiceInput {
  businessId: ID!
  name: String!
  description: String
  duration: Int!
  price: Float!
  category: String
}

input UpdateServiceInput {
  name: String
  description: String
  duration: Int
  price: Float
  category: String
  isActive: Boolean
}
```

### 8. Invitation System

```graphql
type Invitation {
  id: ID!
  business: Business!
  inviterUser: User!
  email: String!
  role: BusinessRole!
  inviteCode: String!
  token: String!
  expiresAt: DateTime!
  acceptedAt: DateTime
  status: InvitationStatus!
  createdAt: DateTime!
}

enum InvitationStatus {
  PENDING
  ACCEPTED
  EXPIRED
  REVOKED
}

type InvitationPreview {
  businessId: ID!
  businessName: String!
  businessType: BusinessType!
  logoUrl: String
  inviterName: String!
  role: BusinessRole!
  expiresAt: DateTime!
}

input InviteTeamMemberInput {
  businessId: ID!
  email: String!
  role: BusinessRole!
}
```

### 9. Activity Feed

```graphql
type ActivityItem {
  id: ID!
  business: Business!
  type: ActivityType!
  title: String!
  description: String
  actorId: ID
  actorName: String
  relatedId: ID
  createdAt: DateTime!
}

enum ActivityType {
  APPOINTMENT_CREATED
  APPOINTMENT_COMPLETED
  APPOINTMENT_CANCELLED
  TEAM_MEMBER_JOINED
  CUSTOMER_REVIEW
  DEVICE_STATUS_CHANGE
  MILESTONE_REACHED
  REVENUE_UPDATE
}
```

## Mutations

### Business Management

```graphql
type Mutation {
  # Business Creation
  createBusiness(input: CreateBusinessInput!): CreateBusinessResult!
  updateBusiness(id: ID!, input: UpdateBusinessInput!): UpdateBusinessResult!
  
  # Team Management
  inviteTeamMember(input: InviteTeamMemberInput!): InvitationResult!
  joinBusinessByCode(inviteCode: String!): JoinBusinessResult!
  joinBusinessByToken(token: String!): JoinBusinessResult!
  removeTeamMember(businessId: ID!, userId: ID!): RemoveTeamMemberResult!
  updateMemberRole(businessId: ID!, userId: ID!, role: BusinessRole!): UpdateMemberRoleResult!
  
  # Subscription Management
  createSubscription(input: CreateSubscriptionInput!): SubscriptionResult!
  updateSubscription(businessId: ID!, plan: SubscriptionPlan!): SubscriptionResult!
  cancelSubscription(businessId: ID!): SubscriptionResult!
  
  # Appointment Management
  createAppointment(input: CreateAppointmentInput!): AppointmentResult!
  updateAppointment(id: ID!, input: UpdateAppointmentInput!): AppointmentResult!
  cancelAppointment(id: ID!, reason: String): AppointmentResult!
  
  # Customer Management
  createCustomer(input: CreateCustomerInput!): CustomerResult!
  updateCustomer(id: ID!, input: UpdateCustomerInput!): CustomerResult!
  deleteCustomer(id: ID!): DeleteCustomerResult!
  
  # Service Management
  createService(input: CreateServiceInput!): ServiceResult!
  updateService(id: ID!, input: UpdateServiceInput!): ServiceResult!
  deleteService(id: ID!): DeleteServiceResult!
}

input CreateBusinessInput {
  name: String!
  type: BusinessType!
  logoUrl: String
  description: String
  locationName: String!
  locationStreet: String!
  locationCity: String!
  locationState: String!
  locationZip: String!
  locationPhone: String!
  timezone: String!
}

input UpdateBusinessInput {
  name: String
  logoUrl: String
  description: String
}

input CreateSubscriptionInput {
  businessId: ID!
  plan: SubscriptionPlan!
  billingPeriod: BillingPeriod!
  paymentMethodId: String!
}

enum BillingPeriod {
  MONTHLY
  ANNUAL
}

# Result Types
type CreateBusinessResult {
  success: Boolean!
  business: Business
  membership: BusinessMembership
  errors: [Error!]
}

type JoinBusinessResult {
  success: Boolean!
  business: Business
  membership: BusinessMembership
  errors: [Error!]
}

type InvitationResult {
  success: Boolean!
  invitation: Invitation
  errors: [Error!]
}

type SubscriptionResult {
  success: Boolean!
  subscription: Subscription
  errors: [Error!]
}

type AppointmentResult {
  success: Boolean!
  appointment: Appointment
  errors: [Error!]
}

type CustomerResult {
  success: Boolean!
  customer: Customer
  errors: [Error!]
}

type ServiceResult {
  success: Boolean!
  service: Service
  errors: [Error!]
}

type Error {
  code: String!
  message: String!
  field: String
}
```

## Queries

```graphql
type Query {
  # User & Business Context
  me: User!
  myBusinesses: [BusinessMembership!]!
  business(id: ID!): Business
  
  # Activity Feed
  businessActivityFeed(
    businessId: ID!
    limit: Int = 20
    offset: Int = 0
  ): [ActivityItem!]!
  
  # Appointments
  appointments(
    businessId: ID!
    filters: AppointmentFilters
  ): [Appointment!]!
  appointment(id: ID!): Appointment
  
  # Customers
  customers(businessId: ID!): [Customer!]!
  customer(id: ID!): Customer
  searchCustomers(businessId: ID!, query: String!): [Customer!]!
  
  # Services
  services(businessId: ID!): [Service!]!
  service(id: ID!): Service
  
  # Team
  teamMembers(businessId: ID!): [BusinessMembership!]!
  
  # Invitations
  validateInviteCode(code: String!): InvitationPreview
  myInvitations: [Invitation!]!
  
  # Subscription
  subscriptionPlans: [SubscriptionPlanDetails!]!
  businessSubscription(businessId: ID!): Subscription
  
  # Dashboard Data
  dashboardData(businessId: ID!): DashboardData!
}

type DashboardData {
  todayAppointments: Int!
  todayRevenue: Float!
  activeTeamMembers: Int!
  satisfactionScore: Float!
  onlineDevices: Int!
  totalDevices: Int!
  recentActivity: [ActivityItem!]!
  topPerformers: [PerformerStats!]!
}

type PerformerStats {
  employeeId: ID!
  employeeName: String!
  appointmentsCount: Int!
  revenue: Float!
}
```

## Database Models

### New Models Required

1. **BusinessMembership**
   - Links users to businesses with roles
   - Tracks join date and active status

2. **Subscription**
   - Per-business subscription management
   - Plan, status, billing period tracking

3. **Appointment**
   - Core appointment booking system
   - Links customers, employees, services

4. **Customer**
   - Customer/client management per business
   - Contact info, notes, appointment history

5. **Service**
   - Service catalog per business
   - Pricing, duration, categories

6. **Invitation**
   - Team invitation system
   - Codes, tokens, expiration tracking

7. **ActivityEvent**
   - Activity feed events
   - Various event types for dashboard

### Model Updates Required

1. **User**
   - Remove `onboardingCompleted` field
   - Add relationship to BusinessMembership

2. **Tenant → Business**
   - Rename model
   - Add subscription relationship
   - Add description field

3. **Device**
   - Update foreign key to Business (from Tenant)

4. **Employee**
   - Link to BusinessMembership or deprecate in favor of it

## Backend Implementation Notes

### 1. Context Management

```python
# Middleware to extract business context from request headers
class BusinessContextMiddleware:
    def resolve(self, next, root, info, **args):
        business_id = info.context.get('HTTP_X_BUSINESS_ID')
        if business_id:
            # Validate user has access to this business
            user = info.context['user']
            membership = BusinessMembership.objects.filter(
                user=user,
                business_id=business_id,
                is_active=True
            ).first()
            if membership:
                info.context['current_business'] = membership.business
                info.context['current_role'] = membership.role
        return next(root, info, **args)
```

### 2. Multi-Tenancy Data Isolation

- All queries must be filtered by business context
- Validate user membership before allowing access
- Enforce subscription limits (team size, device count)

### 3. Invitation System

- Generate unique 9-character codes (e.g., "ABC-123-XYZ")
- Generate secure JWT tokens for email links
- Expire invitations after 7 days
- Send email notifications with invitation links

### 4. Subscription Integration

- Integrate with Stripe or similar payment processor
- Webhook handling for subscription events
- Enforce plan limits in real-time
- Provide trial periods for new businesses

### 5. Activity Feed

- Background task to generate activity events
- Real-time updates via GraphQL subscriptions
- Pagination support for large feeds

## Migration Strategy

1. **Phase 1: Schema Updates**
   - Add new models (BusinessMembership, Subscription, etc.)
   - Keep existing Tenant model temporarily

2. **Phase 2: Data Migration**
   - Migrate existing Tenant → Business
   - Create BusinessMembership records for existing users
   - Mark existing users as OWNER role

3. **Phase 3: API Updates**
   - Implement new mutations and queries
   - Update existing resolvers for multi-tenancy
   - Add context middleware

4. **Phase 4: Cleanup**
   - Remove onboarding mutations
   - Remove deprecated fields
   - Update documentation

## Testing Checklist

- [ ] User can create multiple businesses
- [ ] User can join businesses via invite code
- [ ] User can join businesses via invite link
- [ ] User can switch between businesses
- [ ] Data isolation between businesses works
- [ ] Role permissions are enforced
- [ ] Subscription limits are enforced
- [ ] Invitation expiration works
- [ ] Activity feed updates correctly
- [ ] Appointment CRUD operations work
- [ ] Customer management works
- [ ] Service catalog works

## Frontend Integration

The frontend components are already built and expect these GraphQL endpoints:

- `myBusinesses` query for context switcher
- `createBusiness` mutation for business creation
- `joinBusinessByCode` mutation for team joining
- `businessActivityFeed` query for dashboard
- `appointments` query for appointments page
- `dashboardData` query for stats

Ensure all these endpoints are implemented in the backend.
