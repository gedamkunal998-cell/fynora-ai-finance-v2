# Fynora — Product Requirements (Living Doc)

## Overview
Fynora is an AI-powered personal finance assistant for India. Mobile-first React Native (Expo) app with FastAPI + MongoDB backend.

## Auth
- Email/password (JWT) signup + login, remember me, forgot/reset password
- Emergent-managed Google OAuth (mobile + web)
- Persistent session via `expo-secure-store`

## Core Features
- Dashboard: monthly income, expenses, savings, AI spending score (0-100) with gauge
- Manual transactions + SMS auto-parser (real Android SMS in production build, demo paste in Expo Go)
- AI categorization (rules + Claude Sonnet 4.5 fallback, cached per merchant)
- Budgets with progress bars, alerts at 80%/90%, push notifications via Emergent push
- Savings goals with progress, quick-add 10%
- Spending calendar (color heatmap), top merchants ranking, recurring expenses
- AI insights in Hinglish (Claude Sonnet 4.5) refreshed every 6h
- Weekly AI report with highest/lowest category and tips
- No-spend streak (current + best), achievement badges (auto-unlock)
- Charts: donut, bar, line, calendar heatmap, half-donut gauge — all custom SVG (no native deps)
- Export (CSV download + share sheet on mobile, browser download on web)
- Settings: dark/light theme, language (EN/HI/MR), notifications toggle

## Integrations
- Claude Sonnet 4.5 via `emergentintegrations` + Emergent LLM Key
- Emergent Google OAuth (`https://auth.emergentagent.com`)
- Emergent Push (relay via backend, key auto-injected at deploy)

## Limitations (UX caveats)
- SMS auto-read works only on real Android with READ_SMS permission. iOS does not allow this by OS policy.
- Push notifications require production build (don't fire reliably in Expo Go on Android since SDK 53).
- Cloud backup to Google Drive deferred to production build phase.

## Branding
- Logo: stylised F with growth arrow & bar chart, custom SVG
- Colors: #00D09C (mint) → #00B4D8 (teal) → #6366F1 (indigo) → #9B5CF6 (purple)
- Bg: #0D1117 dark / #F6F7FB light
- Type: System / Poppins-style
