import {
  GRANULE_TINS,
  INTERACTABLES,
  NIGHT_BUS_STOPS,
  PEA_HOMES,
  PUDDLE_HOMES,
  SOLIDS,
  START,
} from "./camden";
import { createCameraControls } from "./camera-controls";
import { createControls } from "./controls";
import {
  ALREADY_ORDERED,
  HECKLES,
  INTRO,
  jobDone,
  jobOffer,
  nightBus,
  PUB_WORDS,
  QUIPS,
  ROAST_ON_ITS_WAY,
  roastEaten,
  roastOffer,
  roastVerdict,
  SIGNS,
  sameAgain,
} from "./dialogue";
import {
  hitTarget,
  levelFor,
  SHIFT_WAGE,
  type Shift,
  type ShiftEvent,
  startShift,
  stepShift,
  wageFor,
} from "./glasses";
import { guessBonus, PUBS, type Pub } from "./pubs";
import { createRenderer } from "./renderer";
import {
  createGame,
  type GameEvent,
  MAX_ENERGY,
  parseSave,
  pay,
  step,
  toSave,
  type World,
} from "./sim";
import { createTalk } from "./talk";
import { startVisit, stepVisit, type Visit, type VisitEvent } from "./visit";

const SAVE_KEY = "lord-gravy-save-v1";
const ZOOM_KEY = "lord-gravy-zoom";
const STEP_SECONDS = 1 / 60;
const QUIP_SECONDS = 1.6;
const HECKLE_SECONDS = 6;
const WORLD: World = {
  start: START,
  solids: SOLIDS,
  peaHomes: PEA_HOMES,
  puddleHomes: PUDDLE_HOMES,
  tins: GRANULE_TINS,
  busStops: NIGHT_BUS_STOPS,
  interactables: INTERACTABLES,
};

