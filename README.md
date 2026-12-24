# Next Shift · V2

**Adaptive Retail Coaching Platform**  
Clément Pinard · Developers Institute · Hackathon 1 · Solo project

**[Browse the V2 source and tests](https://github.com/clementAIOR/NextShift/tree/feature/next-shift-v2)** · [Download V2 as a ZIP](https://github.com/clementAIOR/NextShift/archive/refs/heads/feature/next-shift-v2.zip) · [Watch the two-minute demo](https://drive.google.com/file/d/1SGaN-f-JcbNTyRyEEsndWKLTaX2bctnO/view?usp=drivesdk)

**What can’t a receipt tell you?** Maya and Theo each sold a €120 perfume. Maya’s customer wanted the same scent in the shower. Theo’s customer had a train to catch. Offering the matching shower gel makes sense in one conversation. Wrapping the bottle quickly makes sense in the other.

Next Shift helps managers turn those observations into practice for tomorrow. Nine advisors work across three fictional perfumeries, Atelier Lumière in Paris, Casa Riva in Milan and Studio Nord in Copenhagen. You can switch roles and boutiques in the same browser. All amounts use euros for this exercise.

## Run from GitHub

The app lives on the **[feature/next-shift-v2](https://github.com/clementAIOR/NextShift/tree/feature/next-shift-v2)** branch. Use **Node.js 24.12 or newer** with npm. If you downloaded the V2 ZIP above, extract it, open the folder containing `package.json` and start with `npm ci`.

```sh
git clone --branch feature/next-shift-v2 --single-branch https://github.com/clementAIOR/NextShift.git
cd NextShift
npm ci
npm start
```

Open [Next Shift](http://127.0.0.1:3000) in a browser. Keep the terminal open. It displays three six-digit shift codes, one per boutique, plus a separate reset code. Codes change when you restart the server. Press **Ctrl+C** to stop.

The first launch creates a local SQLite database with 28 closed shifts and one open shift per boutique. Once built, the app works offline. You can restart it with `node server/local.ts`, or on macOS, `node server/local.ts --open`. If port 3000 is busy, use `PORT=3030 node server/local.ts` on macOS or Linux and visit [port 3030](http://127.0.0.1:3030).

## Try the demo

Open the app on **Advisor** at Atelier Lumière. Keep the Paris code handy. The **?** button gives a shorter tour. For a live handover, open a second tab as **Manager**. Each tab remembers its role and refreshes saved changes while forms are closed.

| Time | What to do | What it shows |
| --- | --- | --- |
| 0:00–0:20 | Compare Maya and Theo using the advisor menu. Both have €120 against €480. Check **For you** and **Shift history**. Return to Maya. | The same commercial result leads to guided practice for Maya and a harder case for Theo. |
| 0:20–0:45 | Choose **Start lesson**, then **Practise now**. Offer the matching shower gel, check the answer and return to the shift. Save a short closing note. | A correct answer completes the lesson. The behaviour still needs an observation on the shop floor. |
| 0:45–1:10 | In **Manager**, select Maya. Use **Record observation** and save **Demonstrated** for **Read the customer**. Then use **Change focus** to set **Suggest a pairing**. | Maya keeps the completed lesson and feedback. The manager sees tomorrow’s plan and can choose who to observe next. |
| 1:10–1:35 | In **Head office**, show Paris with 1/3 lessons and 1/3 observed. Compare seven and 28 shifts. Open the Paris card and change Maya’s target to €600 with a reason. | Her progress moves from 25% to 20%. Her €120 sale is unchanged. The other shops stay independent. |
| 1:35–2:00 | Return to **Manager**, choose **Next shift** and enter the Paris code from Terminal. Switch to **Advisor** and open **Shift history**. | The new assignment is pairing. Maya’s optional **A harder call** still follows her observed listening skill. The previous receipt, note and coaching remain in history. |

For another demonstration, try **Observe later** during a rush or use **Add guest rating** to record an anonymous boutique score. Choose **Skill review** to see the next recommendation and its evidence.

## Learning and coaching

The manager chooses one of four skills per advisor. The lesson and optional practice are separate. There are **28 briefings** with spoken examples and **88 customer decisions**. Each skill has seven assigned situations, eight optional cases and seven follow-up cases for guided practice. The order advances when an exercise is started on another shift. Pausing, refreshing or temporarily changing focus preserves the current case and answer order. The banks cycle after use.

The next shift’s personal practice is selected with local rules, using direct observations and up to 28 shifts of practice. There is no external AI service. In order of priority, the system uses the following evidence.

| Evidence | What the advisor receives |
| --- | --- |
| **Practise again** on a skill today | Two guided decisions with hints on that skill. |
| **Demonstrated** today | A single harder decision without a hint. The current assignment wins a tie between demonstrated skills. |
| An unresolved error in the current assignment | Guided practice on the assigned skill. |
| A review is due by next shift | An overdue skill comes first. Frequent retries trigger guidance. Stronger recall gets a refresher. |
| No immediate signal | Revisit a weaker skill, change skills after sustained first-pass success or refresh the current one. |

A retry brings review forward to one shift. Successive practice days without retries extend the interval to three, seven and fourteen shifts. Each skill contributes at most one practice day per shift. **Observe later** is neutral and keeps a manager follow-up open. The assistant looks first for recent follow-ups from the last three shifts, then for today’s practice. The manager can select another person or skill, postpone the check, or update feedback independently of the assignment.

Sales, target progress and guest scores never determine an advisor’s practice. A quiz answer alone cannot establish an observed skill. Advisor and manager history shows seven closed shifts. Reassigning a lesson preserves work already done that day.

## Head office

- **All boutiques** shows the three open shifts separately. Each boutique closes independently. The chart and comparison use each shop’s last 7, 14 or 28 closed shifts. Select a metric and move the slider to see actual dates, values and available sample counts.
- Average sale is total sales divided by receipts. Items per sale uses total units divided by receipts. Target progress stays below 100% until the target is reached.
- Lesson, practice and observation coverage count each advisor once per shift. **Demonstrated** uses the latest completed observation per skill, person and shift. Postponements are excluded. Guest ratings use all anonymous ratings submitted to that boutique. Missing observations or ratings display a dash where there is no denominator.
- **Team & targets** shows individual figures, the current shift’s target change log and team activity totals. Target edits require a reason. Private feedback and closing notes are excluded from the head office response.

The dashboard compares commercial, learning and guest outcomes. Those comparisons alone cannot establish a causal effect on sales.

## Local data and limits

The server listens on this computer at `127.0.0.1`. Data persists in `data/nextshift-v2.sqlite`. Version 1 uses a different file. To try the upgrade, stop v1, back up its database and point v2 at a separate copy using `NEXTSHIFT_DB`. The copy is upgraded in place, keeping the original team’s records and seeding the two additional boutiques. Only shifts present in the old file count toward that team’s history.

For an independent rehearsal on macOS or Linux, use the following command.

```sh
NEXTSHIFT_DB=data/rehearsal.sqlite PORT=3030 node server/local.ts
```

**Next shift** requires the Manager view and the boutique’s current code. **Reset demo** requires Head office and the reset code. It permanently replaces changes in all three boutiques in the selected database. Five incorrect codes block further attempts for one minute for that operation.

This is a single-computer demo. Anyone using it can switch roles. Codes guard closing and reset only. Use fictional data. A real deployment would need authenticated accounts, staff permissions, retention controls and integrations with store systems. Sales and ratings are entered manually here.

## Development and tests

The source uses React, TypeScript, Node’s built-in SQLite driver and esbuild.

- `npm run check` runs strict type checking, the tests and a fresh build. The tests use isolated SQLite databases and a temporary loopback server.
- `npm run dev` rebuilds once and then watches the server. Run `npm run build` and refresh after client edits.
- `src/` contains the interfaces and original illustration. `shared/` defines the data model and reporting formulas. `server/scenarios.ts` holds the case banks. `server/coaching.ts` handles recall and manager recommendations. `server/store.ts` runs transactional updates. `db/schema.sql` defines the tables and reporting views.
- The build copies third-party notices into `dist/licenses/` for React, React DOM, Scheduler, Lucide, DM Sans and Newsreader.
- Databases, generated assets, dependencies and session codes stay outside Git.

## Project credits

Clément defined the retail problem and the three-role workflow. ChatGPT and Codex assisted extensively with implementation, scenarios and automated tests. The recommendations use explicit rules and require no AI service at runtime.
