# Article guidelines

Editorial standards for Co-Scaling articles, for human contributors and AI agents.

For the content model, file layout and publishing mechanics, see [articles.md](articles.md). Existing articles in `data/articles/` provide implementation references. When existing content conflicts with these guidelines, follow the guidelines.

## Editorial identity

Engineering-driven, educational, practical, concise, technically accurate and professional without marketing excess.

We explain technology through engineering principles, practical experience and critical thinking. Our objective is to help readers understand not only how something works, but why it matters and when it makes sense to use it.

We write to help readers make better technical decisions, not to sell a service. Commercial content belongs on service pages.

Write articles that we would confidently share with our clients, recommend to another engineer or bookmark ourselves as a technical reference.

## Editorial voice

Our writing should be:

- **Curious:** explore why technologies exist and which problems they solve.
- **Analytical:** explain the reasoning behind engineering decisions.
- **Pragmatic:** focus on practical applications rather than theoretical perfection.
- **Precise:** use accurate technical terminology without unnecessary complexity.
- **Transparent:** acknowledge limitations, uncertainty and trade-offs.
- **Natural:** write like an engineer explaining a subject to another person.

Consistency comes from our editorial values, not from identical article structures.

## Planning: 5 Ws and H

Answer these questions before writing. They are a research checklist, not an article template.

- **What** is the concept?
- **Why** does it matter?
- **Who** benefits from it?
- **When** should it be used, and when should it not?
- **Where** does it fit within a system?
- **How** does it work?

Also establish:

- The central question the article answers, in one sentence.
- What the reader should be able to decide or do after reading.
- The intended audience.
- The search intent.
- One primary keyword and relevant supporting terminology.
- The article's distinctive angle.
- The reliable sources supporting the article.
- The practical knowledge readers should retain.

Do not mechanically convert these questions into identical headings.

## Originality and engineering perspective

Every article should contribute something beyond summarizing existing documentation.

Include at least one meaningful original contribution:

- An engineering observation.
- A practical implementation example.
- An architectural explanation.
- A decision framework.
- An original comparison.
- A tested experiment.
- A verified production experience.
- An explanation of a common misconception.

Explain the reasoning behind recommendations, not just their benefits.

Be willing to recommend simpler or alternative solutions when they better fit the requirements, even if they differ from the technologies Co-Scaling typically uses.

Clearly distinguish illustrative scenarios from actual implementation experiences.

Never invent engineering experience, statistics, benchmarks, project details or client outcomes. Portfolio references must match `data/projects.ts` and the Work translations.

## Purpose, focus and narrative

An article answers one central question for one reader. Readers should understand its purpose from the introduction and be able to follow how each section leads to the next.

- **State the purpose early.** By the end of the introduction, the reader knows the question the article answers and what they will be able to decide or do afterwards.
- **Keep one narrative thread.** Each `h2` section answers the question a reader would naturally ask after the previous one. If a section could be removed without breaking that chain, remove it or move it elsewhere.
- **Use one running example.** Follow the same realistic scenario through the article instead of introducing a new example in every section.
- **Prefer depth on the main question over breadth.** Cover what the reader needs to make the decision. Version-specific APIs, configuration details and edge cases belong in a dedicated follow-up article unless they are central to the question.
- **Write transitions.** A short sentence linking one section to the next is often what keeps a reader engaged.
- **End with the outcome.** The final section returns to the central question and leaves the reader with a clear way to apply the answer. Do not summarize every section.

Signs that an article has lost focus:

- The introduction promises one thing, but most sections explain something else.
- Several sections could appear in any order.
- The article introduces many concepts that are defined but never used again.
- Caveats and exceptions take up more space than the main explanation.
- A reader cannot say in one sentence what the article helped them decide.

When research produces more material than one article can carry, keep the material that serves the central question and propose the rest as separate articles.

## Co-Scaling perspective

Every article should make clear why Co-Scaling is writing about the subject and how it relates to the way we work. This connection comes from engineering perspective, not promotion.

Appropriate ways to connect an article to Co-Scaling:

- How we approach the decision or problem, stated as our engineering position and approved by a human contributor.
- Verifiable examples from the Co-Scaling website or codebase.
- Verified portfolio projects from `data/projects.ts` and the Work translations, described only with facts those sources or a human contributor confirm.
- A natural link to the most relevant service page or to the contact page, where it helps a reader who wants to go further.

