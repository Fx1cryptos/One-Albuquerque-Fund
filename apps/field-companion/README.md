# One Albuquerque Field Companion (Android Specification)

## Role & Scope
Complementary mobile field companion for authorized One Albuquerque Fund volunteers and event staff, connecting exclusively through authenticated Digital Hub / AI Intelligence APIs.

## Core Capabilities
1. **Event QR Check-In**: Scan attendee QR passes for Mayor's Ball and community gatherings using Hub event APIs.
2. **Volunteer Shift Schedules**: View assigned shifts, confirm attendance, and log service hours.
3. **Consent-Based Outreach Maps**: Display event venues and approved service areas via Google Maps Platform.
   - **Privacy Rule**: Location data is requested only during active navigation/check-in with explicit user consent. Continuous background volunteer tracking is strictly prohibited.
4. **Offline-Resilient Queue**: Queue attendance check-ins locally with idempotency keys until network connectivity is restored.

## Security Boundaries
- Never embed `GEMINI_API_KEY`, Stripe secrets, or Mailchimp API keys inside the Android APK/AAB bundle.
- All AI queries and Workspace/Hub operations proxy through the server-side API layer using short-lived authenticated user tokens.
- CI artifact builds (`.aab` / `.apk`) run via GitHub Actions Gradle workflow once the Android Kotlin/Compose module is initialized on the feature branch.
