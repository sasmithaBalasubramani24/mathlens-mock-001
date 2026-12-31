# MathLens

> **Platform:** Android & iOS (React Native / Expo)  
> **Latest Release:** `v1.0.0`  
> **Status:** `Prototype`

---

## Description

MathLens is a colourful, student-friendly mobile learning app that helps students understand and solve mathematics problems step by step. Designed for school and college learners, it turns handwritten or printed math questions into clear, guided explanations instead of just giving away the final answer. Students can capture a problem using the device camera or pick an image from their gallery, review and fix any OCR recognition mistakes in an editable math editor, and reveal progressive hints one clue at a time before viewing the full solution. All authentication sessions and user accounts are persisted locally with `AsyncStorage` and salted SHA-256 password hashing via `expo-crypto`, while OCR (`ocrservice.js`) and step-by-step solving (`solverService.js`) support both offline mock responses and secure environment-configured API integrations.

---

## Outcome

- **User Impact:** Helps students build math confidence by revealing progressive clues before showing step-by-step solutions and final answers.
- **Functional Deliverable:** Complete React Native (Expo) prototype with 11 connected screens (`Welcome`, `Login`, `Register`, `Dashboard`, `ScanProblem`, `ImagePreview`, `ProblemCreation`, `Solution`, `Practice`, `WeaknessReport`, `LearningHistory`), reusable themed UI components, form validation, and local auth persistence.
- **Quality & Reliability:** Modular service architecture (`ocrservice.js`, `solverService.js`, `hintservices.js`) with sanitized error handling and offline mock fallbacks.

---

## Technology Used

| Category | Technology / Tool |
|---|---|
| **Framework & Language** | React Native, Expo, JavaScript |
| **Navigation** | `@react-navigation/native`, `@react-navigation/native-stack` |
| **UI & Design** | Custom colourful student theme (`src/theme/theme.js`) & reusable components |
| **Authentication & Storage** | `@react-native-async-storage/async-storage`, `expo-crypto` (salted SHA-256) |
| **Camera & Media** | `expo-camera`, `expo-image-picker` |
| **OCR & Solver Services** | Mathpix OCR integration + OpenAI-compatible AI solver with offline sample answers |

---

## Key Features

- **Student-Friendly Theme & Reusable UI:** Vibrant indigo, coral, amber, teal, and violet palette with reusable `Button`, `TextInput`, `Card`, `Header`, `Loading`, and `Skeleton` components.
- **Cross-Platform UI Polish:** System fonts, Ionicons, responsive content sizing, accessible controls, animated button/card feedback, and native safe-area handling across Android and iOS.
- **Local Authentication & Validation:** `Welcome`, `Login`, and `Register` screens with `AuthContext`, `AsyncStorage` session persistence, salted SHA-256 password hashing, and shared form validation (`src/utils/validation.js`).
- **Interactive Student Dashboard:** Time-of-day greeting, weekly progress snapshot, and feature cards for `Scan Problem`, `Practice Maths`, `Learning History`, and `My Progress`.
- **Persistent Learning Progress:** `ProgressContext.js` records attempted, correct, and incorrect practice questions, unique topics practised, hints used, and revealed answers in per-user `AsyncStorage`.
- **Weakness Report:** Topic-wise accuracy charts identify topics below 70% accuracy and recommend a practice difficulty from the student's actual results.
- **Learning History & Bookmarks:** Solved questions, dates, topics, final answers, and step-by-step explanations are saved per user and can be bookmarked for quick review.
- **Camera & Image Preview:** Live camera viewfinder with permission handling, gallery picker, and preview screen with `Retake`, `Gallery`, and `Recognise` actions.
- **Editable OCR Verification:** `ProblemCreationScreen` lets students review the captured photo alongside an editable math text field with quick math symbol chips (`+`, `-`, `×`, `÷`, `=`, `/`, `²`, `√`).
- **Progressive Hints & Step-by-Step Solutions:** `hintservices.js` reveals clues one at a time before `SolutionScreen` displays numbered steps, formulas, and a highlighted final answer.
- **Similar Practice & Answer Feedback:** `practiceService.js` provides three questions by topic and difficulty; students submit each answer for correctness feedback and a worked explanation.

---

## Project Structure

```text
.
├── Source-Code/
│   ├── App.js                  # Root entry wrapped in SafeAreaProvider, AuthProvider & ProgressProvider
│   ├── package.json            # Expo, navigation, and Jest dependencies
│   └── src/
│       ├── components/         # Reusable Button, TextInput, Card, Header, Loading
│       ├── context/            # AuthContext and persisted ProgressContext
│       ├── data/               # Sample math problems dataset
│       ├── models/             # Problem & solution step data models
│       ├── navigation/         # AppNavigator (Welcome, Login, Register, Dashboard, Scan, Preview, Create, Solution)
│       ├── screens/            # Auth, scanning, solution, practice, report, and history screens
│       ├── services/           # OCR, solver, hints, practice, report, and history services
│       ├── theme/              # Colourful student-friendly design tokens
│       └── utils/              # Form validation helpers
├── apk/                        # Release build output folder
├── assets/screenshots/         # App screenshots
├── CHANGELOG.md                # Release & progression history
└── README.md                   # Project overview & setup instructions
```

---

## Getting Started (How to Run)

### Prerequisites
- Node.js (v18+ recommended)
- Expo Go app on Android/iOS or an Android/iOS emulator

### Run Locally
```bash
# 1. Navigate to Source-Code
cd Source-Code

# 2. Install dependencies
npm install

# 3. Start Expo
npx expo start
```

### Run Tests
```bash
cd Source-Code
npm test
```
