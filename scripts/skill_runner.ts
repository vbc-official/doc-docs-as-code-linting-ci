import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
