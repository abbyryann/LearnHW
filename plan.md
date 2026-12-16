# Payoff Matrices: Guided Lesson and Practice

## Goal

Create an economics activity that teaches students to read a payoff matrix, find each firm's dominant strategy, and identify a Nash equilibrium. Walk through one complete example, then let students answer those questions for a different matrix.

## Follow the existing style guide

- Use `app/src/admin/StyleGuide.tsx` as the component reference and `app/src/index.css` as the canonical source for typography, colors, spacing, and layout. Put any new widget-specific styles in `app/src/secondary.css`, scoped to this activity.
- Use the existing Source Sans typography, square corners, white panels, HW red accents, and approved `--hw-*` color tokens. Reuse `.page`, `.container`, `.panel`, `.btn`, and existing form styles.
- Use `WidgetShell` for lesson controls, the central matrix, and supporting explanations. Stack these areas on small screens without changing the matrix's orientation.
- Keep instructions brief and use visible labels alongside any highlighting. Use semantic table headers, keyboard-accessible controls, visible focus indicators, and an accessible feedback announcement.

## 1. Introduce the matrix

Start with these explanations:

> A payoff matrix shows what each firm earns for every combination of choices. Each firm chooses independently, without knowing the other firm's choice. A larger payoff is better for that firm.

Place this sentence immediately above the worked-example matrix:

> Firm A (across the top, with its profit at the top of each box) and Firm B (down the left, with its profit at the bottom of each box) are independently choosing a High Price or Low Price plan; profits are in millions of dollars.

Keep this arrangement throughout the activity:

```text
                              Firm A
                      High Price    Low Price
                   ┌─────────────┬─────────────┐
        High Price │    A: 8     │    A: 10    │
                   │    B: 8     │    B: 3     │
 Firm B            ├─────────────┼─────────────┤
        Low Price  │    A: 3     │    A: 5     │
                   │    B: 10    │    B: 5     │
                   └─────────────┴─────────────┘
```

In the interface, render a semantic table with Firm A above the column headings and Firm B to the left of the row headings. Display two vertically stacked, explicitly labeled payoffs in each cell: `A: …` above `B: …`. Do not rely on the usual ordered-pair convention, which could be confusing with this layout.

Explain one cell: “If A chooses Low Price and B chooses High Price, use the right column and top row. A earns $10 million and B earns $3 million.”

## 2. Walk through dominant strategies

Define a strictly dominant strategy in plain language:

> A strictly dominant strategy gives a firm a higher payoff regardless of what the other firm chooses. We will call this a dominant strategy in this activity.

Use a prompted, click-based walkthrough. Keep the matrix visible and show the comparisons for one firm at a time, highlighting only that firm's payoffs. Do not require arrow keys or use them to advance the lesson.

After showing A's comparisons, prompt: **“Click the box for Firm A's dominant strategy.”** Make A's column header boxes clickable; selecting one selects and outlines the entire column. After a correct answer, explain why it works, then prompt: **“Click the box for Firm B's dominant strategy.”** Make B's row header boxes clickable; selecting one selects and outlines the entire row. Keep the other firm's header boxes inactive during each prompt. A strategy is a whole row or column, so reserve individual payoff-cell selections for Nash equilibrium.

An incorrect click gives a comparison-based hint and allows another attempt. A correct click reveals the reasoning and a **Continue** button to the next prompt. Provide a **Review explanation** button for revisiting earlier reasoning. Clicking or tapping is the primary interaction; retain Tab and Enter/Space access to the same buttons for accessibility.

1. **A's choice when B chooses High Price.** Hold the top row fixed. Compare A's top numbers across that row: High Price earns 8; Low Price earns 10. A prefers Low Price.
2. **A's choice when B chooses Low Price.** Hold the bottom row fixed. Compare A's top numbers: High Price earns 3; Low Price earns 5. A again prefers Low Price. Therefore, A's dominant strategy is Low Price.
3. **B's choice when A chooses High Price.** Hold the left column fixed. Compare B's bottom numbers down that column: High Price earns 8; Low Price earns 10. B prefers Low Price.
4. **B's choice when A chooses Low Price.** Hold the right column fixed. Compare B's bottom numbers: High Price earns 3; Low Price earns 5. B again prefers Low Price. Therefore, B's dominant strategy is Low Price.

Emphasize the reading rule: **For A, compare across a row. For B, compare down a column. Always compare that firm's own payoffs.**

## 3. Walk through Nash equilibrium

Define the concept:

> A Nash equilibrium is a combination of choices where neither firm can earn more by changing its own choice while the other firm keeps its choice fixed.

Explain that a **best response** is a firm's highest-paying choice given the other firm's choice. A cell is a Nash equilibrium when both firms are playing a best response.

Use the worked example to demonstrate:

1. Mark A's best response in each row and B's best response in each column, using labels as well as styling.
2. Prompt **“Click the payoff box where neither firm can improve by changing its choice alone.”** Make each payoff cell a clickable answer. The correct box is **A: Low Price; B: Low Price**, with profits **A: 5; B: 5**, where both best-response marks meet. Give a hint and allow another attempt after an incorrect click.
3. Hold B at Low Price. If A alone changes to High Price, A's profit falls from 5 to 3.
4. Hold A at Low Price. If B alone changes to High Price, B's profit falls from 5 to 3.
5. Neither can improve by changing alone, so this is the unique Nash equilibrium.

