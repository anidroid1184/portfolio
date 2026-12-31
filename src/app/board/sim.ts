/**
 * Simulaciones de los proyectos de hardware que se ven sobre la placa.
 * No dependen del navegador ni de three.js, así que se prueban solas.
 */

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Horno con el mismo lazo PID del repositorio control-temperatura-PID. */
export class ThermalPid {
  static readonly KP = 350;
  static readonly KI = 5;
  static readonly KD = 1.8;
  static readonly MAX_OUTPUT = 7400;
  static readonly AMBIENT = 25;
  static readonly STEP = 0.1;

  setpoint = 100;
  temperature = ThermalPid.AMBIENT;
  output = 0;

  private integral = 0;
  private previousError = 0;
  private pending = 0;

  /** Potencia del calefactor entre 0 y 1. */
  get power(): number {
    return this.output / ThermalPid.MAX_OUTPUT;
  }

  nudge(delta: number): void {
    this.setSetpoint(this.setpoint + delta);
  }

  setSetpoint(value: number): void {
    this.setpoint = clamp(Math.round(value), ThermalPid.AMBIENT, 250);
  }

  advance(seconds: number): void {
    this.pending += seconds;
    while (this.pending >= ThermalPid.STEP) {
      this.pending -= ThermalPid.STEP;
      this.step(ThermalPid.STEP);
    }
  }

  private step(dt: number): void {
    // El MAX6675 entrega la temperatura en pasos de 0,25 °C.
    const measured = Math.round(this.temperature * 4) / 4;
    const error = this.setpoint - measured;
    this.integral = clamp(this.integral + ThermalPid.KI * error * dt, -500, 500);
    const derivative = (ThermalPid.KD * (error - this.previousError)) / dt;
    this.previousError = error;
    this.output = clamp(
      ThermalPid.KP * error + this.integral + derivative,
      0,
      ThermalPid.MAX_OUTPUT,
    );
    const heating = 22 * this.power;
    const cooling = 0.03 * (this.temperature - ThermalPid.AMBIENT);
    this.temperature += (heating - cooling) * dt;
  }
}

/** Temperatura del tambor en el minuto `t` (0 a 15) de un tueste de ejemplo. */
export function drumTemperature(t: number): number {
  return 92 + 108 * Math.exp(-t * 1.5) + 118 * (1 - Math.exp(-Math.max(0, t - 0.8) / 6.5));
}

/** Temperatura de la tolva para el mismo tueste. */
export function hopperTemperature(t: number): number {
  return drumTemperature(t) * 0.86 + 6;
}

/** Tasa de subida (RoR) de la tolva en °C por minuto. */
export function hopperRateOfRise(t: number): number {
  return (hopperTemperature(t + 0.1) - hopperTemperature(t - 0.1)) / 0.2;
}

export type ByteOp = 'shl' | 'shr' | 'not' | 'inc';

export function applyByteOp(value: number, op: ByteOp): number {
  switch (op) {
    case 'shl':
      return (value << 1) & 0xff;
    case 'shr':
      return (value >> 1) & 0xff;
    case 'not':
      return ~value & 0xff;
    case 'inc':
      return (value + 1) & 0xff;
  }
}

export function toggleBit(value: number, bit: number): number {
  return (value ^ (1 << bit)) & 0xff;
}

export type RobotState = 'forward' | 'stop' | 'reverse' | 'turn' | 'check';

export interface Obstacle {
  x: number;
  z: number;
  r: number;
}

/** Carro que esquiva obstáculos con la secuencia del repositorio Robot-arduino. */
export class RobotCar {
  static readonly STOP_DISTANCE = 1.7;
  static readonly BODY = 0.9;

  x = 0;
  z = 0;
  heading = 0.6;
  distance = 0;
  state: RobotState = 'forward';

  private elapsed = 0;
  private turnSide = 1;

  constructor(
    readonly halfWidth: number,
    readonly halfDepth: number,
    readonly obstacles: Obstacle[],
  ) {
    this.distance = this.measure(this.heading);
  }

  /** Distancia libre desde el centro del carro en la dirección dada. */
  measure(heading: number): number {
    const dx = Math.cos(heading);
    const dz = Math.sin(heading);
    let best = Infinity;
    if (dx !== 0)
      best = Math.min(best, ((dx > 0 ? this.halfWidth : -this.halfWidth) - this.x) / dx);
    if (dz !== 0)
      best = Math.min(best, ((dz > 0 ? this.halfDepth : -this.halfDepth) - this.z) / dz);
    for (const o of this.obstacles) {
      const ox = o.x - this.x;
      const oz = o.z - this.z;
      const along = ox * dx + oz * dz;
      const radius = o.r + RobotCar.BODY * 0.6;
      const offset = ox * ox + oz * oz - along * along;
      if (along > 0 && offset < radius * radius) {
        best = Math.min(best, along - Math.sqrt(radius * radius - offset));
      }
    }
    return Math.max(0, best);
  }

  advance(seconds: number): void {
    const dt = Math.min(seconds, 0.05);
    this.elapsed += dt;
    this.distance = this.measure(this.heading);
    switch (this.state) {
      case 'forward':
        if (this.distance < RobotCar.STOP_DISTANCE) this.enter('stop');
        else this.move(1.7 * dt);
        break;
      case 'stop':
        if (this.elapsed > 0.45) this.enter('reverse');
        break;
      case 'reverse':
        if (this.elapsed > 0.5 || this.measure(this.heading + Math.PI) < 1) {
          const right = this.measure(this.heading + 1.2);
          const left = this.measure(this.heading - 1.2);
          this.turnSide = right > left ? 1 : -1;
          this.enter('turn');
        } else this.move(-1.1 * dt);
        break;
      case 'turn':
        this.heading += this.turnSide * 1.9 * dt;
        if (this.elapsed > 0.65) this.enter('check');
        break;
      case 'check':
        if (this.elapsed > 0.3) {
          this.enter(this.distance > RobotCar.STOP_DISTANCE * 1.3 ? 'forward' : 'turn');
        }
        break;
    }
  }

  private move(step: number): void {
    this.x += Math.cos(this.heading) * step;
    this.z += Math.sin(this.heading) * step;
  }

  private enter(state: RobotState): void {
    this.state = state;
    this.elapsed = 0;
  }
}
