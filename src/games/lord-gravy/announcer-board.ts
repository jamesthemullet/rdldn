// The departures board, the queue in front of it and the microphone. The rules are in announcer.ts.
import { type Announcing, type AnnouncingEvent, earnedFrom, PLACES, shoutPlatform, startAnnouncing, stepAnnouncing } from "./announcer";
import { ANNOUNCER } from "./dialogue";
import { moveWithArrows } from "./menu-keys";

type Elements = {
  dialog: HTMLDialogElement;
  clock: HTMLElement;
  board: HTMLElement;
  commuter: HTMLElement;
  patience: HTMLElement;
  result: HTMLElement;
  platforms: HTMLElement;
};
type Actions = { onDone: (job: Announcing) => void };

export const createAnnouncerBoard = ({ dialog, clock, board, commuter, patience, result, platforms }: Elements, { onDone }: Actions) => {
  let current: Announcing | null = null;
  moveWithArrows(dialog);
  const setText = (element: HTMLElement, text: string) => {
    if (element.textContent !== text) element.textContent = text;
  };

  const rows = PLACES.map((place) => {
    const row = document.createElement("li");
    const platform = document.createElement("strong");
    row.append(place, platform);
    return { place, row, platform };
  });
  board.replaceChildren(...rows.map(({ row }) => row));

  const show = (job: Announcing) => {
    setText(clock, ANNOUNCER.status(job.left, earnedFrom(job)));
    for (const { place, row, platform } of rows) {
      row.hidden = !job.board.includes(place);
      setText(platform, ANNOUNCER.platform(job.board.indexOf(place) + 1));
      row.classList.toggle("changed", job.changed.includes(place));
    }
    const isGlaredAt = job.glaredAtFor > 0;
    setText(commuter, isGlaredAt ? ANNOUNCER.glare : ANNOUNCER.shouts[job.asked % ANNOUNCER.shouts.length](job.commuter.place));
    patience.style.transform = `scaleX(${isGlaredAt ? 0 : Math.max(0, job.commuter.left / job.commuter.patience)})`;
    dialog.classList.toggle("glared-at", isGlaredAt);
  };
  const tell = (job: Announcing, event: AnnouncingEvent) => {
    if (event === "finished") return;
    const lines = ANNOUNCER.results[event];
    setText(result, lines[(job.sentRight + job.sentWrong + job.missed) % lines.length]);
  };
  const shout = (platform: number) => {
    if (!current || platform > current.board.length) return;
    const event = shoutPlatform(current, platform);
    if (event) tell(current, event);
    show(current);
  };

  const buttons = PLACES.map((_, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(i + 1);
      button.setAttribute("aria-label", ANNOUNCER.platform(i + 1));
      button.addEventListener("click", () => shout(i + 1));
      return button;
    });
  platforms.replaceChildren(...buttons);
  dialog.addEventListener("keydown", (event) => {
    const platform = Number(event.key);
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || !(platform >= 1 && platform <= PLACES.length)) return;
    event.preventDefault();
    shout(platform);
  });
  // However it closes: the end of the shift, the button or the Escape key. He's paid for what he did.
  const finish = () => {
    const job = current;
    current = null;
    if (job) onDone(job);
  };
  dialog.addEventListener("close", finish);

  return {
    isOpen: () => current !== null,
    open: (shifts: number) => {
      current = startAnnouncing(shifts);
      const { length } = current.board;
      buttons.forEach((button, i) => {
        button.hidden = i >= length;
      });
      setText(result, "");
      show(current);
      dialog.showModal();
      buttons[0].focus();
    },
    step: (dt: number) => {
      if (!current) return;
      const job = current;
      for (const event of stepAnnouncing(job, dt)) tell(job, event);
      show(job);
      if (job.left > 0) return;
      dialog.close();
      finish();
    },
  };
};
