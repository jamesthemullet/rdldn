// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { moveWithArrows } from "./menu-keys";

const find = (id: string) => document.getElementById(id) as HTMLElement;
const press = (code: string, options: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { code, bubbles: true, cancelable: true, ...options });
  document.activeElement?.dispatchEvent(event);
  return event;
};

describe("moving round a menu with the walking keys", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="menu">
        <input id="score" type="range" />
        <button id="meh">Meh</button>
        <a id="review" href="/" hidden>Read the review</a>
        <button id="no">Not now</button>
        <button id="yes">Start a shift</button>
      </section>`;
    moveWithArrows(find("menu"));
    find("yes").focus();
  });

  it("goes left to Not now and back again", () => {
    press("ArrowLeft");
    expect(document.activeElement?.id).toBe("no");
    press("ArrowRight");
    expect(document.activeElement?.id).toBe("yes");
    press("KeyA");
    expect(document.activeElement?.id).toBe("no");
  });

  it("skips hidden buttons and stops at the ends", () => {
    for (let i = 0; i < 5; i += 1) press("ArrowLeft");
    expect(document.activeElement?.id).toBe("meh");
    for (let i = 0; i < 5; i += 1) press("ArrowRight");
    expect(document.activeElement?.id).toBe("yes");
  });

  it("ignores a key still held down from walking", () => {
    press("ArrowLeft", { repeat: true });
    expect(document.activeElement?.id).toBe("yes");
  });

  it("leaves the arrows to the score slider", () => {
    const game = vi.fn();
    window.addEventListener("keydown", game);
    find("score").focus();
    expect(press("ArrowRight").defaultPrevented).toBe(false);
    expect(document.activeElement?.id).toBe("score");
    expect(game).not.toHaveBeenCalled();
    window.removeEventListener("keydown", game);
  });
});
