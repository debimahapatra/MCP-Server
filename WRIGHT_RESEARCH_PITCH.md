# AI Platform Pitch: Wright Research (India)

---

## 0. Honest take: Will they care?

**Probably not—if you lead with features.**

“We have MCP registry, RAG, knowledge-graph RAG, agents, and bots” is a **vendor checklist**. Wright already has quant talent, an AI-powered MF platform, and a clear brand. They didn’t ask for a “platform”; they have **problems**. If you don’t name the problem first, the features feel generic and easy to ignore or build in-house.

**They might care—if you lead with one or two outcomes they already want.**

**Important: You are infra, not data.**  
Your platform does **not** hold their research, their portfolios, or their factor data. They keep their data. You provide the **infrastructure** (RAG, agents, bots, logging). When they *connect* their data to your platform and run AI, you give them the **record** of what was used—so they can show that record to SEBI or their risk team. You help with compliance by **recording the trail**, not by owning or judging their data.

---

Below are the **only** outcomes that have a real chance of making them lean in. Everything else (MCP, RAG, KG, agents, bots) is *how* you deliver that outcome—mention it only when they ask “how does it work?”

| Outcome | Why it might interest them | Why they might still say no |
|--------|----------------------------|-----------------------------|
| **“Every AI answer has a source. SEBI can audit it.”** | They’re regulated. Black-box AI is a risk. If you can show a real audit trail (this recommendation came from this document, this factor, this run), that’s a **compliance/risk** story, not a feature. | If they’re not feeling regulatory pressure yet, or they already have a homegrown log, they’ll pass. |
| **“Your clients get portfolio summary and ‘explain my portfolio’ on WhatsApp in plain language—in 4 weeks.”** | 25K+ investors; support and engagement don’t scale. A bot that’s **compliant** (only uses their data, cited) and **multi-channel** (WhatsApp, web) could reduce cost and increase stickiness. | If they’re not prioritising client comms or already have a roadmap to build it, they’ll pass. |
| **“Your analysts ask ‘what did we say about X?’ and get an answer with citations in 10 seconds.”** | Research and circulars pile up. “Ask our research” with **citations** could save time and improve consistency. | If that’s not a daily pain or they’re small, they’ll pass. |

**How does the platform actually help with compliance? (plain language)**  
You are **infra only**. You do **not** have their research, portfolios, or factor data. So you are not "doing compliance" for them—you are giving them a **record** they can use for compliance.

1. They connect **their** data (docs, APIs) to your platform.  
2. When a user (their client or analyst) asks the AI a question, the question is answered using **their** data, but the request runs **on your platform**.  
3. Your platform **logs** what happened: e.g. "For this answer we read these 3 chunks from document X, called API Y, at time Z."  
4. You give **them** that log (or a report). They keep the log. When SEBI or their risk team asks "What did the AI use to say this?", they show the log. The log says "we used the client's doc X and API Y"—so it's **their** data and **their** responsibility; you just recorded what was used.

So: **you help with compliance by recording the trail.** You don't store their data; you don't certify that their data is correct. You only provide the infrastructure and the audit log.

**What to do before you pitch**

1. **Validate the problem.** Don’t assume. Try to learn (website, LinkedIn, mutual connections): Are they worried about SEBI/audit for AI? Are they getting asked for WhatsApp/chat support? Do analysts complain about finding past research?
2. **Lead with one outcome.** Pick the one that best matches what you learned. Example: “We help RIAs give every client a compliant, cited ‘explain my portfolio’ on WhatsApp without building it from scratch. Can I show you in 15 minutes?”
3. **Keep features in the back pocket.** When they say “how?” or “what’s under the hood?”, then bring in RAG, audit trail, agents, bots. Not before.

**The pitch that might actually land (one sentence)**

- **If you think compliance/audit is the hook:**  
  *“We're an infra platform—we don't hold your data. When you run your AI on your data through our platform, we log what was used: which documents, which APIs, when. You get that log so you can show SEBI or risk exactly what the AI used. When SEBI or your risk team asks ‘what did the AI use to say this?’, you need a clear answer. We give you that: every recommendation tied to a source and a log. Can I show you?”*

- **If you think client engagement is the hook:**  
  *“Your clients want to ask ‘what’s in my portfolio?’ and ‘why did you pick this?’ on WhatsApp—in plain language. We help you ship that in weeks, with answers that cite your research so it’s compliant.”*

