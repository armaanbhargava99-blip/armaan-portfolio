export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
}

/** Tiny semi-implicit spring. One dimension; instantiate per axis. */
export class Spring {
  value: number;
  target: number;
  velocity = 0;
  constructor(
    initial: number,
    private cfg: SpringConfig,
  ) {
    this.value = initial;
    this.target = initial;
  }
  /** Advance by dt seconds. Returns true while still moving. */
  step(dt: number): boolean {
    const { stiffness, damping, mass = 1 } = this.cfg;
    const d = Math.min(dt, 1 / 30);
    const force = -stiffness * (this.value - this.target) - damping * this.velocity;
    this.velocity += (force / mass) * d;
    this.value += this.velocity * d;
    const moving = Math.abs(this.velocity) > 0.01 || Math.abs(this.value - this.target) > 0.01;
    if (!moving) {
      this.value = this.target;
      this.velocity = 0;
    }
    return moving;
  }
}
