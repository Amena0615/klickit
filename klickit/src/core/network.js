// Pretends to be a slow network, so services behave like a real back end
// (the brief asks for asynchronous calls with a small simulated delay).
// Every service method should start with: await simulateNetwork();

let latencyMs = 300;

/** Tests call setLatency(0) so they run fast. */
export function setLatency(ms) {
  latencyMs = ms;
}

export function simulateNetwork() {
  return new Promise((resolve) => setTimeout(resolve, latencyMs));
}
