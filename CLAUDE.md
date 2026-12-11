# Claude Code Guidelines

## GitHub Integration

Use the **`gh` CLI** for all GitHub interactions (viewing PRs, creating PRs, posting comments, checking CI, creating issues). It is installed and authenticated. For example:

- `gh pr create --base main --title "<title>" --body-file <file>` — create a pull request
- `gh pr view <number>` / `gh pr checks <number>` — PR details and CI status
- `gh issue create --title "<title>" --label <label> --body-file <file>` — create an issue
