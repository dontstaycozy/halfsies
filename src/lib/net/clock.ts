/**
 * Works out how far the host's clock is from ours, so both shutters fire together.
 * The fastest round trip gives the best estimate, so only improvements are kept.
 */
export class ClockSync {
  offset = 0;
  private bestRoundTrip = Infinity;

  sample(sentAt: number, receivedAt: number, hostTime: number) {
    const roundTrip = receivedAt - sentAt;
    if (roundTrip < 0 || roundTrip >= this.bestRoundTrip) return;
    this.bestRoundTrip = roundTrip;
    this.offset = hostTime - (sentAt + receivedAt) / 2;
  }

  reset() {
    this.offset = 0;
    this.bestRoundTrip = Infinity;
  }
}
