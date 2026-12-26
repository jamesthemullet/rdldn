import type { Input } from "./sim";

const KEY_DIRECTIONS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};
const JOYSTICK_RADIUS = 44;

/** Gives the keyboard back to the game, if one of the buttons round the edge has it. */
const leaveButton = (target: EventTarget | null) => {
  if (target instanceof HTMLElement) target.closest<HTMLElement>(".hud button, .hud a, .zoom button, .buttons button")?.blur();
};

type Elements = { stick: HTMLElement; knob: HTMLElement; use: HTMLElement; ladle: HTMLElement };

/** Keyboard and touch both end up as the same Input. */
export const createControls = ({ stick, knob, use, ladle }: Elements) => {
  const held = new Set<string>();
  const joystick = { x: 0, z: 0 };
  let stickPointer: number | null = null;
  let usePressed = false;
  let ladlePressed = false;

  const setStick = (x: number, z: number) => {
    joystick.x = x;
    joystick.z = z;
    knob.style.transform = `translate(${x * JOYSTICK_RADIUS}px, ${z * JOYSTICK_RADIUS}px)`;
  };
  const release = () => {
    held.clear();
    stickPointer = null;
    usePressed = false;
    ladlePressed = false;
    setStick(0, 0);
  };
  const moveStick = (event: PointerEvent) => {
    if (event.pointerId !== stickPointer) return;
    const area = stick.getBoundingClientRect();
    const x = (event.clientX - area.left - area.width / 2) / JOYSTICK_RADIUS;
    const z = (event.clientY - area.top - area.height / 2) / JOYSTICK_RADIUS;
    const reach = Math.max(1, Math.hypot(x, z));
    setStick(x / reach, z / reach);
  };
  const endStick = (event: PointerEvent) => {
    if (event.pointerId !== stickPointer) return;
    stickPointer = null;
    setStick(0, 0);
  };

  stick.addEventListener("pointerdown", (event) => {
    if (stickPointer !== null) return;
    stickPointer = event.pointerId;
    stick.setPointerCapture(event.pointerId);
    moveStick(event);
  });
  stick.addEventListener("pointermove", moveStick);
  stick.addEventListener("pointerup", endStick);
  stick.addEventListener("pointercancel", endStick);
  // Pointer events respond at once, and still work while the other thumb is on the stick.
  use.addEventListener("pointerdown", () => {
    usePressed = true;
  });
  ladle.addEventListener("pointerdown", () => {
    ladlePressed = true;
  });

  // Or the space bar would press the same button again, while he stands there being eaten by peas.
  // Before the click does anything, because a menu gives the focus back to whatever had it.
  window.addEventListener(
    "click",
    ({ target, detail }) => {
      // Enter and Space count as clicks as well, but anybody using those needs to keep their place.
      if (detail > 0) leaveButton(target);
    },
    true
  );

  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (KEY_DIRECTIONS[event.code]) {
      event.preventDefault();
      leaveButton(event.target);
      held.add(event.code);
    } else if (event.code === "Space") {
      // A focused button or link keeps its normal Space behaviour.
      if (event.target instanceof HTMLElement && event.target.closest("button, a")) return;
      event.preventDefault();
      if (!event.repeat) ladlePressed = true;
    } else if (event.code === "KeyE" && !event.repeat) {
      usePressed = true;
    }
  });
  window.addEventListener("keyup", (event) => held.delete(event.code));
  window.addEventListener("blur", release);

  return {
    release,
    /** Button presses are reported once, then forgotten. */
    read: (): Input => {
      let { x, z } = joystick;
      for (const key of held) {
        x += KEY_DIRECTIONS[key][0];
        z += KEY_DIRECTIONS[key][1];
      }
      const input = { x, z, use: usePressed, ladle: ladlePressed };
      usePressed = false;
      ladlePressed = false;
      return input;
    },
  };
};
