# Retrospective

This is a Codex-assisted engineering retrospective based on the recorded work. Ratings are provisional assessments of the project for the applicant to review.

## 1. The hardest bug

The most consequential failure mode was counting savings twice when two prices apply to the same request. A workload with a repeated prefix and a flexible deadline makes both discounts look attractive. Looking at the totals alone can miss the mistake because even an inflated estimate may still sit below the baseline. The useful question was which tokens each discount actually covered.

The investigation started with Groq’s published rule about cached inputs in batch jobs. I used a deliberately extreme fixture with all input repeated and every request eligible for batch. The final bill should be half the synchronous list price. Crediting a cache discount on top of that would immediately break the test. A second fixture split the workload in half and priced one cold write and 499 warm reads by hand.

The implementation compares the two strategies and attributes only the incremental gain to batching. It repeats the calculation on the destination model after a switch. This was a design defect caught while building tests. There is no evidence that a deployed user encountered it.

## 2. A decision reversed

The first editor accepted any model identifier. At the time that was useful because the rate research was incomplete and the immediate goal was to capture a workload without blocking on catalog work. It also made the initial domain guard small. A nonempty string was enough to retain a draft.

Once actual prices entered the calculation, that flexibility became a liability. A typo, an obsolete alias or a valid model paired with the wrong provider could leave the app without a defensible rate. Falling back to an approximate price would defeat the point of a calculator someone might bring to a budget review.

The second iteration populated model options from the selected provider and introduced a separate catalog lookup. Old drafts with unknown identifiers remain visible for correction. Changing providers refreshes the available models. The cost is ongoing catalog maintenance and a smaller set of supported workloads. That trade is acceptable when the alternative is publishing an estimate whose source nobody can verify. A future import flow should preserve unresolved rows for the same reason.

## 3. Intake prompt and validation

The hardest prompt design question was what to do with information a visitor leaves out. Consider this synthetic example.

> Our support bot uses a GPT-class model for forty thousand chats. We also tag tickets overnight.

There is no exact model, output length or count for the tagging workload. A polished form filled with plausible numbers would make those assumptions look measured. The current instruction separates distinct workloads, asks for exact catalog pairs and requires a list of inferred fields. Review happens before the engine runs. The tester can change a value and see its marker disappear.

The reproducible failure was in the contract. A synthetic object pairing Google with gpt-6-luna passes separate provider and model enums. A catalog lookup now rejects that combination. Range checks and inference-key validation handle further malformed cases. The prompt also asks for an empty list on unrelated text, which sends the visitor back to manual entry.

No live early prompt failure was recorded. The example above is an evaluation case, and a real before-and-after model comparison remains outstanding.

## 4. AI assistance and verification

OpenAI Codex assisted across the five build sessions. It read the brief, drafted the delivery plan, wrote TypeScript modules, researched provider pages, generated test fixtures and helped prepare this documentation. It also operated local build tools and ran browser checks against synthetic workloads. Groq serves a different purpose in the product. Its only responsibility is to convert a description into a draft.

A concrete mistake came from an automated edit on Windows. The generated Python command wrote a Unicode arrow using the default Windows encoding. The write failed and left the editor file incomplete. The team could recover the previous version from the preceding commit because the changes had been separated by responsibility. The edit was reapplied with explicit UTF-8 and the type check and production build were rerun.

A passing test cannot establish benchmark quality, a customer quotation or successful email delivery. Those claims need separate evidence. The project distinguishes mocked provider tests from delivery, and the customer research notes distinguish published material from conversations. The applicant should personally review these choices before presenting them in an interview.

## 5. Provisional self-assessment

- **Discipline, 8/10.** The work spans five distinct calendar dates with focused commits and daily records, although the estimated hours describe assisted sessions and a sixth entry still needs to be recorded.
- **Code quality, 8/10.** Separate domain, catalog, validation and delivery modules make the pricing behavior testable, while the growing manual DOM code would benefit from smaller rendering functions and a reusable browser test harness.
- **Design sense, 7/10.** A sample workload, visible assumptions and a comparison table help a visitor try the product without credentials, but the amount of information presented on one screen needs feedback from actual mobile users.
- **Problem-solving, 8/10.** Destination pricing and conservative discount attribution address the central accounting risk, though the single warm-prefix assumption remains optimistic for traffic spread over many days.
- **Product thinking, 6/10.** Showing the result before contact capture and acknowledging small savings respect the visitor’s time, while the acquisition assumptions and willingness to book a call remain untested with paying teams.
