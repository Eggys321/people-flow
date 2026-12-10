// Simulates network latency so loading states behave like a real API call.
export function delay(ms = 450): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
