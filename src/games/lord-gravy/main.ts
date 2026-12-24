import { INTERACTABLES, NIGHT_BUS_STOPS, PEA_HOMES, SOLIDS, START } from "./camden";
import { createControls } from "./controls";
import { CONVERSATIONS, type Conversation, INTRO, nightBus, PEA_SQUASHED } from "./dialogue";
import { createRenderer } from "./renderer";
import { createGame, type GameEvent, MAX_ENERGY, parseSave, step, toSave, type World } from "./sim";

const SAVE_KEY = "lord-gravy-save-v1";
const STEP_SECONDS = 1 / 60;
const WORLD: World = {
  start: START,
  solids: SOLIDS,
  peaHomes: PEA_HOMES,
  busStops: NIGHT_BUS_STOPS,
  interactables: INTERACTABLES,
};

const find = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}`);
  return element as T;
};

// Private browsing can refuse storage. The game still works, it just forgets.
const readSave = () => {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY));
  } catch {
    return undefined;
  }
};
const writeSave = (value: string) => {
  try {
    localStorage.setItem(SAVE_KEY, value);
  } catch {}
};

const start = () => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = createRenderer(find<HTMLCanvasElement>("view"), calm);
  const controls = createControls({
    stick: find("stick"),
    knob: find("knob"),
    use: find("use"),
    ladle: find("ladle"),
  });
  const useButton = find<HTMLButtonElement>("use");
  const talkBox = find("talk");
  const nextButton = find<HTMLButtonElement>("talk-next");
  const reviewLink = find<HTMLAnchorElement>("talk-review");
  const quip = find("quip");
  const energyBar = find("energy");
  const fps = find("fps");

  const save = readSave();
  const game = createGame(WORLD, save);
  const saveNow = () => writeSave(JSON.stringify(toSave(game)));

  let talking: { conversation: Conversation; line: number } | null = null;
  let quipLeft = 0;

  const setText = (element: HTMLElement, text: string) => {
    if (element.textContent !== text) element.textContent = text;
  };
  const showLine = () => {
    if (!talking) return;
    const { conversation, line } = talking;
    const isLast = line === conversation.lines.length - 1;
    setText(find("talk-speaker"), conversation.speaker);
    setText(find("talk-line"), conversation.lines[line]);
    setText(nextButton, isLast ? "Right then" : "Next");
    reviewLink.hidden = !isLast || !conversation.reviewSlug;
    if (conversation.reviewSlug) reviewLink.href = `/${conversation.reviewSlug}/`;
  };
  const talk = (conversation: Conversation) => {
    talking = { conversation, line: 0 };
    controls.release();
    talkBox.hidden = false;
    showLine();
    nextButton.focus({ preventScroll: true });
  };
  const nextLine = () => {
    if (!talking) return;
    talking.line += 1;
    if (talking.line < talking.conversation.lines.length) {
      showLine();
      return;
    }
    talking = null;
    talkBox.hidden = true;
    nextButton.blur();
    controls.release();
    saveNow();
  };
  nextButton.addEventListener("click", nextLine);

  const updateHud = () => {
    setText(find("energy-text"), `${game.energy} of ${MAX_ENERGY}`);
    energyBar.style.setProperty("--full", `${(game.energy / MAX_ENERGY) * 100}%`);
    setText(find("money"), `£${game.money}`);
    setText(find("peas"), String(game.peasSquashed));
    useButton.disabled = !game.nearby;
    setText(find("prompt"), game.nearby && !talking ? game.nearby.label : "");
  };

  const handle = (event: GameEvent) => {
    switch (event.type) {
      case "talk":
        if (CONVERSATIONS[event.id]) talk(CONVERSATIONS[event.id]);
        break;
      case "peaSquashed":
        renderer.splat(event.at);
        setText(quip, PEA_SQUASHED[Math.floor(Math.random() * PEA_SQUASHED.length)]);
        quipLeft = 1.5;
        break;
      case "nightBus":
        renderer.jumpToPlayer();
        talk(nightBus(event.fare));
        break;
      default:
        break;
    }
  };

  let last = performance.now();
  let owed = 0;
  let frames = 0;
  let countedFrom = last;
  const showFps = new URLSearchParams(window.location.search).has("fps");
  fps.hidden = !showFps;

  const frame = (now: number) => {
    // After a pause, carry on from where we were and don't try to catch up.
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    owed += dt;
    while (owed >= STEP_SECONDS) {
      owed -= STEP_SECONDS;
      if (!talking) step(game, controls.read(), STEP_SECONDS, WORLD).forEach(handle);
    }
    quipLeft = Math.max(0, quipLeft - dt);
    if (quipLeft === 0) setText(quip, "");
    updateHud();
    renderer.draw(game, dt);
    frames += 1;
    if (showFps && now - countedFrom >= 1000) {
      setText(fps, `${Math.round((frames * 1000) / (now - countedFrom))} fps`);
      frames = 0;
      countedFrom = now;
    }
    requestAnimationFrame(frame);
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveNow();
  });
  window.addEventListener("pagehide", saveNow);

  find("loading").hidden = true;
  if (!save) talk(INTRO);
  requestAnimationFrame(frame);
};

try {
  start();
} catch (error) {
  console.error(error);
  find("loading").textContent =
    "Lord Gravy can’t get out of bed: this browser couldn’t start the 3D graphics. Try another browser or device.";
}
