# Fynora — AI Powered Personal Finance Assistant

## Status
Cloned from https://github.com/gedamkunal998-cell/fynora-ai-finance.git and brought up in the Emergent preview environment.

## Stack
- **Frontend**: Expo SDK 54 (React Native + Web), expo-router file-based routing
- **Backend**: FastAPI + Motor (async MongoDB), JWT auth, Emergent LLM Key for Claude Sonnet 4.5
- **DB**: MongoDB

## Feature Areas
- Auth: email/password signup/login + Emergent Google OAuth + JWT + password reset
- Transactions: manual add, SMS auto-parse (regex), rule-based + Claude fallback categorization
- Budgets: per-category monthly budgets with 80% push alerts (placeholder push key)
- Goals + Streak + Achievements (6 badges)
- Dashboard: income / expenses / savings / spending score / rating / categories
- Insights: cached Hinglish 5-line summary via Claude (falls back to canned lines)
- Calendar, Recurring, Merchants, Weekly Report, CSV Export
- Settings: theme, language (en/hi/mr), notifications toggle
- i18n: minimal flat dictionary in `src/lib/i18n.ts`

## Env Vars (backend/.env)
- MONGO_URL, DB_NAME
- JWT_SECRET, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, ACCESS_TOKEN_REMEMBER_MINUTES
- EMERGENT_LLM_KEY (Universal LLM Key)
- EMERGENT_PUSH_KEY (placeholder — set by deploy flow)

## Known Notes
- Push registration intentionally returns 500 in preview because `EMERGENT_PUSH_KEY=placeholder` (Emergent replaces it at deploy time).
- Claude (Emergent LLM Key) budget currently at 0.0/0.0 → `/api/insights` gracefully falls back to canned Hinglish lines. Real AI insights resume once balance is added via Profile → Universal Key → Add Balance.
