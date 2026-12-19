# Code scanning

Every push and pull request is scanned with Semgrep CE by the code scan of the Sliceworkz Software Factory, in the
`code-scan` job of `.github/workflows/code-scan.yml`. A finding of severity error fails the job; warnings and info are only reported. It reports in annotations on the findings' lines, the job summary,
the `code-scan-reports` artifact, and alerts under *Security → Code scanning*, where GitHub opens and closes them as
findings come and go. On a pull request only what the pull request adds is reported. **The reference, with how to
configure it and deal with a finding: `docs/code-scanning.md` in `sliceworkz/software-factory`.**

This repository is public, so it cannot use the Software Factory's action, which lives in a private repository. It
keeps a copy in `.github/actions/code-scan/`, which the Software Factory replaces through a pull request with each of
its releases. **Never edit the copy**: the action refuses to run a copy that differs from its manifest.

## What is scanned here

`.github/code-scan.yaml` names the rule sets: HTML, the JavaScript in the pages, Bash, the nginx configuration, the
GitHub Actions workflows, and secrets. The copy of the code scan is not scanned; it is scanned in the Software Factory.

## What was decided

**Rules left out**, each with its reason in `.github/code-scan.yaml`:

None.

**Findings suppressed on their line**, each with its reason in the `nosemgrep` comment there: the total count of CRM scripts over every page in
`.github/set-crm.sh`, and the meeting page kept out of search on purpose (`meeting.html`).

## Dealing with a finding

Fix it; or, when it is harmless in that one place, suppress it on its line with
`nosemgrep: <rule id> -- <why>`; or, when the rule does not fit this repository, leave it out in
`.github/code-scan.yaml` with its reason, and add it to the table above.
