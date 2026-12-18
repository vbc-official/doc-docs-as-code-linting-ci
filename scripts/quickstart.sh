#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="425"
SKILL_SLUG="doc-docs-as-code-linting-ci"
REPO_URL="https://github.com/vbc-official/doc-docs-as-code-linting-ci.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Repo & Docs Framework" "Repository layout and static site generator (Docusaurus, MkDocs, VitePress, Mintlify, or plain Markdown)."
  printf '  - %s: %s\n' "CI/CD Platform" "GitHub Actions, GitLab CI, or Bitbucket Pipelines."
  printf '  - %s: %s\n' "Style & Linting Priorities" "Target style guide (Google Developer Docs, Microsoft, custom glossary) and link-check scope."
  printf '  - %s: %s\n' "Ownership & Review Rules" "Directory owners (`CODEOWNERS`) and required PR checks."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] CI workflow file (`.github/workflows/docs-ci.yml` or equivalent) running lint, link-check, and build steps."
  printf '%s\n' "2. [ ] `.markdownlint.json` and `.vale.ini` (with custom vocab rules) configured."
  printf '%s\n' "3. [ ] `CODEOWNERS` and docs PR checklist defined."
  printf '%s\n' "4. [ ] Local contributor instructions verified for running lint and preview commands."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
