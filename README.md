<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/hero.png">
  <img src="assets/hero.gif" alt="PiYuSH-666 · B.Tech Computer Science. Trace the edges. Understand the system." width="100%">
</picture>

<p align="center">
  <a href="#about">About</a> &nbsp;·&nbsp;
  <a href="#codebase-outline"><strong>Codebase Outline</strong></a> &nbsp;·&nbsp;
  <a href="#engineering">Engineering</a> &nbsp;·&nbsp;
  <a href="#achievements">Achievements</a> &nbsp;·&nbsp;
  <a href="#technology-stack">Technology stack</a> &nbsp;·&nbsp;
  <a href="#contact">Contact</a>
</p>

## About

I'm Piyush, a B.Tech Computer Science student. **Java is my strongest language.** I like to draw a problem on paper, solve the smallest version, then see what happens when the input grows to thousands of files. That's how I think about algorithms and software architecture.

## Codebase Outline

**Flagship project** &nbsp; / &nbsp; Local-first static analysis

*If I change one file, what else should I test?*

Codebase Outline reads a JavaScript or TypeScript project ZIP in the browser. It turns imports into an interactive map of files and modules, then lets you trace each relationship back to the exact line and column. The archive stays on your device.

**Choose a stage to explore the analysis.**

<p align="center">
  <a href="#engineering"><img src="assets/index.png" width="32%" alt="Index — from ZIP to import records"></a>
  <a href="#dependency-graph"><img src="assets/trace.png" width="32%" alt="Trace — try a change-impact problem"></a>
  <a href="#architecture-review"><img src="assets/review.png" width="32%" alt="Review — compare two revisions"></a>
</p>

### Engineering

I use a Web Worker to index the archive and the TypeScript Compiler API to detect imports. Only resolved internal references become graph edges. External packages and unresolved requests stay visible in the inspector.

<details>
<summary><strong>Why two imports can produce one arrow</strong></summary>

When a file imports the same target twice, the map draws one directed link. Both statements keep their own source locations. This lets me count distinct dependencies for coupling while keeping every occurrence available for inspection.

</details>

### Dependency graph

**Try a change-impact problem.** Each arrow in this example means “imports.” If **D** changes, which other files would you test first? Which two form a cycle?

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/graph.png">
  <img src="assets/graph.gif" width="100%" alt="Illustrative graph. A imports B and C. B and C import each other and D. D imports E.">
</picture>

<details>
<summary><strong>Reveal the dependents and the shortest paths</strong></summary>

**B and C** import D directly. **A** is two steps away, through either B or C. **E** is downstream of D, so this change-impact search never reaches it.

For impact, I run breadth-first search backwards from D, visiting each dependent once at its shortest distance. For a shortest dependency path, I follow the arrows forwards. The tool returns one shortest route when several tie.

Static reachability identifies candidates for review. It cannot predict runtime breakage.

</details>

<details>
<summary><strong>Find the cycle with Tarjan’s algorithm</strong></summary>

**B and C** can each reach the other. They form a strongly connected component. A reaches both, but neither can get back to A.

Codebase Outline uses an iterative implementation of Tarjan’s algorithm. You can inspect every member of a cyclic group and highlight a representative loop on the map. A self-import also counts.

</details>

### Architecture review

**One fewer link. Forty-one changes.** In a two-ZIP comparison, the total fell from 38 internal links to 37. The graph diff showed 21 removals and 20 additions.

<details>
<summary><strong>Inspect the refactor and the coupling trade-off</strong></summary>

![Of 38 original links, 17 remained and 21 were removed. The next version added 20, bringing the total to 37.](assets/comparison.png)

I checked all 41 changes against both project exports, including the import locations. Removed links open in the earlier archive and added links in the later one.

The refactor eliminated two cyclic groups, yet the number of flagged hotspots rose from one to two. I use fan-in, fan-out and cross-folder coupling to decide what to inspect in Architecture Insights. A widely imported file can be a well-designed shared utility.

</details>

**Exports** &nbsp; / &nbsp; SVG and PNG for map views · JSON for the full analysis · PDF for a project report

[Personal portfolio](https://piyush-portfolio-vert-gamma.vercel.app/) · Access currently protected. The source repository is private.

## Achievements

**Codebase Outline** &nbsp; / &nbsp; Engineering audit

<picture>
  <source media="(max-width: 600px)" srcset="assets/compact.png">
  <img src="assets/checks.png" width="100%" alt="104 of 104 automated tests passed. 612 graphs independently checked. 12 of 12 cancellation stress runs passed. 41 of 41 changed links verified. TypeScript and production build passed. Zero lint errors.">
</picture>

<details>
<summary><strong>Graph correctness · How I checked 612 graphs independently</strong></summary>

I compared the graph algorithms with a separate Floyd–Warshall implementation. The test covers all 512 directed graphs on three vertices with self-loops allowed, plus 100 larger seeded cases. The reference distances let me check mutual reachability, representative loops, shortest paths and impact depths.

</details>

<details>
<summary><strong>Reliability · Why a passing suite missed a crash</strong></summary>

Cancelling a large ZIP import and starting another caused three crashes in eight targeted attempts. The unchanged build also passed a full test run.

I detached stale callbacks and let the worker finish pending extraction work during cancellation. All **12 follow-up stress runs** passed. The exact browser-level cause remains unconfirmed.

The final audit recorded **104/104 tests passing**, a successful TypeScript check and production build, and zero lint errors with one existing warning. Reversing file order in both test archives produced identical comparison JSON.

</details>

### Analytics latency

**383.10 ms → 144.00 ms** on a generated 5,000-file project. Median time to the first chart sector fell by **62.4%** in the controlled comparison.

![Median Analytics navigation time in the paired benchmark, before and after the changes](assets/performance.png)

<details>
<summary><strong>Benchmark method · What the timer measured</strong></summary>

I moved Analytics navigation into a React transition so the map could stay visible while the charts loaded. The benchmark alternated two production builds over six pairs of runs, each in a fresh Chrome context on the same Windows machine.

Timing began at the click and ended two animation frames after the first donut sector appeared. The measured improvement applies to that navigation step on this workload. Import speed, total dashboard render time and performance on other machines can differ.

</details>

## Technology stack

I'm practising algorithms in Java and studying how architecture affects testing and maintenance. My current learning focus is backend and full-stack development.

| Area | Tools and foundations |
| :--- | :--- |
| <img src="assets/languages.svg" width="22" alt=""> **Programming languages** | Java, C · Learning JavaScript and TypeScript |
| <img src="assets/backend.svg" width="22" alt=""> **Backend development** | Spring Boot (learning) |
| <img src="assets/database.svg" width="22" alt=""> **Databases** | MySQL, SQL |
| <img src="assets/foundations.svg" width="22" alt=""> **Computer science fundamentals** | Object-oriented programming, data structures and algorithms, database management systems |
| <img src="assets/tools.svg" width="22" alt=""> **Developer tools** | Git, GitHub, VS Code, IntelliJ IDEA |
| <img src="assets/ai.svg" width="22" alt=""> **AI-assisted development** | OpenAI Codex, Google Antigravity |

## Contact

[GitHub · PiYuSH-666](https://github.com/PiYuSH-666) &nbsp; / &nbsp; [Personal developer portfolio](https://piyush-portfolio-vert-gamma.vercel.app/) (access-protected) &nbsp; / &nbsp; [Back to About](#about)