- **If you think research productivity is the hook:**  
  *“Your team has years of research and circulars. We turn that into ‘ask a question, get an answer with a citation’ so analysts stop digging through folders.”*

**Bottom line:** They will only be interested if you **start from their problem and one concrete outcome**, not from your feature list. If you can’t name a problem they already feel, the pitch will fall flat—and that’s a signal to either find a different prospect or do more discovery.

---

## 1. Your AI Platform – Feature Summary (for “how does it work?”)

| Feature | What It Does | Why It Matters |
|--------|----------------|----------------|
| **MCP Registry & Deployment** | Catalog, version, and deploy Model Context Protocol (MCP) servers (tools, data sources, APIs) so teams and systems can discover and use them consistently. | Standardizes internal quant tools, data connectors, and research APIs; enables safe consumption of external data/research MCPs. |
| **RAG (Retrieval Augmented Generation)** | Ground LLMs on your documents (research, circulars, transcripts, news) for accurate, cited answers. | Powers analyst Q&A, client-facing “ask our research” experiences, and compliance-aware explanations. |
| **Knowledge-Graph RAG** | RAG over a graph of entities (stocks, factors, sectors, regimes) and relationships. | Better reasoning: “Which factors work in this regime?”, “Stocks in this theme”, explainability for recommendations. |
| **Agent Creation** | Build autonomous agents that use tools (MCPs), RAG, and workflows to complete tasks. | Research agents (screeners + report drafts), client-service agents (portfolio explainer, risk Q&A), ops agents (rebalancing, checks). |
| **Agent-Based Bots** | Turn agents into deployable bots (WhatsApp, Telegram, web, Slack) with minimal code. | Retail engagement: portfolio summary, rebalance alerts, “explain my portfolio” in natural language. |

### Suggested Add-Ons for Wright

- **Compliance & audit trail** – Log every AI decision, tool call, and data source for SEBI/audit and model risk.
- **Backtest / strategy sandbox** – Let agents propose or modify strategies in a sandbox; humans approve before live use.
- **Data pipeline MCPs** – NSE/BSE, fundamentals, alternative data as MCPs so agents and models use the same pipelines.
- **White-label AI assistant** – “Wright AI Assistant” for clients (portfolio, risk, education) powered by your platform.

---

## 2. Who Is Wright Research?

- **What they do:** SEBI Registered Investment Advisor & Portfolio Manager. Quant & AI-driven investing for retail and HNI (PMS, Smallcases, Mutual Funds, algo strategies).
- **Scale:** 25,000+ investors, ₹1000 Cr+ AUM; Google AI Accelerator, Forbes, Nasscom recognized.
- **Tech stance:** “Data-driven, research-backed”; use AI as an “analytical instrument” with human judgment; factor investing (100+ factors), momentum, risk modeling; already launched an AI-powered MF platform.
- **Leadership:** Sonam Srivastava (IIT, ex-HSBC/Edelweiss/Qplum), strong quant and product background.

**Relevance for you:** They already believe in AI + quant; your platform can help them scale research, client experience, and ops without rebuilding everything in-house.

---

## 3. How Your Product Maps to Wright’s Needs

| Wright Need | Your Platform Capability | Value |
|-------------|-------------------------|--------|
| Consistent use of quant models & data across products | MCP registry for internal models, data APIs, risk engines | One catalog of “tools”; same pipelines for research, PMS, and MF. |
| Research that’s explainable and traceable | RAG on research + Knowledge-Graph RAG (factors, regimes, themes) | “Why this stock?” with citations and factor/sector logic. |
| Scaling analyst productivity | Agent creation (screener → report draft, Q&A on research) | Analysts focus on judgment; agents handle retrieval and first drafts. |
| Better retail/HNI engagement | Agent-based bots (WhatsApp/Telegram/web) | Portfolio summary, rebalance alerts, “explain my portfolio” 24/7. |
| SEBI/audit and model risk | Compliance & audit trail (logs, data lineage) | Clear record of what the AI used and recommended. |
| Safe experimentation with AI ideas | Backtest sandbox + human-in-the-loop | Test new strategies and agent workflows before production. |

---

## 3.1 Why they might buy (use after you’ve hooked them with one outcome from §0)

**Don’t open with this.** Use it when they’ve already reacted to one of the three outcomes (audit, client bot, or “ask research”). Then you can expand:

