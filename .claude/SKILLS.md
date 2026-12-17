# Skills for this project

Every skill a Claude Code session in this repo loads, and where each one comes from, so a cloud
session is set up the same as a local one. The settings live in `.claude/settings.json`
(committed); nothing about skills belongs in `.claude/settings.local.json`.

## How it is set up

| What | Where | Effect |
|---|---|---|
| Project skills | `.claude/skills/` (not in `skills-lock.json`) | Ours; committed; never auto-updated |
| Third-party skills | `.claude/skills/` (in `skills-lock.json`) | Committed; auto-updated at startup |
| Skill versions | `skills-lock.json` | Source and commit of each repo skill, for `npx skills update` |
| Auto-update | SessionStart hook in `.claude/settings.json` | Runs `npx skills update -p -y` in the background at startup |
| Plugins | `enabledPlugins` in `.claude/settings.json` | vercel and supabase, from `claude-plugins-official` |
| MCP servers | `.mcp.json` + `enabledMcpjsonServers` | supabase |
| Turned-off skills | `skillOverrides` in `.claude/settings.json` | Duplicates of repo skills, and skills unrelated to this app |

Third-party skills update with `npx skills update -p`. Always load `modern-web-guidance` before HTML, CSS or client JS (`CLAUDE.md`). To add one: `npx skills add <owner/repo> --skill <name> -a claude-code -y`,
then add it to the table below.

## Project skills (ours, not auto-updated)

Written for this repo; edit them in place (`writing-for-agents`). They win over every third-party skill.

| Skill | Purpose |
|---|---|
| piano-way | How the owner works: quality bar, reference apps, who decides, planning, reporting. References: practices (which skill for which job), agent-brief |
| work-loop | The loop: plan file, one item a step, never stop. Scripts: `scripts/loop.mjs` (now, commit), `scripts/paths.mjs` (shared with the hooks) |
| piano-ui | The app's own UI rules over the upstream UI skills, and which upstream skill to load per job |
| canvas-design | Designing a screen on the canvas first, then porting it |
| design-review | Reviewing a screen or board: the checklist, edge lines, the seven questions, consistency, testing and the screenshot harness (`scripts/`) |
| ux-writing | The words on a screen, en and ru |
| research | What piano-data's example data holds and how to research; `scripts/index.mjs` writes its indexes |
| choir-scores | The choir's MuseScore scores |

Their history (the old skills, loop plan and ledger) is in `piano-data/archive/`; it's never read as instructions.

## Third-party repo skills: `.claude/skills/` (auto-updated)