Do not:

- Invent client situations, project architectures, decisions or outcomes. When a project example would help but its details are not documented, ask a human contributor to supply them.
- Turn the article into a sales pitch. Keep commercial content on service pages.
- Add a Co-Scaling section that does not connect to the article's central question.

## Writing rules

- Start directly with the subject, a practical problem or a meaningful engineering observation.
- Use descriptive headings and focused paragraphs.
- Develop explanations through natural prose rather than excessive bullet points.
- Vary sentence length and paragraph structure naturally.
- Explain concepts through concrete, realistic examples.
- Cover limitations and trade-offs, including unsuitable use cases.
- Distinguish established technical facts from engineering opinions.
- Define unfamiliar terms and acronyms when first introduced.
- Adapt technical depth to the intended audience.
- Avoid repeating the same information across the introduction, body, FAQ and conclusion.
- Avoid exaggerated claims, unnecessary jargon and keyword stuffing.
- Say what a technique does not guarantee, such as accuracy, security, indexing, rankings, rich results or performance.
- Add natural internal links to related articles, services and verified portfolio projects.
- Prefer technology-independent explanations when discussing general architectural concepts.
- Prioritize usefulness over length.

Approximately 800–1,500 words suits most articles, with four to six `h2` sections. This is a guideline, not a target. Before exceeding it, check whether the additional material serves the central question or belongs in a separate article. A reading time above about 8 minutes is a signal to review the scope.
## Reader experience and editorial style

Co-Scaling articles are technical publications, not internal documentation or implementation manuals.

Take inspiration from high-quality engineering blogs and educational publications such as Medium, web.dev and freeCodeCamp.

Our articles should be engaging enough to finish, educational enough to remember, reliable enough to reference and useful enough to bookmark or share.

### Writing approach

- Build each article around one meaningful central idea.
- Begin with an interesting problem, observation or question.
- Create curiosity before introducing technical complexity.
- Develop explanations progressively through a coherent narrative.
- Explain why a concept matters before describing its implementation.
- Use concrete examples, analogies and engineering observations when they improve understanding.
- Write natural prose with focused paragraphs and varied sentence lengths.
- Connect sections naturally rather than presenting disconnected explanations.
- Prefer meaningful insights over exhaustive coverage.
- Introduce technical details only when they serve the article's educational purpose.

### Balance between editorial and technical content

- Do not turn introductory articles into implementation manuals.
- Use short code examples to clarify concepts rather than reproduce implementations.
- Use tables, lists and diagrams selectively.
- Avoid excessive headings, repetitive explanations and forced FAQs.
- Preserve practical resources, such as decision frameworks and validation checklists, when they provide lasting value.
- Maintain technical precision and reliable primary references.

### Reader value

Before delivering an article, consider whether a reader would:

- Continue reading after the introduction.
- Understand the subject more clearly.
- Discover a meaningful insight.
- Remember the article's central idea.
- Trust its technical explanations.
- Bookmark it for future reference.
- Confidently share it with another person.

Write articles people want to read, not merely articles that contain everything they need to know.

### Avoid generic AI and marketing language

Avoid habitual use of expressions such as:

- In today's rapidly evolving digital landscape.
- Game-changing or revolutionary.
- Unlock the power of.
- Cutting-edge solutions.
- Seamlessly integrate.
- Whether you're a beginner or an expert.
- Let's dive into.
- It is important to note that.

Replace vague benefits with concrete technical explanations.

Do not artificially humanize content through deliberate grammatical errors, fabricated anecdotes, unnecessary informality or attempts to bypass AI detection.

## Article structure

Adapt the structure to the subject and intended audience.

### Required

- An `intro` block that establishes the subject, problem or purpose of the article.
- Body sections using `heading` level 2 and subsections using level 3.
- A logical heading hierarchy without skipped levels.
- The page title as the only `h1`.
- A references section containing relevant primary sources.

### When useful

- A table of contents.
- Practical examples.
- Architecture diagrams.
- Comparison tables.
- Short code snippets.
- Implementation considerations.
- Decision frameworks.
- A key takeaways section.
- A conclusion.
- An FAQ.