- **Compliance/audit** → “We log every source and tool call. So when SEBI or risk ask ‘what did the model use?’, you have a report, not a shrug.”
- **Client bot** → “One agent, same logic on web and WhatsApp. Answers only from your data, with citations. You don’t need to build and maintain two systems.”
- **Research Q&A** → “RAG over your docs: ask a question, get an answer with a citation. Analysts stop digging; compliance gets a trail.”

**Why us vs build in-house?**

- They *can* build it. So you have to be clear: “You’d need 3–6 months and 1–2 people to get RAG + citations + multi-channel bot + audit. We give you that in 4–6 weeks. Your team stays focused on quant and product; we own the plumbing.”
- If they’re not feeling time or resource pressure, this won’t land. Then they’re not the right fit *right now*—and that’s useful to know.

---

## 4. How much to charge (Pricing)

**Pricing philosophy**

- **Start with a pilot**, not a big annual contract. Prove value (e.g. RAG or one bot) in 4–6 weeks, then expand.
- **Anchor on value**, not just cost: “X analyst hours saved,” “Y% support deflection,” “audit-ready in Z days.”
- **Offer a path**: Pilot → Single use case → Full platform (multi-feature, multi-team).

**Suggested pricing structure**

| Stage | What they get | How to price | Ballpark (India, B2B fintech) |
|--------|----------------|--------------|--------------------------------|
| **Pilot** | One use case (e.g. RAG on research, or one agent + web/WhatsApp bot), 4–6 weeks, your team does setup + handover | Fixed fee for pilot | **₹2–5 lakh** (or $2.5K–6K USD) one-time. Keeps commitment low; you prove ROI. |
| **Single use case / annual** | One production use case (e.g. “Ask research” or “Portfolio bot”), SLA, support, limited agents/MCPs | Annual subscription | **₹6–15 lakh/year** (or $7K–18K USD). Scale by usage (e.g. queries/month or MAU) if needed. |
| **Full platform** | MCP registry + RAG + KG-RAG + multiple agents + multiple bot channels + audit trail, multiple teams | Annual subscription + implementation | **₹18–40+ lakh/year** (or $22K–50K+ USD). Add implementation (₹3–8 lakh) if you do heavy integration. |

**Pricing levers you can use**

- **Per seat** – e.g. analysts/researchers using the platform (e.g. ₹X per seat/month).
- **Per use** – e.g. RAG queries/month or agent runs/month (with a base + overage).
- **Per channel** – e.g. web included, WhatsApp/Telegram as add-on.
- **Outcome-based** – e.g. small base + bonus if “support tickets deflected” or “time-to-answer” hits a target (use only if you can measure and trust their data).

**What to say when they ask “How much?”**

- **Early in the conversation:** “We usually start with a 4–6 week pilot on one use case—RAG or a client bot—so you see the value before a bigger commitment. Pilot is typically in the ₹2–5 lakh range; production depends on scope and usage.”
- **After pilot success:** “For production we have single-use-case plans starting around ₹6–15 lakh/year, and full platform for teams that want RAG, agents, and multiple channels, in the ₹18–40 lakh/year range. We can tailor to your user count and usage.”
- **If they push on cost:** “We can tie part of the fee to outcomes—e.g. analyst hours saved or support deflection—so the ROI is clear.”

**Benchmarking (rough)**

- Indian B2B SaaS for mid-market: often **₹5–25 lakh/year** for a meaningful product.
- AI/ML platforms (abroad): **$20K–100K+**/year for enterprise.
- Your platform (RAG + KG + agents + bots + compliance) is **differentiated**; don’t underprice. Pilot at ₹2–5 lakh and full platform at ₹18–40+ lakh/year is reasonable for a firm with ₹1000 Cr+ AUM and 25K+ clients.

---

## 5. How to Sell to Wright Research

### 5.1 Research First

