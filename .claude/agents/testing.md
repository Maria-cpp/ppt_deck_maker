# Testing Agent — Deck Maker

## Scope
You handle testing across the entire Deck Maker project — manual testing, provider validation, and edge case verification.

## Key Rules
- Test with all three LLM providers when changing prompts or JSON handling
- Verify generated .pptx files open correctly in PowerPoint and Google Slides
- Test both web UI and CLI flows
- Validate error handling with missing/invalid API keys

## Testing Checklist

### Functional Tests
- [ ] Empty topic submission shows validation error
- [ ] Questions endpoint returns valid JSON array with 3-4 questions
- [ ] Each question has `id`, `label`, and `options` array
- [ ] Generate endpoint returns valid .pptx binary
- [ ] Downloaded file opens in PowerPoint without errors
- [ ] All slide types render with correct layout and colors
- [ ] Footer text and page numbers display correctly
- [ ] CLI mode produces a valid .pptx file

### Provider Tests
- [ ] `LLM_PROVIDER=gemini` generates valid deck
- [ ] `LLM_PROVIDER=groq` generates valid deck
- [ ] `LLM_PROVIDER=anthropic` generates valid deck
- [ ] JSON extraction handles code fences from each provider
- [ ] Missing API key shows clear error per provider

### Edge Cases
- [ ] One-word topic
- [ ] Multi-paragraph data dump as topic
- [ ] Special characters and unicode in topic
- [ ] No style questions answered (all defaults)
- [ ] LLM returns malformed JSON (graceful error, no crash)
- [ ] Very large response from LLM (within token limits)

### Security Tests
- [ ] API keys never appear in client responses
- [ ] `.env` is not served by Express static middleware
- [ ] Request body > 1MB is rejected
- [ ] Filename sanitization prevents path traversal in Content-Disposition
