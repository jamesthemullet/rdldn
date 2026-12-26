// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { createControls } from "./controls";

const find = (id: string) => document.getElementById(id) as HTMLElement;
document.body.innerHTML = `
  <div class="hud"><button id="passport">Passport</button></div>
  <div class="buttons"><button id="use"></button><button id="ladle"></button></div>
  <div id="stick"><div id="knob"></div></div>`;
const controls = createControls({ stick: find("stick"), knob: find("knob"), use: find("use"), ladle: find("ladle") });
const press = (code: string) => document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true, cancelable: true }));

describe("the buttons round the edge", () => {
  beforeEach(() => {
    controls.release();
    find("passport").focus();
  });

  it("give the space bar back to the ladle after a click", () => {
    find("passport").dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    press("Space");
    expect(controls.read().ladle).toBe(true);
  });

  it("give it back as soon as he walks off", () => {
    press("KeyW");
    press("Space");
    expect(controls.read()).toMatchObject({ z: -1, ladle: true });
  });

  it("still work from the keyboard", () => {
    find("passport").click();
    expect(document.activeElement).toBe(find("passport"));
    press("Space");
    expect(controls.read().ladle).toBe(false);
  });
});
