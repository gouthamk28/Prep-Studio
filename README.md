# Prep Studio source kit

Start with HANDOFF.md for project context. Give the next agent this entire archive. Only dist/index.html is needed for hosting. PUBLISH.md covers manual GitHub Pages setup. The original practice workbook and user data are not included.

## Build and test

Use a recent Node.js release (tested with Node 24). No npm install or build dependencies are needed. Run from the extracted project folder.

    node build.cjs
    node tests/bank.cjs
    node tests/guards.cjs

The build checks JavaScript syntax and replaces dist/index.html. The tests check question additions, test-code exclusion and AI output handling. Use only trusted source files because the tests execute extracts from the bundle. For browser QA serve dist from localhost or HTTPS. A local static server can be started with Python if installed.

    python -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080/ and allow camera and microphone access when needed. External library and model downloads are not bundled.

## Source map

This is a reconstruction of the editable pieces from the final HTML. It contains the real deployed-format code, including compiled functions with short identifiers. The upstream JSX, dependency lockfile and original source maps were unavailable. Files under src are ordered fragments of a single JavaScript module. Some fragments start or end mid-declaration. Do not import, run or autoformat individual fragments as standalone modules. The build concatenates them exactly in src/order.json order. Edit src, then rebuild. Do not hand-edit dist.

- page.html and CSS files contain the shell, embedded fonts, theme, mobile layout, guide and bank styling.
- base.bundle.js contains the bundled runtime, dependencies, planner data and beginning of the original data declaration. original-banks.js continues that declaration with the McMaster and Casper banks, rubrics and links. toronto.js contains the original U of T bank and drill flow.
- data/*.json and bank.js provide the workbook additions and their coaching targets. Keep the IDs unique. Written McMaster entries need written=true. Casper entries have two questions and two samples. Update tests/bank.cjs counts when expanding.
- engineering.js and casper.js implement timed drills. planner.js, hooks-ui.js, navigation.js, header.js and guide.js cover planning, scoring controls, settings, guide and practice history. storage.js supplies local persistence.
- recording.js and camera-delivery.js handle video, gaze and delivery. inference.js runs the model worker. scoring.js contains evidence and length checks. rewrite.js and review.js handle the fallback draft and feedback UI.
- qwen.js begins with coachingRequest, the exact production model prompt and response schema. QWEN-PROMPT.txt is a reference snapshot of that function. Edit qwen.js to change behavior.
- start.js mounts the app. The optional GitHub source repository can keep all files, but publish only dist/index.html at the Pages root unless you configure a separate publishing workflow.

The baseline build matched the final HTML byte for byte. Baseline SHA-256 is 246229AA4D96604EDD67AC39C6546CFAC717DCEB4D3E7E6F715AA37D5050C6CF.
