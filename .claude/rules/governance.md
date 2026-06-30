# Governance & Scope

## Editing Rules

When modifying CLAUDE.md, LLM prompts (`lib/claude.js`), deck spec JSON schema, API endpoint contracts, or slide type definitions:

- Treat changes as governance-level architectural corrections
- Do not introduce new features without approval
- Do not expand scope beyond current phase
- Do not refactor unrelated sections
- Do not change endpoints or contracts unless explicitly requested
- Only modify what is explicitly instructed
- List additional improvements separately — do not auto-apply

## Scope Boundaries

### Prototype Phase - IN SCOPE
- Reliable deck generation from topic + style preferences
- All three LLM providers working correctly
- Six slide types rendering properly
- Web UI and CLI both functional
- Basic error handling for API failures
- Clean download experience

### Prototype Phase - OUT OF SCOPE
- User authentication or access control
- Custom logo/image insertion
- Slide reordering or editing after generation
- Template library or saved presets
- Usage tracking, analytics, rate limiting
- Database or persistent storage
- Multi-language support

## Definition of Done — Prototype

- [ ] All three LLM providers generate valid decks consistently
- [ ] All six slide types render correctly in PowerPoint/Google Slides
- [ ] Web UI and CLI flows work end-to-end
- [ ] Error messages are clear for non-technical users
- [ ] README.md accurately reflects current setup
- [ ] At least 5 different topics tested successfully
- [ ] Deployed to at least one hosting platform

## Future Phases (Not Current Scope)

**Phase 1 — Team Ready:** Basic auth, company branding, usage logging
**Phase 2 — Enhanced Decks:** Image/chart slides, editing, template library, PDF export
**Phase 3 — Scale:** Rate limiting, cost dashboard, caching, queue system

## Priorities
1. **Simplicity** — Small, readable codebase
2. **Reliability** — Generate successfully or fail clearly
3. **Output quality** — Professional, polished .pptx
4. **Cost awareness** — Minimize LLM API costs
