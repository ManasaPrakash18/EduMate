# EduMateAI - Your AI-Powered Student Companion

EduMateAI is a comprehensive web application built with Next.js and powered by Google's Generative AI (Genkit). It's designed to be the ultimate companion for students, helping them organize their academic life, master new skills, and achieve their career goals.

## Core Features

-   **AI-Powered Routine Generator**: Creates personalized weekly schedules based on your course load, study preferences, and personal commitments.
-   **AI Skill Builder**: Recommends relevant skills for your career goals and generates a step-by-step learning roadmap with curated online course suggestions.
-   **AI Study Assistant**: A conversational AI tutor that can explain complex topics, provide summaries, highlight key points, and give practical examples (including code).
-   **Integrated Calendar & Task Management**: A full-featured calendar to manage your tasks and events. It supports daily, weekly, and monthly views, with distinct styling for different categories.
-   **Task Reminders & Notifications**: Set custom reminders for your tasks and receive browser notifications so you never miss a deadline.
-   **Progress Tracking**: Visualize your study habits and skill development with insightful charts.
-   **Personalized Dashboard**: A central hub showing today's focus, upcoming tasks, and a personalized motivational nudge from your AI sidekick.
-   **Dark Mode**: A sleek and comfortable dark theme that's easy on the eyes.

## Tech Stack

-   **Framework**: [Next.js](https://nextjs.org/) (with App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
-   **AI/Generative Features**: [Genkit](https://firebase.google.com/docs/genkit) (with Google's Gemini models)
-   **Charts**: [Recharts](https://recharts.org/)
-   **Calendar**: [React Big Calendar](https://github.com/jquense/react-big-calendar)
-   **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

## Getting Started

To run this project locally, follow these steps:

1.  **Install Dependencies**:
    Open your terminal and run the following command to install all the necessary packages.

    ```bash
    npm install
    ```

2.  **Set Up Environment Variables**:
    Create a file named `.env` in the root of your project and add your Gemini API key.

    ```
    GEMINI_API_KEY=your_api_key_here
    ```

3.  **Run the Development Server**:
    Once the dependencies are installed and your environment variables are set, start the development server.

    ```bash
    npm run dev
    ```

The application will now be running at `http://localhost:9002`.

The Genkit UI for testing and monitoring your AI flows can be accessed separately by running:
```bash
npm run genkit:dev
```
This will be available at `http://localhost:4000`.
npm run dev# EduMate
