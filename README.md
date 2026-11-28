# KampüsAsist

**Let AI handle the bureaucracy, let humans make the decisions.**

An AI assistant for university student affairs and rectorate offices, built at a campus hackathon.

| Module | For | What the AI does |
|---|---|---|
| Student Assistant | Students | Answers questions citing the regulation article; detects the petition type, checks deadlines and eligibility, asks for missing info, writes the official petition |
| Student Affairs Panel | Clerks, advisors | Inbox sorted by AI priority, with summary, eligibility check and suggested decision; drafts the reply to the student |
| Rectorate Documents | Rectorate clerks | Summarizes incoming official documents, suggests the unit to route to, urgency and deadline; drafts the official reply; turns notes into an official letter |

The AI never decides: every application and document is approved by a human (human-in-the-loop).

## Run
No build step. Serve the folder and open it:

```
python -m http.server 8765
```

Then open http://localhost:8765. Click **Demo modu ⚙** to enter a free [Gemini API key](https://aistudio.google.com/apikey).
Without a key the app runs in demo mode with sample answers.

## Tech
Plain HTML + JavaScript, Tailwind CSS (CDN), Google Gemini API, browser localStorage.
Regulation and academic calendar in `data/` are **sample texts**, not those of a real university.

Team: [@dogukanTufan00](https://github.com/dogukanTufan00), [@msgozer](https://github.com/msgozer)

## AI assistance
This project was developed with the help of AI coding assistants (Claude Code, Antigravity).
