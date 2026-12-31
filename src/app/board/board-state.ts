import { Injectable, signal } from '@angular/core';
import { ByteOp, RobotState, ThermalPid, applyByteOp, toggleBit } from './sim';

/** Estado que comparten la placa 3D, los paneles y el monitor serial. */
@Injectable({ providedIn: 'root' })
export class BoardState {
  readonly pid = new ThermalPid();

  readonly setpoint = signal(this.pid.setpoint);
  readonly temperature = signal(this.pid.temperature);
  readonly byte = signal(0b01010011);
  readonly ledsOn = signal(true);
  readonly track = signal<number | null>(null);
  readonly paused = signal(false);
  readonly robotState = signal<RobotState>('forward');
  /** `false` si el navegador no pudo crear la escena 3D. */
  readonly sceneAvailable = signal(true);

  nudgeSetpoint(delta: number): void {
    this.setSetpoint(this.pid.setpoint + delta);
  }

  setSetpoint(value: number): void {
    this.pid.setSetpoint(value);
    this.setpoint.set(this.pid.setpoint);
  }

  toggleBit(bit: number): void {
    this.byte.update((v) => toggleBit(v, bit));
  }

  byteOp(op: ByteOp): void {
    this.byte.update((v) => applyByteOp(v, op));
  }

  setByte(value: number): void {
    this.byte.set(value & 0xff);
  }
}
