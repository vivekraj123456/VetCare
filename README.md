# VetCare AI Chatbot SDK (Dr. Paws)

A sophisticated, world-class Veterinary Assistant SDK built for **Happy Tails Wellness**. This project leverages the **Gemini 2.0 Flash API** to provide an empathetic, intelligent, and functional chatbot experience that goes beyond simple FAQ responses to handle complex workflows like appointment scheduling and medical advice summaries.

## 🐾 Overview

The **VetCare AI SDK** is a production-ready frontend solution designed to be integrated into any veterinary clinic's website. It features "Dr. Paws," an AI persona with 15 years of experience, a warm personality, and the ability to coordinate real-world clinic operations via intelligent function calling.

### Key Capabilities
- **Intelligent Triage**: AI-driven medical inquiries with automatic emergency escalation.
- **Appointment Lifecycle**: Multi-step booking flow with automated validation and manual confirmation.
- **Context-Awareness**: Recognizes user and pet names from host website configuration.
- **Conversation Summarization**: One-click "Summarize Talk" feature for pet owners to keep records.
- **Simulated Backend**: Robust `dbService` using `localStorage` to simulate a MongoDB environment for persistence.
- **Admin Dashboard**: Real-time view of clinic appointments and data management.

## 🚀 Tech Stack

- **Frontend**: React 19 (ESM), TypeScript, Tailwind CSS 3.
- **AI Engine**: `@google/genai` (Gemini 2.0 Flash Preview).
- **Icons**: Font Awesome 6.4.
- **Typography**: Plus Jakarta Sans.
- **Deployment**: Optimized for standard browser environments with automatic ESM module resolution.

## 🛠️ Architecture

The project is structured as a standalone SDK that can be embedded into any web application:

```text
/
├── components/
│   ├── ChatWidget.tsx      # Main SDK container and logic
│   └── MessageBubble.tsx   # Highly styled, markdown-capable bubble component
├── services/
│   ├── geminiService.ts    # AI logic, function calling, and tool definitions
│   └── dbService.ts        # Persistence layer (MOCK MongoDB)
├── constants.ts            # Persona definitions and prompt engineering
├── types.ts                # Strict TypeScript definitions
└── index.html              # Demo host page with configuration injection
```

## 📋 Integration Guide

To use this SDK on a website, include the following configuration in your global `window` object before the script loads:

```javascript
window.VetChatbotConfig = {
    userId: "unique_id_123",
    userName: "Alex",
    petName: "Luna",
    source: "landing-page"
};
```

### Triggering Actions Externally
The SDK listens for custom events. You can trigger the booking flow from any button on your site:
```javascript
window.dispatchEvent(new CustomEvent('trigger-vet-booking'));
```

## 🧠 AI Strategy (Function Calling)

The chatbot uses **Function Calling** (Tools) to bridge the gap between natural language and structured data.

1.  **`request_appointment`**: Triggered when a user expresses intent to visit. It shifts the bot into "Booking Mode".
2.  **`confirm_booking`**: Triggered when the AI has gathered the Owner Name, Pet Name, Phone Number, and Date.
3.  **`summarize_conversation`**: High-level task that uses a specific `SUMMARY_PROMPT` to generate clinical-style notes for the pet owner.

## 🎨 Design Philosophy

- **Aesthetics**: High-contrast, premium "Indigo & Slate" palette.
- **Feedback**: Dynamic typing indicators, bounce-slow animations for the launcher, and slide-in effects for messages.
- **Responsiveness**: The widget intelligently scales between 80vh on mobile to 600px on desktop, ensuring a comfortable reading experience on all glass.
- **Accessibility**: ARIA-labeled buttons and semantic HTML headers within the chat flow.

## 🚦 Getting Started

1.  Clone the repository.
2.  Ensure you have a valid **Gemini API Key** in your environment variables.
3.  The application uses standard browser ESM. Simply serve the root directory with any local development server.
4.  Open `index.html` to see the SDK in action on the Happy Tails Wellness demo site.

