import {
  RobotCar,
  RobotState,
  ThermalPid,
  applyByteOp,
  drumTemperature,
  hopperRateOfRise,
  toggleBit,
} from './sim';

describe('ThermalPid', () => {
  it('llega al objetivo y se queda a menos de 3 °C', () => {
    const pid = new ThermalPid();
    pid.setSetpoint(180);
    pid.advance(120);
    expect(Math.abs(pid.temperature - 180)).toBeLessThan(3);
  });

  it('se enfría sin calentar cuando el objetivo baja', () => {
    const pid = new ThermalPid();
    pid.setSetpoint(150);
    pid.advance(60);
    pid.setSetpoint(80);
    pid.advance(1);
    expect(pid.power).toBe(0);
    expect(pid.temperature).toBeLessThan(150);
  });

  it('limita el objetivo entre ambiente y 250 °C', () => {
    const pid = new ThermalPid();
    pid.setSetpoint(900);
    expect(pid.setpoint).toBe(250);
    pid.setSetpoint(-5);
    expect(pid.setpoint).toBe(25);
  });
});

describe('curva de tueste', () => {
  it('cae al cargar el café y después sube', () => {
    expect(drumTemperature(1.2)).toBeLessThan(drumTemperature(0));
    expect(drumTemperature(12)).toBeGreaterThan(drumTemperature(4));
    expect(hopperRateOfRise(0.5)).toBeLessThan(0);
    expect(hopperRateOfRise(8)).toBeGreaterThan(0);
  });
});

describe('operaciones de byte', () => {
  it('se mantienen en 8 bits', () => {
    expect(applyByteOp(0b10000001, 'shl')).toBe(0b00000010);
    expect(applyByteOp(0b10000001, 'shr')).toBe(0b01000000);
    expect(applyByteOp(0x0f, 'not')).toBe(0xf0);
    expect(applyByteOp(255, 'inc')).toBe(0);
    expect(toggleBit(0, 7)).toBe(128);
  });
});

describe('RobotCar', () => {
  it('recorre la pista sin salirse ni chocar y usa todos los estados', () => {
    const obstacles = [
      { x: 2.6, z: -1.7, r: 0.85 },
      { x: -2.8, z: 1.7, r: 0.85 },
      { x: 3.4, z: 2.7, r: 0.6 },
    ];
    const car = new RobotCar(5.6, 4.1, obstacles);
    const seen = new Set<RobotState>();
    const cells = new Set<string>();
    for (let i = 0; i < 60 * 180; i++) {
      car.advance(1 / 60);
      seen.add(car.state);
      cells.add(`${Math.round(car.x / 2)},${Math.round(car.z / 2)}`);
      expect(Math.abs(car.x)).toBeLessThan(5.6);
      expect(Math.abs(car.z)).toBeLessThan(4.1);
      for (const o of obstacles) expect(Math.hypot(car.x - o.x, car.z - o.z)).toBeGreaterThan(o.r);
    }
    expect(seen.size).toBe(5);
    expect(cells.size).toBeGreaterThan(5);
  });
});
