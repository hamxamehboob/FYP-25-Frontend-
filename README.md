# Smart Teach AI (frontend)

Smart Teach AI is a web app that gives teachers AI tools for the work that eats their time: making slides, quizzes and assignments, grading, and checking submissions for plagiarism. This repository is the React frontend. It was built as a final-year university project.

## What it does

| Tool | What the teacher gives it | What comes back |
| --- | --- | --- |
| PPT Generator | Lesson notes or an outline, pasted in or as a `.txt` / `.docx` file | A slide deck to download as `.pptx` |
| Quiz Creator | A topic, a level and a question type (multiple choice, true/false, short answer or essay) | A quiz, exported to Word as a student copy and an answer key |
| Assignment Generator | Subject, topic and level (K-5 up to university) | An assignment, exported to Word |
| Auto Grading | An answer key and student answers, typed or uploaded | Marks and feedback, weighted by the criteria the teacher sets |
| Plagiarism Detection | A submission as `.pdf`, `.doc`, `.docx` or `.txt` | A report on copied and AI-generated content |
| Teacher Validation | Teaching material as a document or slides | A quality review of the material for the chosen level |

Around the tools:

- Sign up by email with a 6-digit verification code, log in, and reset a forgotten password.
- A history page lists everything a teacher has generated, with stats.
- Tools spend credits, and teachers can buy more by card through Stripe.

## Tech stack

React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router 6, Framer Motion, Stripe Elements, and `docx` with `file-saver` for Word exports.

## Getting started

You need Node.js 20 or later and a running Smart Teach AI backend. The AI work, accounts, credits and payments all happen on the backend; this app only calls it. The backend repository is not public yet.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root. Git ignores it, and its values override the committed `.env`:

   ```bash
   VITE_API_URL=http://localhost:5000
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
   ```

   `VITE_API_URL` is the backend's address without `/api`. Use your own Stripe test key.

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Vite prints the local address, usually http://localhost:5173.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with hot reload |
| `npm run build` | Builds the production site into `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run lint` | Runs ESLint |

## Running with Docker

```bash
docker compose up --build
```

This builds the site and serves it with nginx on http://127.0.0.1:5173. Vite bakes the environment variables in at build time, so set them in `.env` before you build the image.

## Backend routes the app calls

Every route sits under `${VITE_API_URL}/api`:

| Area | Routes |
| --- | --- |
| Accounts | `POST /auth/signup`, `/auth/verify-signup`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `GET /auth/validate` |
| Tools | `/ppt/...`, `/quiz/generate`, `/assignment/generate`, `/grading/grade`, `/plagiarism/check`, `/validation/validate`, `/files/extract-text` |
| History | `/history`, `/history/stats`, `/history/:id` |
| Credits and payments | `/payment/credits`, `/payment/deduct-credit`, `/payment/packages`, `/payment/create-payment-intent`, `/payment/confirm-payment` |

## Project layout

```
src/
  pages/                 Home, auth, password reset, dashboard and tool pages
  components/            Landing page sections, credits and purchase modal
  components/dashboard/  One component per tool, plus history
  context/               Auth and credits state
```

## Contributors

- [Hamza Mehboob](https://github.com/hamxamehboob): frontend
- [Daniyal Ahmad](https://github.com/iamDaniyalAhmad): Docker setup and API configuration

## License

MIT. See [LICENSE](LICENSE).
