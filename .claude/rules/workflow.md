# Workflow Rules

## Progress Tracking (Mandatory)

Update `Progress_Report.md` whenever a feature is completed, a bug is fixed, a milestone is reached, or any significant progress occurs.

**Entry format:**
```markdown
## [Date] - [Module/Feature]
**Status:** Completed | In Progress | Blocked
**What was done:**
- Bullet points
**Next steps:**
- What comes next
```

Do not batch updates. Log progress as it happens.

## Task Management (Mandatory)

Create todo lists when a task involves 3+ steps, spans multiple files, or has dependencies.

- Create the list BEFORE starting implementation
- Only ONE task `in_progress` at a time
- Mark `completed` IMMEDIATELY after finishing

## Documentation Sync (Mandatory)

### Update README.md when:
- Adding features, scripts, commands, providers, or dependencies
- Changing installation or setup steps
- Adding environment variables

### Update CLAUDE.md or `.claude/rules/` when:
- Adding slide types or LLM providers
- Changing the deck spec JSON contract
- Changing API endpoints
- Adding modules or architectural changes

## Output Expectations

1. Provide file paths + complete file contents
2. Keep scope within current phase boundaries
3. Test with multiple LLM providers when changing prompts
4. Follow existing ES Module patterns
5. Keep frontend as vanilla HTML/CSS/JS
6. Never hardcode API keys
7. Update progress report as you work
