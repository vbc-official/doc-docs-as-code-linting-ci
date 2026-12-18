# Setting Up Docs-as-Code Workflows with Link Checks and Style Linting (Thiết lập quy trình Docs-as-Code với kiểm tra liên kết và Linting CI)

> **Category / Danh mục:** Technical & Business Writing | **Repository:** `vbc-official/doc-docs-as-code-linting-ci` | **License:** MIT

- **EN:** Configures automated Docs-as-Code workflows using Git PR reviews, Markdown/style linting (Vale, markdownlint), broken-link checks (lychee), and CI/CD quality gates.
- **VI:** **Thiết lập quy trình Docs-as-Code với kiểm tra liên kết và Linting CI** - Cấu hình quy trình Docs-as-Code tự động qua Git PR review, kiểm tra phong cách Markdown (Vale, markdownlint), rà soát link hỏng (lychee) và cổng chất lượng CI/CD.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Setting Up Docs-as-Code Workflows with Link Checks and Style Linting** (**Thiết lập quy trình Docs-as-Code với kiểm tra liên kết và Linting CI**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Moving scattered wiki/Google Docs documentation into a version-controlled Git repository.
- Adding automated CI checks to catch broken links, inconsistent terminology, and formatting errors on every PR.
- Establishing CODEOWNERS, style rules, and freshness review workflows for engineering docs.

**Sample Prompts (EN / VI):**
- *"Use `doc-docs-as-code-linting-ci` to execute Setting Up Docs-as-Code Workflows with Link Checks and Style Linting for my current project."*
- *"Áp dụng skill `doc-docs-as-code-linting-ci` (Thiết lập quy trình Docs-as-Code với kiểm tra liên kết và Linting CI) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Setting Up Docs-as-Code Workflows with Link Checks and Style Linting."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Treat docs like production code: store in Git, review via Pull Requests, test in CI, and deploy automatically.
- Automate the mechanical checks: let linters catch broken links, passive-voice rules, and style violations so human reviewers focus on accuracy.
- Fast, non-flaky CI: keep doc checks under 60 seconds and clearly separate blocking errors from advisory warnings.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Repo & Docs Framework** | Repository layout and static site generator (Docusaurus, MkDocs, VitePress, Mintlify, or plain Markdown). |
| **CI/CD Platform** | GitHub Actions, GitLab CI, or Bitbucket Pipelines. |
| **Style & Linting Priorities** | Target style guide (Google Developer Docs, Microsoft, custom glossary) and link-check scope. |
| **Ownership & Review Rules** | Directory owners (`CODEOWNERS`) and required PR checks. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Repo & Docs Framework": "<Repository layout and static site generator (Doc>",
  "CI/CD Platform": "<GitHub Actions, GitLab CI, or Bitbucket Pipeline>",
  "Style & Linting Priorities": "<Target style guide (Google Developer Docs, Micro>",
  "Ownership & Review Rules": "<Directory owners (`CODEOWNERS`) and required PR >"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Design Repository Structure and Ownership
  - Organize `docs/` cleanly by user journey (Quickstarts, Guides, Reference, Runbooks) and add a `CODEOWNERS` file mapping sections to owning teams.
  - Create a PR template reminding authors to update docs alongside feature changes.

### Step 2: Configure Markdown and Prose Style Linting
  - Set up `.markdownlint.json` for structural hygiene (heading hierarchy, fenced code languages, no trailing spaces).
  - Configure `Vale` (`.vale.ini` + custom vocabulary/accept/reject lists) to enforce consistent product terminology and plain-language rules.

### Step 3: Add Fast Broken-Link Checking
  - Configure `lychee` (or equivalent link checker) to validate internal relative links on every PR and external URLs on a scheduled cron (to avoid third-party rate-limit flakiness).
  - Add an exclusion list for known bot-blocking domains or localhost examples.

### Step 4: Build the CI Workflow Pipeline
  - Write a GitHub Actions (or GitLab CI) workflow triggered on `docs/**` and `README.md` changes running markdownlint, Vale, internal link checks, and static site build verification.
  - Set severity levels: fail the build on broken internal links and build errors; surface style suggestions as annotations.

### Step 5: Document Local Pre-Commit & Contributor Workflow
  - Provide a single local command (or pre-commit hook) so authors can run the exact same checks before pushing.
  - Include a 1-page `CONTRIBUTING-DOCS.md` explaining how to preview, lint, and submit doc PRs.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- CI Split Rule: Run internal link checks on every PR (fast, deterministic); run external URL checks on a nightly/weekly schedule (prevents flaky PR blocks).
- Zero Unknown Vocab: Maintain a versioned `accept.txt` dictionary so product names and technical terms never trigger false-positive spelling errors.
- Build-Must-Pass Gate: Always run the static site build (`npm run build` / `mkdocs build --strict`) in CI to catch broken MDX/imports.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Blocking every PR because an external third-party website returned a transient 429 or 503 during link checking.
- [!] Enabling 50 overly strict Vale rules on day one, causing alert fatigue and devs bypassing CI.
- [!] Forgetting to scope workflow triggers (`paths: ['docs/**', '*.md']`), wasting CI minutes on unrelated code commits.

### Verification Checklist
- [ ] CI workflow file (`.github/workflows/docs-ci.yml` or equivalent) running lint, link-check, and build steps.
- [ ] `.markdownlint.json` and `.vale.ini` (with custom vocab rules) configured.
- [ ] `CODEOWNERS` and docs PR checklist defined.
- [ ] Local contributor instructions verified for running lint and preview commands.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/doc-docs-as-code-linting-ci.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\doc-docs-as-code-linting-ci` (Windows) or `~/.gemini/config/plugins/doc-docs-as-code-linting-ci` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/doc-docs-as-code-linting-ci/` into `.agents/skills/doc-docs-as-code-linting-ci` or `.claude/skills/doc-docs-as-code-linting-ci`.

### Repository Layout / Cấu trúc tệp
```text
doc-docs-as-code-linting-ci/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/doc-docs-as-code-linting-ci/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