Use FAQ questions only when they address meaningful reader concerns that the article body has not already sufficiently answered.

Do not force every article to contain the same number of sections, FAQs, code examples or conclusions.

## Technical content

Use the existing article content model and supported blocks.

| Need | Block |
| --- | --- |
| Section, subsection | `heading` level 2 / 3 |
| Bold, italic, inline code, links | Inline `strong`, `em`, `code`, `link` |
| Lists | `list` (`ordered: true` for steps) |
| Comparison, reference values | `table` with a `caption` |
| Quotation or key principle | `quote` |
| Diagram, screenshot | `image` with descriptive `alt` and optional `caption` |
| Code, commands, configuration | `code` with a `language` |

Use tables, diagrams, lists and code blocks when they improve understanding, not simply to decorate the article.

### Code blocks

- Keep snippets short and focused, approximately 5–20 lines.
- Never paste complete applications, large components or unnecessary boilerplate.
- Set `language` using a supported identifier: `ts`, `tsx`, `js`, `json`, `css`, `bash`, `http` or `text`.
- Use `text` for pseudocode, architecture diagrams or unsupported languages.
- Do not extend syntax highlighting or introduce additional dependencies unless explicitly requested.
- Mark partial examples using an appropriate comment or accompanying caption.
- Explain what the snippet demonstrates in the caption or surrounding paragraphs.
- Verify code examples against the relevant technology version.
- Test executable examples before publication.
- Use placeholder domains such as `example.com`, never real client URLs.
- Never expose credentials, secrets or private infrastructure information.
- Code is always rendered left to right, including on Arabic pages.
- Wrap identifiers in inline `code` inside Arabic sentences.

The objective is to explain engineering concepts, not reproduce entire codebases.

## Sources and technical accuracy

Prefer primary sources:

- Official technical documentation.
- Original academic research papers.
- Recognized technical standards and specifications.
- Official open-source repositories.
- First-party engineering publications.

Use third-party publications as complementary references when appropriate.

AI-generated explanations are not independent sources.

### Verification rules

- Verify substantive technical claims against reliable sources.
- Confirm that referenced documentation applies to the technology version being discussed.
- Reference original research when explaining research-based concepts.
- Never invent references, quotations, statistics or benchmarks.
- Distinguish measured results from theoretical expectations.
- Clearly communicate assumptions and limitations.
- Do not present vendor-specific behavior as a universal technical principle.
- Link to relevant source pages rather than generic documentation homepages whenever possible.
- Paraphrase source material using our own explanations and reasoning.
- Avoid unsupported guarantees about performance, security, scalability, accuracy or SEO.

A references section alone does not replace fact-checking.

## Human-first writing and AI assistance

Co-Scaling follows a human-first, AI-assisted editorial process.

Human contributors remain responsible for the article's perspective, engineering judgment, accuracy and final approval.

AI may assist with:

- Topic research and brainstorming.
- Identifying reliable sources.
- Organizing article outlines.
- Exploring alternative explanations.
- Reviewing technical reasoning.
- Suggesting focused code examples.
- Improving grammar, clarity and readability.
- Identifying unsupported claims.
- SEO optimization.
- Translation and localization.

AI must not:

- Invent engineering experiences, project details or client outcomes.
- Fabricate sources, author credentials or research findings.
- Introduce unsupported technical recommendations.
- Replace meaningful human editorial contributions.
- Modify approved engineering opinions without review.
- Generate repetitive content primarily to increase search visibility.
- Publish articles without human approval.

An AI-generated article is a draft, not a publication-ready article.

When integrating approved content into the codebase, preserve its wording, editorial intent and technical meaning. Do not independently rewrite it unless explicitly requested.

## Editorial workflow

1. Select the topic, audience and search intent.
2. Research reliable sources.
3. Establish the article's distinctive angle.
4. Prepare and approve an outline.
5. Develop content through human writing and AI assistance.
6. Verify technical claims and test code examples.
7. Perform human technical and editorial review.
8. Optimize metadata and internal links.
9. Translate and localize the approved content.
10. Integrate the article using the existing content model.
11. Validate rendering, translations and SEO.
12. Publish only after approval.

