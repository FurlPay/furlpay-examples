/**
 * Spend cap for agent payments. The agent never holds an unlimited key:
 * every payment is checked against a per-call limit and a total budget
 * before it is sent, and the tool refuses once either is exceeded.
 */
export class BudgetGuard {
  private spent = 0;

  constructor(
    private readonly totalCap: number,
    private readonly perCallCap: number,
  ) {
    if (totalCap <= 0 || perCallCap <= 0) throw new Error("caps must be positive");
    if (perCallCap > totalCap) throw new Error("per-call cap cannot exceed the total cap");
  }

  /** Throws when the payment would break a cap; records it otherwise. */
  authorize(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount must be positive");
    if (amount > this.perCallCap) {
      throw new Error(`payment of ${amount} exceeds the per-call cap of ${this.perCallCap}`);
    }
    if (this.spent + amount > this.totalCap) {
      throw new Error(
        `payment of ${amount} exceeds the remaining budget of ${this.totalCap - this.spent}`,
      );
    }
    this.spent += amount;
  }

  get remaining(): number {
    return this.totalCap - this.spent;
  }
}