| Skill | Source | Purpose |
|---|---|---|
| supabase | supabase/agent-skills | Supabase database, auth, edge functions, RLS |
| supabase-postgres-best-practices | supabase/agent-skills | Schema, migrations, indexes, queries |
| shadcn | shadcn-ui/ui | shadcn/ui components |
| frontend-design | anthropics/skills | Visual design direction |
| react-best-practices | vercel/vercel-plugin | React performance rules |
| vercel-cli | vercel/vercel-plugin | Vercel CLI usage |
| deployments-cicd | vercel/vercel-plugin | Deploys, promotions, rollbacks |
| env-vars | vercel/vercel-plugin | Environment variables |
| client-side-security | vercel/vercel-plugin | CSP and security headers |
| cdn-caching | vercel/vercel-plugin | Vercel CDN caching |
| claude-md-improver | anthropics/claude-plugins-official | Audit CLAUDE.md files |
| claude-automation-recommender | anthropics/claude-plugins-official | Suggest Claude Code automations |
| find-skills | vercel-labs/skills | Find and install skills |
| revise-claude-md | copied from the claude-md-management plugin's command | Add session learnings to CLAUDE.md. Not in `skills-lock.json`: no updates |
| best-practices | mobbin/skills | What Mobbin can do; read before other Mobbin skills |
| search | mobbin/skills | Better Mobbin searches |
| redesign-screen | mobbin/skills | Redesign a screen from patterns real apps ship |
| plain-writing | mobbin/skills | Plain wording in Mobbin reports |
| modern-web-guidance | googlechrome/modern-web-guidance | Modern HTML, CSS and JS practices |
| chrome-extensions | googlechrome/modern-web-guidance | Chrome extensions. Off in `skillOverrides`: the repo has none |
| firecrawl | firecrawl/firecrawl-claude-plugin | Web search and scraping |
| read-docs | firecrawl/firecrawl-claude-plugin | Read current library docs |
| firecrawl-deep-research | firecrawl/firecrawl-claude-plugin | Research from many sources, with citations |
| design | firecrawl/firecrawl-claude-plugin | Extract a site's design system |
| seo-audit | firecrawl/firecrawl-claude-plugin | SEO checks |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | UI/UX design data: styles, palettes, font pairings, UX guidelines. Only this one of the repo's 7 skills (its `design` would replace Firecrawl's) |
| no-ai-design-slop | mengto/skills | Catch generic AI-looking design choices and UI defects |
| animate-expo | emilkowalski/skills | Animation in Expo / React Native. Off in `skillOverrides`: this is a web app; use `animate` |
| emil-design-eng, animate, choreograph, animation-performance, animation-vocabulary, find-animation-opportunities, improve-animations, remove-animations, review-animations, apple-design, mobile-native, break-ui, pick-ui-library | emilkowalski/skills | UI craft and motion; read through `piano-ui`'s overrides |
| make-interfaces-feel-better | jakubkrehel/make-interfaces-feel-better | Polish details and reviews; read through `piano-ui` |
| ask-matt, codebase-design, diagnosing-bugs, grill-with-docs, grilling, handoff, prototype, tdd, to-spec, wait-what, writing-for-agents | mattpocock/skills | Engineering habits; `piano-way` › practices says where our rules win |
| impeccable | pbakaus/impeccable, via `npx impeccable install --providers=claude --scope=project` | Design, critique, polish; product facts in `PRODUCT.md`, settings in `.impeccable/config.json`, helper agents in `.claude/agents/`. Not in `skills-lock.json`: update with `npx impeccable update` |

The Mobbin skills need the Mobbin MCP tools and the Firecrawl skills need the Firecrawl connector;
both come from the claude.ai account, which cloud sessions also use.

## From plugins (enabled in `.claude/settings.json`)

| Plugin | Skills left on | Why the rest are off |
|---|---|---|
| vercel | deploy, env, status (commands) | Repo has its own copies, or the app doesn't use the product (AI, functions, flags, storage…) |
| supabase | none | Both skills are in the repo |

The vercel and supabase plugins also provide their MCP tools and hooks, which is why they stay enabled.

## From the claude.ai account (load wherever you are signed in)

| Source | Skills on | Skills off |
|---|---|---|
| anthropic-skills | chrome-browser, computer-use (local only) | xlsx, docx, docs, pdf, pptx, android-widget-builder, iphone-widget-builder, built-in-browser |
| mobbin plugin | none (repo copies used; its MCP tools stay) | all 4 skills |
| modern-web-guidance plugin | none (repo copies used) | both skills |
| cowork-plugin-management plugin | none | cowork-plugin-customizer, create-cowork-plugin |
| Firecrawl connector | none (repo copies used; its tools stay) | all 21 skills |

chrome-browser and Claude Code's built-in claude-in-chrome have no public source, so they can't be
copied into the repo with updates; they only work on a machine with Chrome and the extension anyway.

## Turned off because they duplicate repo skills

Plugins installed for the user (not by this repo) would otherwise load a second copy:
`vercel:*` for the six Vercel skills above, `supabase:supabase`, `supabase:supabase-postgres-best-practices`,
`claude-md-management:claude-md-improver`, `claude-md-management:revise-claude-md`,
`claude-code-setup:claude-automation-recommender`. Personal skills `reverse-engineer-anything` and
`terminal-browser` are off as unrelated.

## Built into Claude Code

| Group | Skills |
|---|---|
| Code quality | code-review, simplify, security-review, init |
| Running work | loop, schedule, run, ship, steward, workflow-authoring |
| Settings | update-config, fewer-permission-prompts, keybindings-help |
| Claude and approvals | claude-api, claude-approvals, eval-builder |
| Other | plugin-authoring, dataviz, computer-use, claude-in-chrome (these two need the local machine) |
