#!/usr/bin/env python3
"""Python runner and input validator for doc-docs-as-code-linting-ci."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
