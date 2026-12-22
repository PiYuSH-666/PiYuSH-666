![PiYuSH-666 — Trace the edges. Understand the system.](assets/profile.png)

I'm Piyush, a B.Tech Computer Science student. **Java is my strongest language.** I like problems where a small change has consequences several steps away. That curiosity is what drew me to graph algorithms, software architecture and building tools for developers.

## Codebase Outline

**Flagship project** · Local-first developer tool · Private source repository

*If I change this file, what else should I test?*

I built Codebase Outline to help answer that question. It reads a JavaScript or TypeScript project ZIP in the browser and turns imports into an interactive dependency map. A Web Worker handles indexing and static analysis. The project stays on your device.

### What a refactor changed

In one comparison, the number of internal dependency links fell from **38 to 37**. The diff revealed 20 additions and 21 removals. **All 41 changed links** matched the project exports, including the import locations in the corresponding versions.

![Dependency comparison showing 38 links before and 37 after, with 17 retained, 21 removed and 20 added](assets/comparison.png)

- **Trace dependencies.** Explore modules and files, follow a shortest import path or inspect a relationship at its original line and column.
- **Investigate circular dependencies and change impact.** I use an iterative version of Tarjan’s algorithm to find strongly connected components. Reverse traversal identifies direct and indirect dependents that may need testing. Static reachability alone cannot predict runtime breakage.
- **Review the architecture.** Inspect coupling and hotspots, then compare two ZIPs. Added links open in the newer version and removed links in the earlier one, so both sides of a graph diff remain inspectable.
- **Share the findings.** Export a map as SVG or PNG, download the analysis as JSON or generate a PDF report.

### How I checked the results

| Engineering check | Evidence from the project audit |
| --- | --- |
| Graph correctness | **612 graphs** checked against an independent Floyd–Warshall reference for reachability and shortest distances, including all 512 directed graphs on three vertices with self-loops allowed. |
| Reliability | After intermittent crashes during cancellation and reimport, I changed how the worker shuts down. **12/12** stress runs passed after the fix. |
| Repeatability | Reversing the order of files in both test archives produced identical comparison JSON, down to the source locations. |
| Release checks | **104/104** automated tests passed. TypeScript and the production build passed. Lint reported zero errors and one existing warning. |

**Performance investigation.** I measured how long it took to open Analytics, from the click to the first chart sector plus two animation frames. I moved navigation into a React transition so the map could stay visible while the chart loaded. Median latency fell from **383.10 ms to 144.00 ms** (62.4% lower). The benchmark alternated two production builds over six pairs of Chrome runs on one machine using a generated 5,000-file project. That result applies to this navigation step and workload.

## Current focus

I'm strengthening my software engineering fundamentals by solving algorithm problems in Java and studying how architecture affects testing and maintenance. I'm learning Spring Boot for backend development, alongside JavaScript and TypeScript for full-stack work.

## Technical toolkit

| Area | Technologies and concepts |
| --- | --- |
| Programming languages | Java, C · Learning JavaScript and TypeScript |
| Backend development | Spring Boot (learning) |
| Database | MySQL, SQL |
| Computer science fundamentals | Object-oriented programming, data structures and algorithms, database management systems |
| Developer tools | Git, GitHub, Visual Studio Code, IntelliJ IDEA |
| AI-assisted development | OpenAI Codex, Google Antigravity |

## Find me

[GitHub profile](https://github.com/PiYuSH-666) · [Personal developer portfolio](https://piyush-portfolio-vert-gamma.vercel.app/) (currently access-protected)
