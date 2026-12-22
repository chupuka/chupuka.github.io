export function createSpring({ stiffness = 260, damping = 24, value = 0 } = {}) {
  let position = value;
  let velocity = 0;
  let target = value;

  return {
    get position() {
      return position;
    },
    get velocity() {
      return velocity;
    },
    get target() {
      return target;
    },
    setTarget(next) {
      target = next;
    },
    snap(next = target) {
      target = next;
      position = next;
      velocity = 0;
    },
    step(delta) {
      const dt = Math.min(0.032, Math.max(0.001, delta));
      velocity = (velocity + (target - position) * stiffness * dt) * Math.exp(-damping * dt);
      position += velocity * dt;
      return position;
    },
    get settled() {
      return Math.abs(target - position) < 0.0005 && Math.abs(velocity) < 0.002;
    }
  };
}
