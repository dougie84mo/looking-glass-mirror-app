# Smart Mirror Fleet Management - Mobile App

React Native mobile application for managing Smart Mirror device fleets.

## Tech Stack

- React Native 0.73+
- TypeScript
- React Navigation 6 (Stack + Drawer + Bottom Tabs)
- Apollo Client (GraphQL)
- Zustand (State Management)
- React Native Paper (UI Components)
- React Native App Auth (OIDC)
- Vision Camera (QR Scanning)

## Setup

### Prerequisites

- Node.js 18+
- React Native CLI
- Xcode (for iOS)
- Android Studio (for Android)

### Installation

```bash
# Install dependencies
npm install

# iOS setup
cd ios
pod install
cd ..

# Android setup (no additional steps needed)
```

### Configuration

1. Copy environment file:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
   - API_URL: Backend GraphQL endpoint
   - OIDC_ISSUER: Auth0 tenant URL
   - OIDC_CLIENT_ID: Auth0 application client ID

### Running

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Project Structure

```
mobile/
├── src/
│   ├── App.tsx                 # Root component
│   ├── navigation/             # Navigation setup
│   ├── screens/                # Screen components
│   ├── components/             # Reusable components
│   ├── graphql/                # GraphQL queries/mutations
│   ├── stores/                 # Zustand state stores
│   ├── services/               # Business logic services
│   ├── types/                  # TypeScript types
│   └── utils/                  # Utilities
├── android/                    # Android native code
├── ios/                        # iOS native code
└── __tests__/                  # Tests
```

## Features

### Sprint 1 (MVP)
- ✓ OIDC Authentication
- ✓ Business Onboarding Wizard
- ✓ QR Device Pairing
- ✓ Device Fleet List

### Sprint 2 (Management)
- ✓ Device Details & Health Metrics
- ✓ Remote Commands
- ✓ Team Management
- ✓ Role-based Permissions

## Testing

```bash
# Unit tests
npm test

# E2E tests (Detox)
npm run detox:build
npm run detox:test
```

## Building

```bash
# iOS
npm run ios --configuration Release

# Android
cd android
./gradlew assembleRelease
```
