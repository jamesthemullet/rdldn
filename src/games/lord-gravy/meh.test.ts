import { describe, expect, it } from "vitest";
import { parseMehs, toggleMeh } from "./meh";

describe("the meh list", () => {
  it("adds a line, and takes it off if he changes his mind", () => {
    expect(toggleMeh(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleMeh(["a", "b"], "a")).toEqual(["b"]);
  });

  it.each([[null, []], ["nope", []], ["{}", []], ['["a",1]', ["a"]]])("reads %s", (raw, lines) => {
    expect(parseMehs(raw)).toEqual(lines);
  });
});
