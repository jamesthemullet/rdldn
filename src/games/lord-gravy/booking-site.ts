// The Devonshire's booking page, on his phone, on a Thursday morning. The rules are in booking.ts.
import { isSoldOut, pickTable, type Release, reload, startRelease, stepRelease, TIMES } from "./booking";
import { BOOKING_SITE } from "./dialogue";
import { moveWithArrows } from "./menu-keys";

type Elements = {
  dialog: HTMLDialogElement;
  clock: HTMLElement;
  status: HTMLElement;
  tables: HTMLElement;
  reload: HTMLButtonElement;
};

const statusOf = (release: Release) => {
  if (release.busy) return release.busy.table === null ? BOOKING_SITE.loading : BOOKING_SITE.submitting;
  if (release.isTooLate) return BOOKING_SITE.tooLate;
  if (release.page === "closed") return BOOKING_SITE.closed;
  return isSoldOut(release) ? BOOKING_SITE.soldOut : BOOKING_SITE.open;
};

export const createBookingSite = ({ dialog, clock, status, tables, reload: again }: Elements) => {
  let current: { release: Release; onDone: (time: string | null) => void } | null = null;
  let shown = "";
  moveWithArrows(dialog);

  const show = (release: Release) => {
    const time = `Thu 10:${Math.min(59, 29 + Math.floor(release.clock))}`;
    if (clock.textContent !== time) clock.textContent = time;
    const text = statusOf(release);
    if (status.textContent !== text) status.textContent = text;
    dialog.classList.toggle("busy", release.busy !== null);
    const page = String(release.page);
    if (page === shown) return;
    shown = page;
    tables.replaceChildren(
      ...(release.page === "closed" ? [] : release.page).map((table) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = TIMES[table];
        button.addEventListener("click", () => pickTable(release, table));
        return button;
      })
    );
    // The one he pressed may have just been taken away.
    if (!dialog.contains(document.activeElement)) again.focus();
  };
  again.addEventListener("click", () => {
    if (current) reload(current.release);
  });
  // However it closes: a table, the button or the Escape key.
  const finish = (time: string | null) => {
    const done = current?.onDone;
    current = null;
    done?.(time);
  };
  dialog.addEventListener("close", () => finish(null));

  return {
    isOpen: () => current !== null,
    open: (onDone: (time: string | null) => void) => {
      current = { release: startRelease(), onDone };
      shown = "closed";
      tables.replaceChildren();
      show(current.release);
      dialog.showModal();
      again.focus();
    },
    step: (dt: number) => {
      if (!current) return;
      const { release } = current;
      const picked = release.busy?.table ?? null;
      stepRelease(release, dt);
      show(release);
      if (!release.isBooked || picked === null) return;
      dialog.close();
      finish(TIMES[picked]);
    },
  };
};
