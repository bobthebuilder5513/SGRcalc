# SGRcalc AI backend setup

The GitHub Pages frontend is static. Natural-language understanding runs in the Node service in `server/index.js`; the OpenAI credential must stay on that server and must never be placed in `ai-assistant.js`.

## Deploy on Render

1. In Render, choose **New → Blueprint** and connect the `bobthebuilder5513/SGRcalc` GitHub repository.
2. Render reads the root `render.yaml` and creates the `sgrcalc-ai` web service.
3. Open the service's **Environment** settings and add `OPENAI_API_KEY` as a secret value. Do not commit it to GitHub or paste it into the browser.
4. Keep `OPENAI_MODEL` at the configured supported model, or change it to a model enabled for the API project.
5. Wait for the service to deploy. Check `https://sgrcalc-ai.onrender.com/health`; it should return `ok: true` and `configured: true`.

The frontend is configured to call `https://sgrcalc-ai.onrender.com/api/assistant`. If Render assigns a different service hostname, update `window.SGR_AI_ENDPOINT` in `ai-assistant.js` to that service's `/api/assistant` URL.

## What the backend does

- Uses the OpenAI Responses API to understand natural, informal user wording and identify intent, values and units.
- Handles conversions with a deterministic server-side conversion table; the model interprets the request but does not calculate the conversion.
- Sends the available calculator names and categories to the model for calculator discovery.
- Never exposes the API key to the browser.
- Returns a clear error if the API key is missing or the AI provider is unavailable. The frontend then falls back to its local calculator finder and common unit conversions.

## Cost and safety

OpenAI API usage is billed separately from a ChatGPT subscription. Set usage limits and monitor API usage in the OpenAI Platform project. The backend currently has a simple request-size limit; add production rate limiting and abuse monitoring before making the endpoint broadly public. Engineering and safety-critical calculations must continue to use reviewed deterministic calculator modules, not free-form model-generated numbers.
