<#
.SYNOPSIS
PowerShell runner for standalone skill repository doc-docs-as-code-linting-ci.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal', 'Playbook')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/doc-docs-as-code-linting-ci'
)

$ErrorActionPreference = 'Stop'
$SkillId = '425'
$SkillSlug = 'doc-docs-as-code-linting-ci'
$RepoUrl = 'https://github.com/vbc-official/doc-docs-as-code-linting-ci.git'

$RequiredInputs = @(
    @{ Field = 'Repo & Docs Framework'; Detail = 'Repository layout and static site generator (Docusaurus, MkDocs, VitePress, Mintlify, or plain Markdown).' },
    @{ Field = 'CI/CD Platform'; Detail = 'GitHub Actions, GitLab CI, or Bitbucket Pipelines.' },
    @{ Field = 'Style & Linting Priorities'; Detail = 'Target style guide (Google Developer Docs, Microsoft, custom glossary) and link-check scope.' },
    @{ Field = 'Ownership & Review Rules'; Detail = 'Directory owners (`CODEOWNERS`) and required PR checks.' }
)
$Checklist = @(
    'CI workflow file (`.github/workflows/docs-ci.yml` or equivalent) running lint, link-check, and build steps.',
    '`.markdownlint.json` and `.vale.ini` (with custom vocab rules) configured.',
    '`CODEOWNERS` and docs PR checklist defined.',
    'Local contributor instructions verified for running lint and preview commands.'
)

$WorkflowSteps = @(
    @{ Step = 'Design Repository Structure and Ownership'; Actions = @('Organize `docs/` cleanly by user journey (Quickstarts, Guides, Reference, Runbooks) and add a `CODEOWNERS` file mapping sections to owning teams.', 'Create a PR template reminding authors to update docs alongside feature changes.') },
    @{ Step = 'Configure Markdown and Prose Style Linting'; Actions = @('Set up `.markdownlint.json` for structural hygiene (heading hierarchy, fenced code languages, no trailing spaces).', 'Configure `Vale` (`.vale.ini` + custom vocabulary/accept/reject lists) to enforce consistent product terminology and plain-language rules.') },
    @{ Step = 'Add Fast Broken-Link Checking'; Actions = @('Configure `lychee` (or equivalent link checker) to validate internal relative links on every PR and external URLs on a scheduled cron (to avoid third-party rate-limit flakiness).', 'Add an exclusion list for known bot-blocking domains or localhost examples.') },
    @{ Step = 'Build the CI Workflow Pipeline'; Actions = @('Write a GitHub Actions (or GitLab CI) workflow triggered on `docs/**` and `README.md` changes running markdownlint, Vale, internal link checks, and static site build verification.', 'Set severity levels: fail the build on broken internal links and build errors; surface style suggestions as annotations.') },
    @{ Step = 'Document Local Pre-Commit & Contributor Workflow'; Actions = @('Provide a single local command (or pre-commit hook) so authors can run the exact same checks before pushing.', 'Include a 1-page `CONTRIBUTING-DOCS.md` explaining how to preview, lint, and submit doc PRs.') }
)
$Rules = @(
    'CI Split Rule: Run internal link checks on every PR (fast, deterministic); run external URL checks on a nightly/weekly schedule (prevents flaky PR blocks).',
    'Zero Unknown Vocab: Maintain a versioned `accept.txt` dictionary so product names and technical terms never trigger false-positive spelling errors.',
    'Build-Must-Pass Gate: Always run the static site build (`npm run build` / `mkdocs build --strict`) in CI to catch broken MDX/imports.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Setting Up Docs-as-Code Workflows with Link Checks and Style Linting'
            Category = 'Technical & Business Writing'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Playbook' {
        Write-Output "Playbook for $SkillSlug ($SkillId)"
        for ($i = 0; $i -lt $WorkflowSteps.Count; $i++) {
            Write-Output ("{0}. {1}" -f ($i + 1), $WorkflowSteps[$i].Step)
            foreach ($act in $WorkflowSteps[$i].Actions) { Write-Output "   - $act" }
        }
        Write-Output "Rules:"
        foreach ($r in $Rules) { Write-Output "  * $r" }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
