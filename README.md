# SupplyChain AI Lab

A practice platform for learning how GenAI and LLMs are used in real supply chain work. Built for the SRH University Digital Supply Chain presentation, Topic 12: *Generative AI and Large Language Models in Supply Chain Operations* (15.12.2026).

Authors: Ashritha Mallapureddy and Alireza Haji Karim Jabbari.

## Open it

The live app is [https://ashritha-mallapureddy.github.io/supplychain-ai-lab/](https://ashritha-mallapureddy.github.io/supplychain-ai-lab/).

Anyone with that link can open it. The repository is [Ashritha-Mallapureddy/supplychain-ai-lab](https://github.com/Ashritha-Mallapureddy/supplychain-ai-lab). The GitHub page that shows the source code is not the app.

On your own computer, double-click `index.html`. It needs an internet connection for fonts and the document readers.

## What it does

- **Scenarios** based on real events, such as the August 2026 Rhine low water at Kaub (record low of 6 cm), the 2018 BASF TDI stop, port strikes, supplier disputes, cyberattacks and Red Sea rerouting.
- **16 supply chain roles**, for example supply planner, buyer, logistics coordinator and warehouse lead, so every learner can find their own stream.
- **Five options per question**, each from a different point of view (time, cost, customer, contract, AI). None is obvious, and a wrong pick explains why it tempts and where it backfires.
- **Role playbooks:** what to do in order, what to ask the LLM to read, what to ask GenAI to create, what you decide yourself, and prompts to copy.
- **5-question quiz** for each scenario.
- **Incoterms practice** and an "LLM vs GenAI" explainer.
- **Build your own scenario**, a suggestions wall, and an AI coach that can use your own documents (PDF, DOCX or text).

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: HTML, CSS, JavaScript and all scenario content in one file |
| `data/` | All content shown in the Lab as JSON and CSV, with sources and how it was made (see `data/README.md`) |
| `.nojekyll` | Tells GitHub Pages to serve the file as it is |

The data folder is there so anyone opening the repository can read the numbers and the sources, not only the page.

| File in `data/` | Content |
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

Counts: 5 scenarios, 16 roles, 15 role questions with 75 options (3 roles per scenario), 25 quiz questions, 7 Incoterms, 5 FAQ answers.

## How the data was made

| Part | Where it comes from |
|---|---|
| Real events (Rhine low water, port strike, chip export stop, cyberattack, Red Sea detour) | Real news reports, linked in `data/SOURCES.md` and `data/sources.csv`. Dates and figures are taken from those reports. |
| Practice companies, people, stock levels and deadlines (for example CoolAir GmbH) | **Invented** for teaching. They are not real companies or real data. |
| What the LLM does, what GenAI does, role playbooks and prompts | Written for this project with Claude (Anthropic's AI assistant) as teaching content. It is illustrative, not research findings. We found no public report that the companies named in the news used GenAI in these events. |
| Answer options, "why it is wrong" explanations and quizzes | Written for this project with Claude. Each option takes a different point of view (time, cost, customer, contract, AI). The page shuffles the order. In the quizzes, the first answer in the data is the correct one. |
| Incoterms table | Written from the Incoterms 2020 rules (ICC) as a simplified learning aid. Check the official ICC text before relying on it in a real contract. |
| 16 roles, before and after AI examples | Written for this project as typical tasks of each role. |

No personal data, no scraped datasets and no survey data are used in the Lab.

## GitHub Pages

The site is already published from this repository.

1. The repository is public: [Ashritha-Mallapureddy/supplychain-ai-lab](https://github.com/Ashritha-Mallapureddy/supplychain-ai-lab).
2. The `main` branch is the source.
3. In the repository, **Settings → Pages** uses **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. The HTTPS link is [https://ashritha-mallapureddy.github.io/supplychain-ai-lab/](https://ashritha-mallapureddy.github.io/supplychain-ai-lab/).

GitHub serves the site over HTTPS. No server of our own is required for the page itself.

## Good to know

- Scenarios, roles, options, playbooks, quizzes and Incoterms work fully offline in the browser.
- The AI coach, AI-generated scenarios, document questions and the shared suggestions wall use Claude services. Outside Claude they show a fallback message, and the rest of the app keeps working.
- External libraries load from CDNs: pdf.js and mammoth (document reading) and Google Fonts.
- The practice companies are invented. We found no public report that BASF or Covestro used GenAI in these events, so the AI steps are illustrative.
- Do not paste a confidential contract, a wage file, or a real bank account into a public tool.

## Sources for the real events

- Reuters via Euronext: low Rhine levels disrupting German industry. https://live.euronext.com/en/financial-news/low-rhine-levels-disrupting-german-industry
- FreightPerspectives: Rhine water levels, Kaub and road freight. https://www.freightperspectives.com/p/rhine-water-levels-kaub-road-freight
- Hapag-Lloyd: service rerouted via the Cape of Good Hope, Feb 2026. https://www.hapag-lloyd.com/en/services-information/news/2026/02/imx-service-rerouted-via-cape-of-good-hope.html
- gCaptain: Red Sea comeback falters as Maersk diverts ships. https://gcaptain.com/red-sea-comeback-falters-as-maersk-diverts-ships-back-around-cape
- Maritime Executive: Northern Europe ports brace for labour strikes. https://maritime-executive.com/article/northern-europe-ports-brace-for-labor-strikes-this-week
- Kuehne+Nagel: German port wage dispute escalates. https://mykn.kuehne-nagel.com/news/article/german-port-wage-dispute-escalates-as
- Al Jazeera: Bosch warns production at risk as the Nexperia dispute hits suppliers. https://www.aljazeera.com/economy/2025/10/24/bosch-warns-production-at-risk-as-nexperia-dispute-hits-auto-suppliers
- Bloomberg: Jaguar Land Rover cyberattack fallout spreads to suppliers. https://www.bloomberg.com/news/articles/2025-09-16/jaguar-land-rover-cyberattack-fallout-spreads-to-suppliers

Full notes for each scenario are in [`data/SOURCES.md`](data/SOURCES.md).

## Licence

For study and presentation use at SRH University. Add a licence of your choice before sharing more widely.
