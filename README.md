# Text Summarizer
A browser-based extractive summarizer with an optional external summarization API. The default local mode ranks source sentences by word frequency and retains their original order. It is heuristic, not a generative model.

## Run
Node.js 22+; no dependencies or API key required.
```sh
npm start
npm test
```
Open http://127.0.0.1:3000. Submit text between 200 and 100,000 characters.

## Optional remote mode
Set `ACCESS_TOKEN` (do not commit it) and `HF_SUMMARY_URL` to your authorized summarization inference endpoint that accepts Hugging Face-style JSON and returns an array containing `summary_text`. The external provider receives submitted text; avoid private content without authorization. Provider limits may truncate long documents. The remote adapter has not been live-tested without credentials.

The API accepts POST /summarize with JSON `{"text_to_summarize":"..."}` and returns `{"summary":"...","mode":"local-extractive"}`.
