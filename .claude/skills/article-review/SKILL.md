---
name: article-review
description: Plan, search, analyse and write a review article (literature review) from multiple papers/PDFs using a 6-step workflow — foundation, source curation, synthesis matrix, research-gap mapping, narrative structure, statistical-integrity check. Use when the user wants to write a review article, a literature review chapter, a gap analysis, or to synthesise several papers on a topic (Arabic or English requests, e.g. "اكتب لي ريفيو آرتكل", "مراجعة أدبيات", "حدد الفجوة البحثية").
---

# Article Review (AI-Assisted Review Article Workflow)

Based on the lecture "AI-Assisted Review Article Conducting — Architecting the Literature Review"
(Asst. Prof. Nabeel Salih Ali, ITRDC, University of Kufa — SERAJ initiative).

A review article synthesises existing literature to identify research gaps **without presenting new data**.
Its sole purpose is to justify why further (or the user's own) research is needed.

## Review article vs. original research

| Original research (IMRaD) | Review article |
|---|---|
| 1. Abstract & Keywords | 1. Abstract & Keywords |
| 2. Introduction | 2. Introduction |
| 3. Materials & Methods | 3. Relevant **thematic sections** |
| 4. Results | 4. Discussion |
| 5. Discussion & Conclusions | 5. Conclusions & **Future directions** |

Always produce the review-article structure, never IMRaD, unless the user asks for a systematic review with a methods section.

## Workflow — run the steps in order, confirm with the user at each checkpoint

### Step 1 — Define the foundation
Ask for (or propose and confirm):
- **Topic**: a clearly defined, relevant research area.
- **Objectives**: the specific questions the review must answer.
- **Scope**: boundaries (years, populations, settings, methods, languages, document types).
- **Lens**: theoretical framework (broad established theory that explains the phenomenon) vs. conceptual framework (specific variables and their hypothesised relationships). State which one the review uses.

Output a one-paragraph "review brief". Checkpoint: user approves the brief.

### Step 2 — Gather and curate sources (Searching step)
1. Turn the brief into a **search prompt** with: the proposed contribution, the core capabilities/variables, the target setting or dataset, the goal (gap analysis + strong baselines), and permission to include near-neighbour literature. Template:
   > Search for academic papers relevant to [contribution] in [setting]. Centre the search on [capability A], [capability B], [capability C]. Use [dataset/population] as a key target setting. The goal is to support a gap analysis showing what is still missing and to identify strong baselines. Stay close to [core combination], but include near-neighbour literature on [related area] when relevant, even if it does not use [dataset].
2. Search with the available literature tools (e.g. Consensus, Scite, PubMed, Semantic Scholar/OpenAlex, web search). Tell the user they can also run the same prompt in SciSpace, Undermind, Consensus or ChatGPT and send back the PDFs.
3. Curate with judgement — citation managers store, they do not think:
   - Prefer peer-reviewed databases (Web of Science, Scopus, PubMed, JSTOR, IEEE).
   - **Go to the primary source** — never cite a claim only through someone else's review ("telephone game"; e.g. the spinach-iron myth).
   - **Include grey literature** where relevant (government white papers, PhD theses with null results, World Bank/WHO/NHS reports) to counter publication bias.
   - Note recency; suggest alerts so the review is not obsolete at submission.
4. Output a source table: `# | Author (Year) | Title | Venue | Type (primary/review/grey) | DOI | Include? reason`.

**Never invent a paper, author, DOI or finding.** Cite only what was retrieved or supplied by the user; mark anything unverified.

### Step 3 — Evaluate and synthesise (Analysis step)
Build a **synthesis matrix** — rows = papers, columns = themes:
`Study | Aim | Method/design | Sample/dataset | Key findings | Limitations | Theme(s) | Agrees/disagrees with`

Then:
- **Summarise key studies** — the most impactful works and their key findings.
- **Categorise** — by common themes, methodologies, results.
- **Identify trends** — emerging technologies, new methods, evolving theories.
- **Flag contradictions** — where studies disagree and why (method, sample, context, time).
- **Interrogate methodology** — do not treat findings as facts:
  - Sample size: large enough to generalise?
  - Context: still relevant (date, place, population)?
  - Bias: who funded/sponsored it? conflicts of interest?

Write horizontally across themes, not vertically per author. Avoid the **"laundry list"** ("Smith said X. Jones said Y."). Put disagreeing authors in the same paragraph and explain the disagreement.

### Step 4 — Identify the research gap
Use the "Gap Hunter" analysis on the curated sources:

> As an expert research mentor in [discipline], identify at least three categories of research gaps — (a) methodological, (b) theoretical, (c) empirical/contextual. For each: (1) one-sentence description, (2) an example paper or finding that shows the gap, (3) a suggested research question. Present as a table with citations.

Gap taxonomy to check against:
| Gap | Meaning |
|---|---|
| Evidence | Evidence is missing from a body of research |
| Knowledge | Desired knowledge does not exist in the field |
| Practical-knowledge | Practitioners' actual behaviour differs from what research advocates |
| Methodological | A different method is needed for new insight or to avoid distortion |
| Empirical | Previous findings need empirical verification |
| Theoretical | A theory has not been applied to this area |
| Population | A demographic or sample size is under-represented |

Instruments: systematic/scoping mapping, forward & backward citation analysis, problematisation (challenging assumptions of existing theories).

**Always state the gap explicitly** — never end with "many people have written about this". Use the **funnel and bridge**: broad context → specific themes → explicit gap → bridge to the proposed study/method.

### Step 5 — Structure the narrative
Choose one organisation and say why:
- **Chronological** — when the evolution of an idea over time is the core story.
- **Thematic** (default, most common) — general themes → specific sub-themes; best for synthesising many authors on the same variables.
- **Methodological** — when the review's point is to correct or innovate on past research techniques.

Article outline:
1. Title, Abstract (structured: background, aim, scope, main findings, gaps, conclusion), Keywords
2. Introduction — context, problem, objectives, scope, contribution of this review
3. Thematic sections (from the matrix), each ending with a mini-synthesis
4. Discussion — trends, contradictions, research gaps table
5. Conclusion — key findings summary, implications for the field, future-research suggestions
6. References (consistent style, APA by default)

### Step 6 — Statistical rigor and integrity check
Before finalising, stress-test every quantitative claim in the reviewed papers and in the draft:
- **P-hacking / data dredging** — many tests, dropped data points, p just under 0.05 → flag; inflates Type I errors.
- **Survivorship bias** — only successful cases/subjects analysed → flag.
- **Statistical vs. clinical/practical significance** — tiny effect in a huge sample (e.g. 1 mmHg BP drop) is not meaningful; report effect sizes and CIs.
- Do not over- or under-state harms or effects; misapplied statistics are an ethics violation in biomedical work.

## Wrap-up deliverable
End every review with three parts:
1. **Key findings summary** — the most important takeaways.
2. **Implications** — how the findings influence the field or practice.
3. **Future research** — concrete research questions / new angles (from the gap table).

## Hazard checklist (run on the final draft)
- [ ] Not a laundry list — paragraphs synthesise across authors.
- [ ] Primary sources checked, not second-hand claims.
- [ ] Findings interrogated (sample, context, bias), not accepted as facts.
- [ ] Grey literature considered where relevant.
- [ ] Research gap stated explicitly and bridged to future work/method.
- [ ] Statistical claims checked for p-hacking, survivorship bias, effect size.
- [ ] Every citation real and traceable (DOI/URL); none fabricated.

## Working with the user's PDFs
When the user supplies multiple PDFs: read each, fill the synthesis matrix row by row, then run Steps 3–6. Quote page numbers for key claims. If a PDF is unreadable or off-scope, say so instead of guessing its content. The researcher makes the final decisions; AI is the assistant.