Research with SEO in mind. Write for humans. Optimize for search engines.

## Categories

Every article belongs to one primary category:

- `web-development`
- `seo`
- `cms`
- `ai`

Choose the category according to the article's primary subject, not according to every technology it mentions.

Reuse the existing centralized category definitions and localized labels.

`All` is a listing filter, not an article category.

Do not introduce new categories without an explicit editorial decision.

## Multilingual versions

- Every translation carries the same technical meaning.
- Adapt titles, headings, examples and vocabulary to the language.
- Avoid literal translations that reduce clarity or natural readability.
- Keep code, commands, identifiers and product names unchanged.
- Preserve the original engineering reasoning and editorial tone.
- Adapt keyword usage naturally to each language.
- Localize headings, FAQ, captions, `coverAlt`, `seo.title` and `seo.description`.
- Heading anchors are generated per language; check that "On this page" links resolve.
- Reading time is computed from each translation; never hardcode it.
- Treat AI-generated translations as drafts requiring human review.
- Never publish incomplete or unreviewed translations.

French and Arabic articles should read naturally in their respective languages, not like translated English articles.

## SEO checklist

SEO supports useful content; it must not compromise editorial quality.

Before writing:

- Identify the primary search intent.
- Select one primary keyword and relevant supporting terminology.
- Establish the intended audience.
- Avoid duplicating the purpose of an existing article or service page.
- Identify relevant internal linking opportunities.

After writing:

- Provide a unique localized `seo.title` and `seo.description`.
- Use approximately 60 characters for titles and 150–160 characters for descriptions as flexible guidelines.
- Use the primary keyword naturally where relevant.
- Ensure one `h1` and a logical heading hierarchy.
- Provide descriptive alt text and descriptive link text.
- Add contextual internal links.
- Verify external references.
- Reuse the existing centralized SEO architecture.
- Ensure canonical URLs, hreflang, sitemap inclusion and article structured data remain correct for published language versions.

Never sacrifice readability or technical accuracy to satisfy keyword targets.

## Authorship and publication dates

- Credit the human author or contributors responsible for the article.
- Use the organization author when no individual is credited.
- Never invent author contributions or credentials.
- Never attribute AI-generated drafts to an individual without their approval.
- Never change a published slug without an explicit migration decision and appropriate redirect.
- Preserve `publishedAt` as the actual original publication date.
- Set `updatedAt` only for meaningful revisions, using the real date the revision was published.
- Never fabricate or backdate publication dates.
- AI-assisted writing does not remove human responsibility for the published content.

## Before publishing

### Editorial review

- [ ] The article has a clear purpose, audience and distinctive angle.
- [ ] The introduction states the central question, and every section advances it.
- [ ] The article follows one narrative thread and, where useful, one running example.
- [ ] The scope fits one article; excess material is proposed as separate articles.
- [ ] The connection to Co-Scaling is clear, verified and free of promotion.
- [ ] The article provides meaningful original value.
- [ ] The writing is natural, clear and free from unnecessary repetition.
- [ ] Technical recommendations include relevant limitations and trade-offs.
- [ ] Human editorial and technical review is complete.

### Technical accuracy

- [ ] Facts and version-specific details checked against reliable primary sources.
- [ ] References are relevant, accessible and accurate.
- [ ] No invented figures, outcomes or project details.
- [ ] Illustrative scenarios are distinguishable from actual experience.
- [ ] Executable code examples have been tested.
- [ ] No unsupported technical guarantees.

### Multilingual and SEO validation

- [ ] All three languages reviewed by fluent readers.
- [ ] Localized metadata and category labels are correct.
- [ ] Heading anchors and table of contents links resolve.
- [ ] Internal and external links are valid.
- [ ] Publication dates and authorship are accurate.
- [ ] Canonical URLs, hreflang and structured data are correct.

### Implementation and publication

- [ ] Article follows the existing content model.
- [ ] Article renders correctly in LTR and RTL.
- [ ] Code blocks, tables and images render correctly on mobile.
- [ ] `pnpm check:links -- --build` passes.
- [ ] Status remains `draft` or `demo` until review is complete.
- [ ] Status is set to `published` only after explicit approval.

Our objective is to create articles that engineers can trust, businesses can understand and readers can confidently use as technical references.