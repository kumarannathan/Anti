declare module 'matter-js' {
  export interface Vector {
    x: number;
    y: number;
  }

  export interface MatterBody {
    position: Vector;
    mass: number;
    plugin: Record<string, unknown>;
  }

  export interface MatterEngine {
    world: unknown;
    enableSleeping: boolean;
  }

  export const Engine: {
    create(options?: { gravity?: Vector }): MatterEngine;
    update(engine: MatterEngine, delta?: number): void;
    clear(engine: MatterEngine): void;
  };

  export const Bodies: {
    rectangle(
      x: number,
      y: number,
      width: number,
      height: number,
      options?: {
        isStatic?: boolean;
        chamfer?: { radius?: number };
        restitution?: number;
        friction?: number;
        frictionAir?: number;
        inertia?: number;
      },
    ): MatterBody;
  };

  export const Body: {
    applyForce(body: MatterBody, position: Vector, force: Vector): void;
    setVelocity(body: MatterBody, velocity: Vector): void;
    setPosition(body: MatterBody, position: Vector): void;
  };

  export const Composite: {
    add(world: unknown, objects: MatterBody | MatterBody[]): void;
    clear(world: unknown, keepStatic?: boolean, deep?: boolean): void;
  };
}
