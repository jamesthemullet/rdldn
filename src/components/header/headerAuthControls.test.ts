// @vitest-environment happy-dom

import { beforeEach, describe, expect, test, vi } from "vitest";
import { bindSignInButtons, renderHeaderAuth } from "./headerAuthControls";

const markup = `
  <div data-auth-signed-in data-user-button hidden></div>
  <span data-auth-signed-out hidden><button type="button" data-sign-in>Sign in</button></span>
  <span data-auth-signed-out hidden><button type="button" data-sign-in>Sign in</button></span>
`;

const makeClerk = () => ({
  mountUserButton: vi.fn(),
  redirectToSignIn: vi.fn(() => Promise.resolve()),
});

beforeEach(() => {
  document.body.innerHTML = markup;
});

const userSlot = () => document.querySelector<HTMLDivElement>("[data-user-button]");
const signedOutEls = () => [...document.querySelectorAll<HTMLElement>("[data-auth-signed-out]")];

describe("renderHeaderAuth", () => {
  test("signed out: shows sign-in buttons and mounts no user button", () => {
    const clerk = makeClerk();
    renderHeaderAuth(document, false, clerk);
    expect(userSlot()?.hidden).toBe(true);
    expect(signedOutEls().every((el) => !el.hidden)).toBe(true);
    expect(clerk.mountUserButton).not.toHaveBeenCalled();
  });

  test("signed in: shows the user button, mounted once across re-renders", () => {
    const clerk = makeClerk();
    renderHeaderAuth(document, true, clerk);
    renderHeaderAuth(document, true, clerk);
    expect(userSlot()?.hidden).toBe(false);
    expect(signedOutEls().every((el) => el.hidden)).toBe(true);
    expect(clerk.mountUserButton).toHaveBeenCalledTimes(1);
    expect(clerk.mountUserButton).toHaveBeenCalledWith(userSlot());
  });

  test("signing out after signing in hides the user button again", () => {
    const clerk = makeClerk();
    renderHeaderAuth(document, true, clerk);
    renderHeaderAuth(document, false, clerk);
    expect(userSlot()?.hidden).toBe(true);
    expect(signedOutEls().every((el) => !el.hidden)).toBe(true);
  });
});

describe("bindSignInButtons", () => {
  test("redirects to Clerk sign-in when Clerk has loaded", () => {
    const clerk = makeClerk();
    const fallback = vi.fn();
    bindSignInButtons(document, () => clerk, fallback);
    document.querySelector<HTMLButtonElement>("[data-sign-in]")?.click();
    expect(clerk.redirectToSignIn).toHaveBeenCalledTimes(1);
    expect(fallback).not.toHaveBeenCalled();
  });

  test("falls back to the sign-in page when Clerk is unavailable", () => {
    const fallback = vi.fn();
    bindSignInButtons(document, () => null, fallback);
    document.querySelector<HTMLButtonElement>("[data-sign-in]")?.click();
    expect(fallback).toHaveBeenCalledTimes(1);
  });
});
