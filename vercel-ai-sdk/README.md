# Vercel AI SDK agent with a spend cap

A Vercel AI SDK tool-calling example: the model can pay for API calls
through `@furlpay/furlpay-node`, guarded by a hard spend cap: a
per-call limit and a total budget for the run. The check happens
before any money moves, so the agent never holds an unlimited key.

```sh
npm install
FURLPAY_API_KEY=sk_sandbox_... OPENAI_API_KEY=sk-... npm start
```

Caps default to 0.10 USDC per call and 1.00 USDC total. Override with
`FURLPAY_PER_CALL_CAP` and `FURLPAY_TOTAL_CAP`. See `budget.ts` for the
guard and `agent.ts` for the tool.
