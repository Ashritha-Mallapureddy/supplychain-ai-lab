# Data behind SupplyChain AI Lab

This folder holds all the content shown in the Lab (`index.html`), exported as readable files. The Lab itself keeps this content inside its code, so these files are a copy for review and for answering questions about the data.

## How the data was made

| Part | Where it comes from |
|---|---|
| Real events (Rhine low water, port strike, chip export stop, cyberattack, Red Sea detour) | Real news reports, linked in `SOURCES.md` and `sources.csv`. Dates and figures are taken from those reports. |
| Practice companies, people, stock levels and deadlines (for example CoolAir GmbH) | **Invented** for teaching. They are not real companies or real data. |
| What the LLM does, what GenAI does, role playbooks and prompts | Written for this project with Claude (Anthropic's AI assistant) as teaching content. It is illustrative, not research findings. We found no public report that the companies named in the news used GenAI in these events. |
| Answer options, "why it is wrong" explanations and quizzes | Written for this project with Claude. Each option takes a different point of view (time, cost, customer, contract, AI). The page shuffles the order. In the quizzes, the first answer in the data is the correct one. |
| Incoterms table | Written from the Incoterms 2020 rules (ICC) as a simplified learning aid. Check the official ICC text before relying on it in a real contract. |
| 16 roles, before and after AI examples | Written for this project as typical tasks of each role. |

No personal data, no scraped datasets and no survey data are used in the Lab.

## Files

| File | Content |
|---|---|
| `SOURCES.md`, `sources.csv` | Links to every real report, plus the other sources used in the presentation |
| `scenarios.json`, `scenarios.csv` | The 5 scenarios: news summary, practice company, what the LLM and GenAI do |
| `roles.json`, `roles.csv` | The 16 roles with before and after AI examples and starter prompts |
| `options-and-playbooks.json` | Every question, its 5 options with verdicts and reasons, and the role playbook |
| `options.csv`, `playbooks.csv` | The same content as spreadsheets |
| `quizzes.json`, `quizzes.csv` | The 25 quiz questions (5 per scenario) with explanations |
| `incoterms.json` | The 7 Incoterms in the practice section and the journey steps |
| `faq.json` | The built-in FAQ answers |
| `all-data.json` | Everything above in one file |

## Counts

5 scenarios, 16 roles, 15 role questions with 75 options (3 roles per scenario), 25 quiz questions, 7 Incoterms, 5 FAQ answers.