const find = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}`);
  return element as T;
};
const setText = (element: HTMLElement, text: string) => {
  if (element.textContent !== text) element.textContent = text;
};

// Private browsing can refuse storage. The game still works, it just forgets.
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

const start = () => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = createRenderer(find<HTMLCanvasElement>("view"), calm);
  const useButton = find<HTMLButtonElement>("use");
  const ladleButton = find<HTMLButtonElement>("ladle");
  const controls = createControls({
    stick: find("stick"),
    knob: find("knob"),
    use: useButton,
    ladle: ladleButton,
  });
  const quip = find("quip");
  const energyBar = find("energy");
  const jobStatus = find("job");
  const fps = find("fps");

  createCameraControls(
    { view: find("view"), zoomIn: find("zoom-in"), zoomOut: find("zoom-out") },
    Number(read(ZOOM_KEY) ?? 1),
    {
      onPan: renderer.panBy,
      onZoom: (zoom) => {
        renderer.setZoom(zoom);
        write(ZOOM_KEY, String(zoom));
      },
    }
  );
  const save = parseSave(read(SAVE_KEY));
  const game = createGame(WORLD, save);
  /** The pub he is in, or null when he is out on the street. */
  let visit: Visit | null = null;
  let shift: Shift | null = null;
  let quipLeft = 0;
  let heckleIn = 0;

  const pubNow = (): Pub | undefined => PUBS.find(({ id }) => id === visit?.pubId);
  // The save doesn't remember being indoors, so a roast he has paid for but not eaten is refunded.
  const saveNow = () => {
    const refund = visit?.hasOrdered ? (pubNow()?.roast?.price ?? 0) : 0;
    write(SAVE_KEY, JSON.stringify({ ...toSave(game), money: game.money + refund }));
  };
  const talk = createTalk(
    {
      box: find("talk"),
      speaker: find("talk-speaker"),
      line: find("talk-line"),
      review: find<HTMLAnchorElement>("talk-review"),
      action: find<HTMLButtonElement>("talk-action"),
      next: find<HTMLButtonElement>("talk-next"),
      guess: find("talk-guess"),
      guessInput: find<HTMLInputElement>("guess-input"),
      guessValue: find("guess-value"),
    },
    () => {
      controls.release();
      saveNow();
    }
  );
  const flash = (lines: string[]) => {
    setText(quip, lines[Math.floor(Math.random() * lines.length)]);
    quipLeft = QUIP_SECONDS;
  };
  const sayQuip = (kind: keyof typeof QUIPS) => flash(QUIPS[kind]);
  const heckle = () => {
    heckleIn -= STEP_SECONDS;
    if (heckleIn > 0 || quipLeft > 0) return;
    heckleIn = HECKLE_SECONDS;
    flash(HECKLES.slice(0, game.shiftsWorked + 2));
  };

  const eat = ({ id, slug, roast }: Pub, table: Visit) => {
    if (!roast) return;
    table.hasOrdered = false;
    game.energy = MAX_ENERGY;
    // He already knows the score on a second visit, so there is no bonus to win.
    if (game.eatenAt.includes(id)) {
      talk.open(sameAgain(id));
      return;
    }
    talk.open({
      ...roastEaten(id),
      onGuess: (guess) => {
        const bonus = guessBonus(guess, roast.score);
        game.eatenAt.push(id);
        game.money += bonus;
        talk.open(roastVerdict(id, guess, roast.score, bonus, slug));
      },
    });
  };

  const goToBar = ({ id, slug, roast }: Pub, room: Visit) => {
    if (!roast) {
      talk.open({
        ...jobOffer(game.shiftsWorked, levelFor(game.shiftsWorked).target, SHIFT_WAGE),
        action: {
          label: "Start a shift",
          run: () => {
            shift = startShift(game.shiftsWorked);
            heckleIn = HECKLE_SECONDS;
          },
        },
      });
      return;
    }
    if (room.hasOrdered) {
      talk.open(ALREADY_ORDERED);
      return;
    }
    talk.open({
      ...roastOffer(id, roast.price, game.money),
      // The review gives the score away, so it is only linked once he has eaten there.
      reviewSlug: game.eatenAt.includes(id) ? slug : undefined,
      action:
        game.money >= roast.price
          ? {
              label: `Buy it (£${roast.price})`,
              run: () => {
                if (!pay(game, roast.price)) return;
                room.hasOrdered = true;
                talk.open(ROAST_ON_ITS_WAY);
              },
            }
          : undefined,
    });
  };

  const interactOutside = (id: string) => {
    if (SIGNS[id]) {
      talk.open(SIGNS[id]);
      return;
    }
    if (!PUBS.some((pub) => pub.id === id)) return;
    visit = startVisit(id);
    controls.release();
    renderer.jumpToPlayer();
  };

  const leavePub = (id: string) => {
    visit = null;
    const door = INTERACTABLES.find((thing) => thing.id === id);
    if (door) Object.assign(game.player, { x: door.x, z: door.z + 0.6, facing: 0 });
    controls.release();
    renderer.jumpToPlayer();
    saveNow();
  };

  const handleVisit = (event: VisitEvent, room: Visit) => {
    if (event.type === "leave") {
      leavePub(room.pubId);
      return;
    }
    if (event.type === "forgotDinner") {
      sayQuip("forgotDinner");
      return;
    }
    const pub = pubNow();
    if (!pub) return;
    const { people, wall } = PUB_WORDS[pub.id];
    if (event.id === "bar") goToBar(pub, room);
    else if (event.id === "dinner") eat(pub, room);
    else if (event.id === "wall") talk.open(wall);
    else talk.open(people[Number(event.id.replace("person-", ""))]);
  };

  const handle = (event: GameEvent) => {
    switch (event.type) {
      case "talk":
        interactOutside(event.id);
        break;
      case "nightBus":
        renderer.jumpToPlayer();
        talk.open(nightBus(event.fare, event.by));
        break;
      case "peaSquashed":
        renderer.splat(event.at, "#5da02f");
        sayQuip("peaSquashed");
        break;
      case "gravyBeaten":
        renderer.splat(event.at, "#5b2c12");
        sayQuip("gravyBeaten");
        break;
      case "tin":
      case "tooWatery":
      case "thickened":
        sayQuip(event.type);
        break;
      default:
        break;
    }
  };

  const handleShift = (event: ShiftEvent, current: Shift) => {
    if (event === "delivered" || event === "smashed") sayQuip(event);
    if (event !== "finished") return;
    const earned = wageFor(current);
    shift = null;
    game.money += earned;
    // Falling short means trying the same level again.
    if (hitTarget(current)) game.shiftsWorked += 1;
    renderer.jumpToPlayer();
    talk.open(jobDone(earned, current.level.target, hitTarget(current)));
  };

  const updateHud = () => {
    setText(find("energy-text"), `${game.energy} of ${MAX_ENERGY}`);
    energyBar.style.setProperty("--full", `${(game.energy / MAX_ENERGY) * 100}%`);
    setText(find("money"), `£${game.money}`);
    setText(find("peas"), String(game.peasSquashed));
    setText(find("granules"), String(game.granules));
    jobStatus.hidden = !shift;
    if (shift) setText(jobStatus, `${Math.ceil(shift.left)}s · ${shift.delivered}/${shift.level.target} glasses · Carrying ${shift.carried}`);
    const nearby = visit ? visit.nearby : game.nearby;
    useButton.hidden = shift !== null;
    ladleButton.hidden = visit !== null;
    useButton.disabled = !nearby;
    setText(useButton, nearby?.verb ?? "Talk");
    setText(find("prompt"), nearby && !talk.isOpen() && !shift ? nearby.label : "");
  };

  let last = performance.now();
  let owed = 0;
  let frames = 0;
  let countedFrom = last;
  const showFps = new URLSearchParams(window.location.search).has("fps");
  fps.hidden = !showFps;

  const tick = () => {
    if (talk.isOpen()) return;
    const input = controls.read();
    if (shift) {
      const current = shift;
      heckle();
      for (const event of stepShift(current, input, STEP_SECONDS)) handleShift(event, current);
    } else if (visit) {
      const room = visit;
      for (const event of stepVisit(room, input, STEP_SECONDS)) handleVisit(event, room);
    } else {
      step(game, input, STEP_SECONDS, WORLD).forEach(handle);
    }
  };

  const frame = (now: number) => {
    // After a pause, carry on from where we were and don't try to catch up.
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    for (owed += dt; owed >= STEP_SECONDS; owed -= STEP_SECONDS) tick();
    quipLeft = Math.max(0, quipLeft - dt);
    if (quipLeft === 0) setText(quip, "");
    updateHud();
    if (shift && visit) renderer.drawShift(shift, visit.pubId, dt);
    else if (visit) renderer.drawVisit(visit, dt);
    else renderer.draw(game, dt);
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
  if (!save) talk.open(INTRO);
  requestAnimationFrame(frame);
};

try {
  start();
} catch (error) {
  console.error(error);
  find("loading").textContent =
    "Lord Gravy can’t get out of bed: this browser couldn’t start the 3D graphics. Try another browser or device.";
}