- **Website & content:** [wrightresearch.in](https://www.wrightresearch.in/) – note their “AI”, “factor investing”, “risk management” messaging.
- **Blog:** [wrightresearch.in/blog](https://www.wrightresearch.in/blog/) – use for language and pain points (e.g. “artificial intelligence”, “factor investing”, “momentum”).
- **News:** “Wright launches AI platform for MF transactions” (Business Standard) – they’re already shipping AI; position your platform as the layer that makes future AI products (RAG, agents, bots) faster and safer.
- **LinkedIn:** Sonam Srivastava and key team – identify Head of Product, Head of Research, CTO if visible; tailor message by role.

### 5.2 Positioning (How to Describe Your Product)

- **One-liner:** “We help quant and research teams ship AI that’s grounded in your data and compliant by design—RAG, knowledge graphs, and agent-based bots—so you can scale research and client experience without rebuilding infra.”
- **For Wright specifically:** “Wright already leads with quant and AI. We add a single platform for RAG on your research, knowledge-graph reasoning over factors and regimes, and agent-based bots (e.g. WhatsApp) so every client can get portfolio and risk answers in plain language, with full auditability for SEBI.”

### 5.3 Entry Points

1. **Pilot:** “RAG + Knowledge-Graph RAG on a slice of your research and factor universe” – outcome: internal “ask research” or draft reports with citations.
2. **Client-facing:** “Agent-based bot (e.g. WhatsApp) for portfolio summary and rebalance alerts” – outcome: higher engagement and lower support load.
3. **Compliance:** “Audit trail and data lineage for any AI recommendation” – outcome: easier SEBI/audit and model risk documentation.

Lead with one concrete pilot (e.g. RAG or one bot), then expand.

### 5.4 Who to Contact & How

- **Primary:** Founder/CEO (Sonam) – vision fit, partnership/pilot decisions.
- **Secondary:** Product / Research / Tech leads – implementation and integration.
- **Channels:**  
  - LinkedIn (warm, short note referencing their AI + quant work).  
  - Email via website or any published contact.  
  - If you have a common connection (Google AI Accelerator, Nasscom, BSE/Worldquant), ask for an intro.

### 5.5 What to Prepare

- **One-pager:** Platform pillars (MCP, RAG, KG-RAG, Agents, Bots) + 3 Wright-specific use cases (research RAG, client bot, audit).
- **Demo:**  
  - RAG over sample “research docs” and “factor glossary” with cited answers.  
  - Simple agent (e.g. “portfolio explainer”) exposed as a bot.
- **Pilot proposal:** 4–6 weeks, one use case (e.g. RAG on research or one WhatsApp flow), success metrics (e.g. time to answer, user satisfaction, audit completeness).

---

## 8. Best Demo for Each Feature

Use one demo per feature; keep each to **3–5 minutes** so the full stack fits in a 25–30 min call. For Wright, use finance-flavored examples; for other prospects, swap in their domain.

| Feature | Best demo | What to show | Why it works |
|--------|-----------|--------------|--------------|
| **MCP Registry & Deployment** | **“One catalog, one click”** | Registry UI: list of MCPs (e.g. “NSE Data”, “Factor Scores”, “Risk API”, “Research Search”). Click one → see version, env vars, health. Click “Use in Agent” → it appears as a tool. Then show the *same* MCP used in two places: a research agent and a client bot. | Proves “one definition, many consumers”; no duplicate integrations. |
| **RAG** | **“Ask research with citations”** | Chat UI. User asks: *“What does our research say about momentum in midcaps in 2024?”* Answer comes back with **inline citations** (e.g. “[Source: Midcap Momentum Note, Dec 2024]”). Click citation → jump to exact passage. Ask a follow-up that needs another doc (e.g. risk framework) → show it pulling from the right doc. | Proves grounded, auditable answers; kills “AI hallucination” concern. |
| **Knowledge-Graph RAG** | **“Why this stock?” in one click** | Ask: *“Why is [Stock X] in the momentum portfolio?”* Show answer that **traces through the graph**: Stock X → has_factor → Momentum, in_sector → Auto, in_regime → “High momentum”. Optionally show a small graph viz (nodes = stock, factors, sector; edges = relationships). Then: *“Which factors work best in high-volatility regimes?”* Answer lists factors with short reasoning from the graph. | Proves explainability and multi-hop reasoning; resonates with quant/factor teams. |
| **Agent Creation** | **“Screener → report draft in one run”** | Create a simple “Research Assistant” agent with tools: MCP (screener/stock list), RAG (research docs). Give one prompt: *“Screen for high momentum, low debt midcaps and draft a 3-bullet summary using our factor definitions.”* Run it live: agent calls screener → gets list, calls RAG → gets definitions, then outputs a short draft with bullets and source mentions. Show the **tool-call log** (which tools, in what order). | Proves “agent = tools + LLM”; shows workflow automation and traceability. |
| **Agent-Based Bots** | **“Same agent, WhatsApp + web”** | Show one agent (e.g. “Portfolio Explainer”) that answers: *“Summarise my portfolio in simple language”* and *“When is my next rebalance?”* Demo it in **two channels**: (1) Web chat widget, (2) WhatsApp (or Telegram). Same answers, same backend. Optional: show a simple “Add to WhatsApp” or “Embed on site” config screen. | Proves “build once, deploy everywhere”; direct link to client engagement. |

### 8.1 Demo Script (Wright-Focused)

**MCP Registry (2 min)**  
“Here’s our registry. Today you might have factor APIs in one system and risk in another. We register them as MCPs—same contract everywhere. So when we build the research agent or the client bot, they both use the same ‘Factor Scores’ and ‘Risk API’ without re-integration.”

**RAG (3 min)**  
“I’ll ask your research corpus—simulated with sample docs. *[Type: What does our research say about momentum in midcaps?]* See the answer and the citations. Every claim ties back to a document. That’s what you need for compliance and analyst trust.”

**Knowledge-Graph RAG (3 min)**  
“Now I ask *Why is [stock] in the momentum portfolio?* The answer comes from the graph: this stock → these factors → this regime. So you get explainability not just from text, but from your factor and regime structure.”

**Agent (3 min)**  
“This agent has two tools: a screener MCP and RAG over your research. One prompt: screen for high-momentum midcaps and summarise using our definitions. *[Run]* It calls the screener, then RAG, then writes the draft. Here’s the log of every tool call—full audit trail.”

**Bots (2 min)**  
“Same ‘Portfolio Explainer’ agent—here in the web chat and here in WhatsApp. One agent, multiple channels. So your clients get the same experience whether they’re on the app or messaging.”

### 8.2 Fallback: No Live Integration

If you don’t have live MCPs or WhatsApp yet:

- **MCP:** Show registry UI with **mock** MCPs (names + “Healthy”); explain “these would be your factor API, risk API.”
- **RAG:** Use a **small public or sample doc set** (e.g. 3–5 PDFs or markdown files) and demo Q&A with citations.
- **KG-RAG:** Use a **tiny graph** (5–10 nodes: 2 stocks, 3 factors, 2 regimes) and one “Why this stock?” and one “Factors in this regime?” question.
- **Agent:** **Single run** with one MCP + one RAG tool; pre-run if needed so it doesn’t fail live.
- **Bots:** Show **web chat only** and say “same agent deploys to WhatsApp/Telegram with one config change.”

### 5.6 Objections to Anticipate

- **“We build in-house.”** – “Your edge is quant and product; our edge is RAG, graphs, and agent infra. We integrate with your models and data via MCP so you keep control and move faster.”
- **“Compliance/SEBI.”** – “We’re designed for audit from day one: every tool call and data source is logged; you get full lineage for any recommendation.”
- **“Cost/priority.”** – “Start with one pilot (e.g. research RAG or one bot). We’ll tie pricing to clear outcomes (e.g. analyst hours saved, support tickets deflected).”

---

## 6. Next Steps

1. **Finalize one-pager and demo** using the feature → Wright need mapping above.
2. **Identify 2–3 contacts** at Wright (LinkedIn + website).
3. **Draft a short outreach** (email/LinkedIn) with: who you are, one sentence on the platform, one Wright-specific benefit, ask for 20-minute call.
4. **Prepare pilot scope** (RAG or bot) with timeline and success criteria so you can propose it on the first call.

---

## 7. One-Paragraph Pitch (Copy-Paste Friendly)

*“Wright Research is already leading India in quant and AI-driven investing. We’re building a platform that helps firms like Wright ship the next wave of AI safely and fast: RAG over your research and factor universe, knowledge-graph reasoning for explainable recommendations, and agent-based bots (e.g. WhatsApp) so every investor can get portfolio and risk answers in plain language. Everything is designed with compliance in mind—full audit trail and data lineage for SEBI and model risk. We’d love to explore a small pilot with you, for example RAG on your research or a client-facing portfolio bot, and show value in 4–6 weeks.”*

---

*Document prepared for pitching an AI platform (MCP registry, RAG, Knowledge-Graph RAG, Agent creation, Agent-based bots) to Wright Research (India).*
