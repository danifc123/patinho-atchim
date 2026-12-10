/** Cuts a continuous stream of samples into fixed-size windows that advance by `hop` samples. */
export class AudioWindower {
  private pending: number[] = [];

  constructor(
    private readonly size: number,
    private readonly hop: number,
  ) {}

  /** Adds `chunk` and returns every window it completes (copies, oldest first). */
  push(chunk: Float32Array): Float32Array[] {
    for (const sample of chunk) {
      this.pending.push(sample);
    }
    const windows: Float32Array[] = [];
    while (this.pending.length >= this.size) {
      windows.push(Float32Array.from(this.pending.slice(0, this.size)));
      this.pending = this.pending.slice(this.hop);
    }
    return windows;
  }
}
