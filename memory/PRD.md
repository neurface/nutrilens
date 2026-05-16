# NutriLens AI - PRD

## Original Problem Statement (Turkish)
"bana yiyeceğim yemeklerin fotoğrafını çekip attıgımds yapay zeka sayesinde yemeğin ne olduğunu hangi tür tabakta ve yemeğin tabağa oranla ne kadar dolu olduğu ve kaç porsiyon olduğunu anlayıp bana yemeğin kaç kalori ve protein verdiğini açıklayan bi uygulama geliştirir misin web site olsun ve bu siteyi ucretsiz bir sekilde yayinlayalim"

(EN: A web app where the user takes a food photo, AI identifies the food, plate type, plate fullness ratio, number of portions, and explains calories and protein. Site to be deployed free of charge.)

## Architecture
- **Backend**: FastAPI + emergentintegrations (Gemini 3.1 Pro Preview vision)
- **Frontend**: React 19 + Tailwind + shadcn/ui + framer-motion + sonner + react-dropzone
- **DB**: MongoDB (anonymous pool of analyses, history stored client-side in localStorage)
- **AI**: Gemini 3.1 Pro Preview multimodal via Emergent Universal Key

## User Personas
- Anonymous user (no login). Takes a food photo, gets instant nutrition breakdown in Turkish.

## Core Requirements
- Upload food photo (drag-drop, file picker, mobile camera)
- AI analysis: food_name, plate_type, fullness %, portions, calories, protein, carbs, fat, fiber, sugar, vitamins, description, confidence
- Daily totals (calories/protein/carbs/fat/fiber vs targets)
- History list (today's items) with thumbnails
- Dark/premium glass-morphism theme (Playfair Display + Outfit + JetBrains Mono)
- Turkish UI throughout

## What's Been Implemented (Feb 2026)
- [x] POST /api/analyze (Gemini 3.1 Pro Preview, accepts base64 image + mime type)
- [x] GET /api/analyses/recent (excludes _id)
- [x] Robust JSON parsing from LLM (handles ```json fences)
- [x] Frontend: Hero, UploadZone (dropzone + camera), AnalysisResultCard, DailyTotals, HistoryList
- [x] localStorage history with daily aggregation
- [x] Sonner toast notifications
- [x] Scanning line animation during analysis
- [x] data-testid attributes on all interactive elements
- [x] End-to-end testing passed: backend 100%, frontend 100%

## Backlog (P1 / P2)
- P1: Weekly/Monthly trends view (Recharts)
- P1: Goal setter (custom daily targets for calories, protein, etc.)
- P1: Shareable result card (download PNG / share link)
- P2: Multiple meals per day grouped by breakfast/lunch/dinner tags
- P2: Optional Google sign-in for cross-device sync
- P2: Multi-language toggle (TR/EN)
- P2: PWA install / offline shell
