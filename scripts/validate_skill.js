#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "425",
  "slug": "doc-docs-as-code-linting-ci",
  "title": "Setting Up Docs-as-Code Workflows with Link Checks and Style Linting",
  "description": "Configures automated Docs-as-Code workflows using Git PR reviews, Markdown/style linting (Vale, markdownlint), broken-link checks (lychee), and CI/CD quality gates.",
  "category": "Technical & Business Writing",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Repo & Docs Framework",
      "detail": "Repository layout and static site generator (Docusaurus, MkDocs, VitePress, Mintlify, or plain Markdown)."
    },
    {
      "field": "CI/CD Platform",
      "detail": "GitHub Actions, GitLab CI, or Bitbucket Pipelines."
    },
    {
      "field": "Style & Linting Priorities",
      "detail": "Target style guide (Google Developer Docs, Microsoft, custom glossary) and link-check scope."
    },
    {
      "field": "Ownership & Review Rules",
      "detail": "Directory owners (`CODEOWNERS`) and required PR checks."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Design Repository Structure and Ownership",
      "actions": [
        "Organize `docs/` cleanly by user journey (Quickstarts, Guides, Reference, Runbooks) and add a `CODEOWNERS` file mapping sections to owning teams.",
        "Create a PR template reminding authors to update docs alongside feature changes."
      ]
    },
    {
      "stepTitle": "Configure Markdown and Prose Style Linting",
      "actions": [
        "Set up `.markdownlint.json` for structural hygiene (heading hierarchy, fenced code languages, no trailing spaces).",
        "Configure `Vale` (`.vale.ini` + custom vocabulary/accept/reject lists) to enforce consistent product terminology and plain-language rules."
      ]
    },
    {
      "stepTitle": "Add Fast Broken-Link Checking",
      "actions": [
        "Configure `lychee` (or equivalent link checker) to validate internal relative links on every PR and external URLs on a scheduled cron (to avoid third-party rate-limit flakiness).",
        "Add an exclusion list for known bot-blocking domains or localhost examples."
      ]
    },
    {
      "stepTitle": "Build the CI Workflow Pipeline",
      "actions": [
        "Write a GitHub Actions (or GitLab CI) workflow triggered on `docs/**` and `README.md` changes running markdownlint, Vale, internal link checks, and static site build verification.",
        "Set severity levels: fail the build on broken internal links and build errors; surface style suggestions as annotations."
      ]
    },
    {
      "stepTitle": "Document Local Pre-Commit & Contributor Workflow",
      "actions": [
        "Provide a single local command (or pre-commit hook) so authors can run the exact same checks before pushing.",
        "Include a 1-page `CONTRIBUTING-DOCS.md` explaining how to preview, lint, and submit doc PRs."
      ]
    }
  ],
  "rules": [
    "CI Split Rule: Run internal link checks on every PR (fast, deterministic); run external URL checks on a nightly/weekly schedule (prevents flaky PR blocks).",
    "Zero Unknown Vocab: Maintain a versioned `accept.txt` dictionary so product names and technical terms never trigger false-positive spelling errors.",
    "Build-Must-Pass Gate: Always run the static site build (`npm run build` / `mkdocs build --strict`) in CI to catch broken MDX/imports."
  ],
  "pitfalls": [
    "Blocking every PR because an external third-party website returned a transient 429 or 503 during link checking.",
    "Enabling 50 overly strict Vale rules on day one, causing alert fatigue and devs bypassing CI.",
    "Forgetting to scope workflow triggers (`paths: ['docs/**', '*.md']`), wasting CI minutes on unrelated code commits."
  ],
  "checklist": [
    "CI workflow file (`.github/workflows/docs-ci.yml` or equivalent) running lint, link-check, and build steps.",
    "`.markdownlint.json` and `.vale.ini` (with custom vocab rules) configured.",
    "`CODEOWNERS` and docs PR checklist defined.",
    "Local contributor instructions verified for running lint and preview commands."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
