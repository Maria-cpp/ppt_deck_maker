# Testing

## Manual Testing Checklist
- [ ] Topic input validates empty submissions
- [ ] Questions endpoint returns valid JSON array
- [ ] Each LLM provider produces parseable deck spec JSON
- [ ] All 6 slide types render correctly in PowerPoint
- [ ] Color theme applies consistently across slides
- [ ] Footer text and page numbers display correctly
- [ ] Download triggers automatically with correct filename
- [ ] Error states show user-friendly messages
- [ ] CLI mode produces a valid .pptx file
- [ ] Missing API key shows clear error message

## Provider Testing
- [ ] `LLM_PROVIDER=gemini` generates valid deck
- [ ] `LLM_PROVIDER=groq` generates valid deck
- [ ] `LLM_PROVIDER=anthropic` generates valid deck
- [ ] JSON extraction handles code fences from each provider

## Edge Cases
- [ ] Very short topic (one word)
- [ ] Very long topic (multiple paragraphs)
- [ ] Special characters and unicode in topic
- [ ] No style questions answered (all defaults)
- [ ] LLM returns malformed JSON (graceful error, no crash)