Point out that both firms would earn 8 at High Price, but either could increase its own payoff to 10 by switching alone. The largest combined payoff does not determine Nash equilibrium.

Clarify that a firm can have no dominant strategy and still be part of a Nash equilibrium. Some matrices have multiple pure-strategy equilibria or none. This introductory activity asks only about **pure strategies**, where each firm chooses one plan for certain; it does not solve for mixed strategies.

## 4. Let the student try a new matrix

After the walkthrough, show a **Try a new matrix** button. Start practice with a fresh, unmarked matrix and hide all solutions until the student checks an answer or requests help.

Place this sentence immediately above the practice matrix:

> Firm A (across the top, with its profit at the top of each box) and Firm B (down the left, with its profit at the bottom of each box) are independently choosing a Basic or Premium plan; profits are in millions of dollars.

```text
                              Firm A
                         Basic        Premium
                   ┌─────────────┬─────────────┐
        Basic      │    A: 6     │    A: 9     │
                   │    B: 7     │    B: 2     │
 Firm B            ├─────────────┼─────────────┤
        Premium    │    A: 4     │    A: 7     │
                   │    B: 5     │    B: 6     │
                   └─────────────┴─────────────┘
```

Prompt students to complete these three tasks in order using the matrix itself:

- **“Click the box for Firm A's dominant strategy.”** Click Basic or Premium in A's column header boxes, or click a separate **No dominant strategy** button. Outline the selected column without marking it correct before checking.
- **“Click the box for Firm B's dominant strategy.”** Click Basic or Premium in B's row header boxes, or click a separate **No dominant strategy** button. Outline the selected row without marking it correct before checking.
- **“Click every payoff box that is a Nash equilibrium.”** Click or tap payoff cells to toggle their selection. Offer a mutually exclusive **No pure-strategy Nash equilibrium** button. Require an explicit selection so a skipped question is not treated as an answer.

Provide **Check answer**, **Hint**, **Try again**, and **Show solution** controls for the current prompt. Checking should give feedback and explain incorrect comparisons without clearing the student's choice. After a correct answer, offer **Continue** to the next prompt. Hints should first remind students which direction to compare; a further hint can show one comparison. Reveal only the current task's solution when requested, preserving the unanswered tasks. Show the full solution after all tasks are answered correctly or explicitly revealed.

### Practice answer key (hidden in the interface until revealed)

- **A: Premium.** If B chooses Basic, 9 > 6. If B chooses Premium, 7 > 4. Premium is strictly dominant for A.
- **B: No dominant strategy.** If A chooses Basic, B prefers Basic because 7 > 5. If A chooses Premium, B prefers Premium because 6 > 2. B's best choice depends on A's choice.
- **Unique Nash equilibrium: A Premium, B Premium**, with profits A: 7 and B: 6. A would fall to 4 by switching alone, and B would fall to 2 by switching alone.

This example checks that students understand why both firms do not need dominant strategies for an equilibrium to exist.

## 5. Implementation plan

1. Add the activity under `app/src/widgets/econ/payoff-matrix/`, with a React lesson/practice component and a small pure TypeScript model for payoff comparisons.
2. Store each cell with named `a` and `b` payoffs, indexed by B's row and A's column. Keep firm labels, plan labels, scenario text, and payoff units in the example data.
3. Compute dominant strategies and pure-strategy Nash equilibria from the same data used to render the matrix. Strict dominance requires a greater payoff for every opposing choice. Best responses include ties; a Nash cell must be a best response for both firms. Explain ties as equally good choices and do not label a tied strategy strictly dominant.
4. Keep walkthrough step, practice selections, hints, and feedback in separate state. Reset practice answers and revealed highlights when starting a new attempt; preserve answers when checking them.
   Render strategy header boxes as buttons within semantic table headers. Render each selectable payoff box with a full-cell button and accessible name containing both plans and both payoffs. Use `aria-pressed` for selections. Only the current prompt's answer controls should be active, and retain prior confirmed answers as labeled summaries. Use distinct text labels for selected answers and confirmed correct answers. Do not add arrow-key lesson navigation.
5. Register `/econ/payoff-matrix` using the existing route pattern in `app/src/App.tsx`, and add a Payoff Matrices card to `app/src/pages/Econ.tsx`.

## 6. Acceptance checks

- The worked example appears before practice and demonstrates every comparison for both firms.
- Every matrix has the explanatory sentence directly above it, Firm A across the top, Firm B on the left, and A's payoff above B's in every cell.
- Verify the comparison model with the two examples above, a tied-payoff case, a case with multiple pure equilibria, and a case with no pure equilibrium.
- Practice accepts “No dominant strategy,” checks equilibrium selections as a complete set, and does not reveal answers before submission or an explicit request.
- Feedback distinguishes a dominant strategy (one firm's choice) from a Nash equilibrium (a combination of both firms' choices).
- Both the walkthrough and practice explicitly prompt clicks on A's column header box, B's row header box, and then the Nash payoff box(es). Incorrect clicks allow retries; no stage requires arrow keys.
- Verify keyboard operation, feedback announcements, and matrix readability on narrow screens. Preserve row and column relationships when the layout stacks.
- Run the app's relevant model tests and build when implementing the activity. This planning change itself requires only document review.
