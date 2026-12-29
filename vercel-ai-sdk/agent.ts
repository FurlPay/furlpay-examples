import { generateText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { Furlpay } from "@furlpay/furlpay-node";
import { z } from "zod";
import { BudgetGuard } from "./budget.js";

// Hard caps, in USDC. The agent can never spend past these in one run,
// no matter what the model decides to do.
const budget = new BudgetGuard(
  Number(process.env.FURLPAY_TOTAL_CAP ?? "1.00"),
  Number(process.env.FURLPAY_PER_CALL_CAP ?? "0.10"),
);

const furlpay = new Furlpay({ apiKey: process.env.FURLPAY_API_KEY! });

const { text } = await generateText({
  model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
  prompt:
    process.argv[2] ??
    "Pay 0.01 USDC to the address in DEMO_DESTINATION for one weather API call.",
  tools: {
    payForApiCall: tool({
      description:
        "Pay a small USDC amount for an API call. Payments are capped per " +
        "call and in total; the tool refuses when a cap would be exceeded.",
      inputSchema: z.object({
        destination: z.string().describe("Recipient wallet address"),
        amount: z.number().positive().describe("Amount in USDC"),
        purpose: z.string().describe("What the payment is for"),
      }),
      execute: async ({ destination, amount, purpose }) => {
        // Throws before any money moves when a cap would be broken.
        budget.authorize(amount);
        const result = await furlpay.wallets.transfer({
          destination,
          amount: String(amount),
          token: "USDC",
          chain: "solana",
        });
        return {
          paid: amount,
          destination,
          purpose,
          budgetRemaining: budget.remaining,
          result,
        };
      },
    }),
  },
});

console.log(text);
