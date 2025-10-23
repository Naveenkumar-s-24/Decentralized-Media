export function formatTokens(amount: number): string {
  return (amount / 10).toFixed(1);
}

export function formatTokensWhole(amount: number): number {
  return amount / 10;
}
