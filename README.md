# SupplyChain AI Lab

A practice website for a class on generative AI and large language models in supply chain work. It opens in the browser. There is no install step and no account.

Ashritha Mallapureddy and Alireza built it for the Digital Supply Chain course. The five scenarios use real German events, with links. The companies you decide for, and the clauses and amounts in those decisions, are invented.

## Open it

The live app is [https://ashritha-mallapureddy.github.io/supplychain-ai-lab/](https://ashritha-mallapureddy.github.io/supplychain-ai-lab/).

Anyone with that link can open it. The repository is [Ashritha-Mallapureddy/supplychain-ai-lab](https://github.com/Ashritha-Mallapureddy/supplychain-ai-lab). The GitHub page that shows the source code is not the app.

On your own computer, open `index.html`, or from this folder run:

```bash
python3 -m http.server 5197
```

Then open `http://127.0.0.1:5197`.

## What is in it

- **Scenarios.** Rhine low water, the 2026 North Sea port strike, the Nexperia chip export stop, the Jaguar Land Rover cyberattack, and the 2024 Red Sea detour. Each one has a Germany map, a news card, what an LLM does, what generative AI does, and what a person still decides.
- **Three seats per scenario.** Five options each, from different points of view. One best move. The best move is not always the longest, and it is not always the one that uses a model. One weak seat breaks the chain.
- **A playbook** for how that role would ask a language model to read, and a writing model to draft.
- **Five checks** tied to the sources on the card.
- **Incoterms 2020** on a Ludwigshafen to Duisburg lane, including what changes if the Rhine is closed. This is teaching material, not legal advice.
- **Sixteen roles**, with a normal day and a day that uses a model.
- **Ask the Lab.** Keyword search over the cards and any text you add. Prepared answers are marked. This page does not call a live model.
- **Build your own** and **Suggest** stay in this browser.

## Documents

You can paste text or add a `.txt`, `.md` or `.csv` file. The text stays in the browser, up to 30,000 characters. Do not paste a confidential contract, a wage file, or a real bank account.

## GitHub Pages

The site is already static. To publish it:

1. Create a **public** repository named `supplychain-ai-lab`.
2. Push this folder to the `main` branch.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then save.
6. Wait a minute. The HTTPS link is `https://<username>.github.io/supplychain-ai-lab/`.

GitHub serves the site over HTTPS. No server and no API key are required.

## What a strict reader should know

- Kaub readings differ by day. This page uses 20 cm on 5 August 2026, 15 cm on 11 August, and 7 cm on 17 August. The gauge is not the depth of the channel.
- BASF's 2018 TDI stop and the 2026 force majeure notices are the companies' own statements.
- No source linked here says BASF or Covestro used generative AI on the 2026 Rhine.
- The Eberspächer plant that paused in September 2025 was in Nitra, Slovakia. Esslingen is only the company's home.
- Map colours are a teaching scale, not official data.
- The £300 million supplier-payment figure is reported via Bloomberg, not an audited number on this page.
