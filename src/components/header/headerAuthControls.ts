// Header sign-in / account controls without React: Clerk mounts its UserButton
// straight into a div, so pages without other islands skip the React runtime.

type HeaderClerk = {
  mountUserButton: (node: HTMLDivElement) => void;
  redirectToSignIn: () => Promise<unknown>;
};

export const renderHeaderAuth = (root: ParentNode, signedIn: boolean, clerk: HeaderClerk) => {
  for (const el of root.querySelectorAll<HTMLElement>("[data-auth-signed-in]")) {
    el.hidden = !signedIn;
  }
  for (const el of root.querySelectorAll<HTMLElement>("[data-auth-signed-out]")) {
    el.hidden = signedIn;
  }
  if (!signedIn) return;
  for (const slot of root.querySelectorAll<HTMLDivElement>("[data-user-button]")) {
    if (slot.dataset.mounted) continue;
    clerk.mountUserButton(slot);
    slot.dataset.mounted = "true";
  }
};

export const bindSignInButtons = (
  root: ParentNode,
  getClerk: () => HeaderClerk | null | undefined,
  fallback: () => void = () => window.location.assign("/sign-in/")
) => {
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-sign-in]")) {
    button.addEventListener("click", () => {
      const clerk = getClerk();
      if (clerk) {
        void clerk.redirectToSignIn();
      } else {
        fallback();
      }
    });
  }
};
