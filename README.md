# KampüsAsist

**English** | [Türkçe](README.tr.md)

**Let AI handle the bureaucracy, let humans make the decisions.**

An AI assistant for university student affairs and rectorate offices, built at a campus hackathon.

**Live demo:** https://dogukantufan00.github.io/campus-hackathon/ (works without a key in demo mode)

| Module | For | What the AI does |
|---|---|---|
| Student Assistant | Students | Answers questions citing the regulation article; detects the petition type, checks deadlines and eligibility, asks for missing info, writes the official petition |
| Student Affairs Panel | Clerks, advisors | Inbox sorted by AI priority, with summary, eligibility check and suggested decision; drafts the reply to the student |
| Rectorate Documents | Rectorate clerks | Summarizes incoming official documents, suggests the unit to route to, urgency and deadline; drafts the official reply; turns notes into an official letter |

The AI never decides: every application and document is approved by a human (human-in-the-loop).

## How AI is used
- **Tool use (function calling) + retrieval:** the regulation is searched locally and only relevant articles go to Gemini; the model calls our JavaScript tools (`js/tools.js`), e.g. `add_business_days`, so deadlines are calculated by code, not guessed. Tool calls are shown in the chat.
- **Vision:** reads a photo of a medical report and checks name/dates against the petition; reads a photographed paper document in the rectorate and fills the form (sender, subject, date, number, attachments).
- **Multilingual + voice:** answers in the student's language (petition stays in official Turkish with a translation); speech input and spoken answers.
- **Insights:** statistics and AI suggestions for the student affairs office.
- **Measured optimisation:** one answer went from ~75 s (5 requests) to ~3 s (local retrieval + fewer steps + lite model).

Demo materials: `docs/DEMO_KITI.md`, talk: `docs/SUNUM.md`, sample documents: `demo/`.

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

## License
Copyright © 2026 Doğukan Tufan and Mehmet Salih Gözer. All rights reserved. (Tüm hakları saklıdır.)

No license is granted to use, copy, modify or distribute this code without written permission from the authors.
