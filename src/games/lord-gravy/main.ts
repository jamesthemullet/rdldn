import { type Announcing, canAnnounce, earnedFrom, GOOD_ANNOUNCING, payPerCommuter, placesFor } from "./announcer";
import { createAnnouncerBoard } from "./announcer-board";
import { BEANIE_PRICE, BEANIE_SELLER, buyBeanie, swapBeanie } from "./beanie";
import { napOnBench } from "./bench";
import { book, cancelTable, chargeNoShow, hasNowhereElse, hasSoonerTable, missedTables, needsBooking, noShowFee, ONLINE_ONLY, sundaysToWait, tablesToday } from "./booking";
import { createBookingSite } from "./booking-site";
import { hasLimeBikes, isHighStreetClosed, isResolutionSeason, isSnapElection, showDate, sundayAfter, sundaysToSleepOff, sundaysUntil } from "./calendar";
import {
  BIKE_PLACES,
  CLOSURE_PLACES,
  GRANULE_TINS,
  HIGH_STREET,
  INTERACTABLES,
  NIGHT_BUS_STOPS,
  PEA_HOMES,
  PICNICS,
  PUDDLE_HOMES,
  SOLIDS,
  START,
} from "./camden";
import { createCameraControls } from "./camera-controls";
import { createControls } from "./controls";
import { createAcross, createCrowd, createStanders, stepAcross, stepCrowd, thinOut } from "./crowd";
import { createPace, watchPace } from "./crowd-size";
import { answer, canDebate, comebackOrder, DEBATE_PAY, type Debate, HIS_CRATE, LISTENERS, OFF_THE_CRATE, ROUNDS, shuffle, startDebate } from "./debate";
import {
  ACCEPT_MISSION,
  ACT_WORDS,
  ALARM,
  ALARM_SET,
  ALL_EGGS,
  ALREADY_ORDERED,
  ANITA_BOA,
  ANITA_MEETS,
  ANITA_NO_BOATS,
  ANITA_ON_BOA,
  ANITA_STRUT,
  ANITA_VERDICTS,
  ANNOUNCEMENTS,
  ANNOUNCER_REST,
  ARGUMENTS,
  ASK_FOR_JOB,
  alreadyEaten,
  anitaImpressed,
  announcerDone,
  announcerOffer,
  BEANIE_BOUGHT,
  BENCH_OFFER,
  BIKE_UNLOCKED,
  BLACKBOARD_FACTS,
  BLACKLOCK_FULL,
  BOOK_HAS_HIM,
  BOOK_SIGNED,
  beanieAgain,
  beanieOffer,
  bikeOffer,
  CANTEEN_MENU,
  CHIP_NICKED,
  CHIPS_GUARDED,
  CORNCOBYN_AGAIN,
  CORNCOBYN_ELECTION,
  type Conversation,
  caneLady,
  canteenTooSoon,
  clueFrom,
  comeBackIn,
  DAVE_OFFER,
  DAVE_ON_ELON,
  DAVE_REMINDER_ELON,
  DEBATE_LOST,
  DEBATE_REST,
  DECKS_ON,
  DEMAND_ALL,
  DEVONSHIRE_FULL,
  DEVONSHIRE_MISSED,
  dancerWords,
  daveAfter,
  daveWaiting,
  debateReaction,
  debateShout,
  debateStatus,
  debateWon,
  detectiveWords,
  devonshireBooked,
  EDGE_ADVICE,
  ESCALATOR_REST,
  EVENT_MUTTERINGS,
  EXTRA_GRAVY_DRUNK,
  eggFound,
  elonBeaten,
  encoreOffer,
  encoreWon,
  escalatorDone,
  escalatorOffer,
  escalatorSacked,
  escalatorStatus,
  FLICK_GRAVY,
  FULLY_BOOKED,
  GET_ON_CRATE,
  GRAVY_ALL_GONE,
  GRAVY_FAMOUS,
  GRAVY_RUN_NAG,
  GYM_AGAIN,
  GYM_DESK,
  GYM_DONE,
  GYM_LEAFLETS,
  GYM_POSTERS,
  GYM_QUESTIONS,
  gravyDelivered,
  gravyRunOffer,
  gravyRunStatus,
  gravyRunWay,
  HALF_OFFER,
  HAS_AN_EDGE,
  HAUNTED,
  HAUNTINGS,
  HECKLES,
  HENS_AFTER,
  HENS_LOST,
  HOLD_OUT,
  HOLE_ANSWERED,
  HOLE_OFFER,
  HOLE_QUESTIONS,
  HOLE_REST,
  HOLE_RUMBLED,
  HOW_WAS_IT,
  HUNT_PLACES,
  hensOffer,
  holeFinished,
  huntBegins,
  huntNotes,
  huntObjective,
  huntReminder,
  IN_SHOT,
  INES_STORY,
  INFLUENCER_CHOICES,
  INFLUENCER_WORDS,
  INTRO,
  jobDone,
  jobOffer,
  KNOCK_OFF_WRAP,
  LAMP_BOUGHT,
  LOUD_GOAL,
  LOUD_LOST,
  LOUD_PLAN,
  LOUD_READY,
  lampOffer,
  leftTheHole,
  loudStatus,
  loudWaiting,
  loudWay,
  loudWon,
  MARROW_EATEN,
  MISHAPS,
  MOTHERS_DAY_TABLE,
  missionBrief,
  missionCall,
  missionReminder,
  missionWay,
  money,
  mothersDayFull,
  NO_ARMS_LEFT,
  NO_EDGE_ASKS,
  NOT_THE_ROAST,
  nightBus,
  noShow,
  notHeardOfHim,
  objective,
  PEN_COLOURS,
  PHONE_BOX_WORDS,
  PHONE_RINGING,
  PHOTO_TAKEN,
  POTATO_FOUND,
  PUB_WORDS,
  picnicWaiting,
  punkOffer,
  QUIPS,
  REPORT_QUESTIONS,
  REPORT_START,
  RESIDENT_ASKS,
  RESIDENT_CHOICES,
  RESIDENT_CLEARED,
  RESIDENT_OUT_AGAIN,
  RESIDENT_POSED,
  RIDE_SIGHTS,
  RIDE_STATUS,
  ROAD_SET,
  ROAD_UNLAID,
  ROAD_WET,
  ROAST_ON_ITS_WAY,
  ROAST_VOTE,
  reportDone,
  reputationTitle,
  reputationUp,
  roastEaten,
  roastOffer,
  roastVerdict,
  roastVoted,
  rooferTalk,
  SAY_FINE,
  SECOND_POTATO_FOUND,
  SHOP_AGAIN,
  SHOP_LIST,
  SHOP_TOO_SOON,
  SIGNS,
  SNACK_WORDS,
  SOFA_OFFER,
  STAIN_MUTTERINGS,
  STANDARDS_CHOICES,
  STANDARDS_WORDS,
  STILL_HAS_AN_EDGE,
  SUNDAY_ROLLOVER,
  saidFine,
  sameAgain,
  schoolShut,
  shopDone,
  shopSkint,
  snackOffer,
  sofaSat,
  speakersCorner,
  squatDeal,
  stationShut,
  strutStatus,
  strutWay,
  sundaysLater,
  TABLE_READY,
  TELL_TRUTH,
  THROWN_OUT,
  TOLD_TRUTH,
  TUB_BOUGHT,
  TUB_RESISTED,
  tableIn,
  tableReminder,
  takeOffer,
  tattooDone,
  tattooOffer,
  tookHalf,
  tookQuarter,
  tubeJourney,
  WATCHING,
  WHOLE_STREET,
  WRONG_PUB,
  willMissTable,
  wokenUp,
} from "./dialogue";
import { createDiary } from "./diary";
import { type EggEvent, REAL_EGGS, stepEggs } from "./eggs";
import { canWorkEscalator, type Duty, type DutyEvent, GOOD_DUTY, MOST_TUTS, PAY_PER_TOURIST, startDuty, stepDuty } from "./escalator";
import { EVENT_PLACES, type EventId, eventOn } from "./events";
import { type Exit, INES, inesPlace, isDancer, meetInes, stepExit, talkTo } from "./flamenco";
import { createFullScreen } from "./full-screen";
import { GOOD_SHIFT, nextRowdiness, PAY_PER_GLASS, type Shift, type ShiftEvent, startShift, stepShift } from "./glasses";
import { FULL_PAY, getMugged, HOT_SECONDS, HOT_TIP, payFor, type Run, type RunEvent, startRun, stepRun } from "./gravy-run";
import { createWalk, sitOnSofa, stepWalk, type WalkEvent } from "./hampstead";
import { HAMPSTEAD_BEND, HAMPSTEAD_TOWN } from "./hampstead-people";
import { HILL_BUS_STOPS, HILL_DOORS, HILL_INTERACTABLES, HILL_PEA_HOMES, HILL_SOLIDS } from "./harrow";
import { HARROW_HIGH_STREET } from "./harrow-people";
import { POSER_SOLIDS, POSERS, RESIDENT, walkIntoShot } from "./influencer-street";
import { INFLUENCER_SOLIDS, INFLUENCERS, type InfluencerId, isInfluencer, photobomb } from "./influencers";
import { createJoggers, type JoggerEvent, joggersOut, stepJoggers } from "./joggers";
import { NORTH_BUS_STOPS, NORTH_DOORS, NORTH_INTERACTABLES, NORTH_PEA_HOMES, NORTH_SOLIDS } from "./kentish-town";
import { KENTISH_ROAD } from "./kentish-town-people";
import { EAST_BUS_STOPS, EAST_DOORS, EAST_INTERACTABLES, EAST_PEA_HOMES, EAST_SOLIDS, MICROPHONE } from "./kings-cross";
import { ESSEX_ROAD, EUSTON_ROAD, FIRST_JOGGER, UPPER_STREET, YORK_WAY } from "./kings-cross-people";
import { EAST_ROADS, SOHO_ROADS, WEST_ROADS } from "./london";
import { ACTS, ENCORE_PAY, LOUD_PAY, type Loud, type LoudEvent, startLoud, stepLoud } from "./loud-night";
import { createMeh } from "./meh";
import { createMission, EXPENSES, finishMission, GYM, isUndercover, type Mission, MOST_RIGHT, RECEIPTS, ringingBox, roomFor, SCHOOL, SHOP, TUB_PRICE } from "./mission";
import { WEST_BUS_STOPS, WEST_DOORS, WEST_INTERACTABLES, WEST_PEA_HOMES, WEST_SOLIDS } from "./notting-hill";
import { OXFORD_STREET, PORTOBELLO } from "./notting-hill-people";
import { createOverheard, parseSaid, stepOverheard } from "./overheard";
import { PARK_TOWN } from "./park-people";
import { createPassport } from "./passport";
import { type CyclistEvent, createPavementCyclists, stepPavementCyclists } from "./pavement-cyclists";
import { isPhoneBox, PHONE_BOX_DOORS, PHONE_BOX_SOLIDS } from "./phone-boxes";
import { createPhoneMenu } from "./phone-menu";
import { type Crumb, createPigeons, stepPigeons } from "./pigeons";
import { findHidden, hear, isWitness, SUSPECTS, says, startHunt } from "./potato-puzzle";
import { canRevisit, guessBonus, hasMovedOn, isBoardedUp, newFront, PUBS, type Pub } from "./pubs";
import {
  createQuest,
  ELON_HITS_NEEDED,
  findPotato,
  hasHadRoast,
  isBookedUp,
  isOnBeat,
  mothersDayTable,
  parseQuestSave,
  type QuestEvent,
  SALES_NEEDED,
  salesMade,
  startDealing,
  startElon,
  stepQuest,
  toQuestSave,
} from "./quest";
import { RALLY_PLACES, type Rally, stepRally } from "./rally";
import { PARK_BUS_STOPS, PARK_DOORS, PARK_INTERACTABLES, PARK_PEA_HOMES, PARK_SOLIDS } from "./regents-park";
import { createRenderer } from "./renderer";
import { isLetIn, reputationOf } from "./reputation";
import { isRide, type Ride, startRide, stepRide } from "./ride";
import { canWatch, startWatching, type Watching, watchOn } from "./roadworks";
import { type Season, seasonOf } from "./seasons";
import {
  BIKE_PRICE,
  canSellBoa,
  createGame,
  FIERY_SECONDS,
  hireBike,
  MAX_ENERGY,
  MAX_GRANULES,
  parseSave,
  pay,
  sellBoa,
  sellGranules,
  step,
  toSave,
  type World,
} from "./sim";
import { buySnack, isTooFullFor, SNACKS, type Snack } from "./snacks";
import { SOHO_BUS_STOPS, SOHO_CHARACTERS, SOHO_DOORS, SOHO_INTERACTABLES, SOHO_PEA_HOMES, SOHO_SOLIDS } from "./soho";
import { FIRST_MARCHER, OLD_COMPTON, SOHO_TOWN } from "./soho-people";
import { createSound } from "./sound";
import { STRUT_PAY, type Strut, type StrutEvent, startStrut, stepStrut } from "./strut";
import { createTalk } from "./talk";
import { createBoots, createRoller, isStained, percentOff, roadState, rollerBlock, stepBoots, stepRoller, TAR_PUB } from "./tar";
import { getTattoo, TATTOOS } from "./tattoos";
import { bounce } from "./towpath";
import { createTowpathCyclists, cyclistsOut, stepTowpathCyclists, type TowpathCyclistEvent } from "./towpath-cyclists";
import { canCrossHighStreet, createAllTraffic, isClearAt, isSafeToWalk, isStreetClear, placeOf, setClosed, stepTraffic, type TrafficEvent } from "./traffic";
import { isStation, isStationOpen, STATIONS, travel } from "./trains";
import { createTubeBoard } from "./tube-board";
import { SQUAT, startVisit, stepVisit, type Visit, type VisitEvent } from "./visit";
import { createWalkThings, stepWalkThings, type WalkThingEvent } from "./walk-things";
import { createYorkies, ROOFER, sellTiles, stepYorkies, tilesWanted, type YorkieEvent } from "./yorkies";
import { createZoo, stepZoo, type ZooEvent } from "./zoo";

const SAVE_KEY = "lord-gravy-save-v1";
const QUEST_KEY = "lord-gravy-quest-v1";
const MEH_KEY = "lord-gravy-meh-v1";
const HEARD_KEY = "lord-gravy-heard-v1";
const ZOOM_KEY = "lord-gravy-zoom";
const SOUND_KEY = "lord-gravy-sound";
const FULL_SCREEN_KEY = "lord-gravy-full-screen";
/** How far away he can hear people and traffic. */
const HEARING = 14;
const STEP_SECONDS = 1 / 60;
const QUIP_SECONDS = 1.6;
/** Longer, because there's nothing else to do on a train. */
const SIGHT_SECONDS = 3.2;
/** As long as it takes to scroll past, which is set in lord-gravy.astro. */
const ANNOUNCEMENT_SECONDS = 8;
const HECKLE_SECONDS = 6;
const PHOTO_PRICE = 1;
const EXTRA_GRAVY_PRICE = 2.5;
const PARTY_SECONDS = 12;
/** For each helping. Less than Dave's customers pay, because nobody can catch him in there. */
const SQUAT_PRICE = 2;
/** How far south he has to be before anybody in Soho moves. They're still well out of sight. */
const SOHO_WAKES = 150;
/** The same, for how far west. Each of these is well out of sight of where it matters. */
const SOHO_SLEEPS = -20;
const OXFORD_STREET_WAKES = 100;
const BAYSWATER_WAKES = 20;
const PORTOBELLO_WAKES = -100;
/** Or near enough to see somebody on it. */
const isOnHampsteadRoad = ({ x, z }: { x: number; z: number }) => x > -30 && x < 110 && z > 15 && z < 230;
/** The same, for Regent's Park and Baker Street. */
const isByThePark = ({ x, z }: { x: number; z: number }) => x < 10 && z > -10 && z < 205;
/** The same, for Kentish Town. */
const isByKentishTown = ({ x, z }: { x: number; z: number }) => x > 10 && z < 10;
/** And for Harrow, which is a long way from all of it. */
const isInHarrow = ({ x }: { x: number }) => x < -300;
/** And for how far east, as long as he's north of Soho. */
const TOWPATH_WAKES = 15;
const KINGS_CROSS_WAKES = 90;
const KINGS_CROSS_SLEEPS = 320;
const ISLINGTON_WAKES = 180;
/** How close the Soho Silence Society has to be to hear a ladle. */
const SHUSH_DISTANCE = 6;
const BOA_PRICE = 12;
const LAMP_PRICE = 9;
const WORLD: World = {
  start: START,
  solids: [...SOLIDS, ...SOHO_SOLIDS, ...WEST_SOLIDS, ...EAST_SOLIDS, ...PARK_SOLIDS, ...NORTH_SOLIDS, ...HILL_SOLIDS, ...INFLUENCER_SOLIDS, ...POSER_SOLIDS, ...PHONE_BOX_SOLIDS],
  peaHomes: [...PEA_HOMES, ...SOHO_PEA_HOMES, ...WEST_PEA_HOMES, ...EAST_PEA_HOMES, ...PARK_PEA_HOMES, ...NORTH_PEA_HOMES, ...HILL_PEA_HOMES],
  puddleHomes: PUDDLE_HOMES,
  tins: GRANULE_TINS,
  busStops: [...NIGHT_BUS_STOPS, ...SOHO_BUS_STOPS, ...WEST_BUS_STOPS, ...EAST_BUS_STOPS, ...PARK_BUS_STOPS, ...NORTH_BUS_STOPS, ...HILL_BUS_STOPS],
  interactables: [...INTERACTABLES, ...SOHO_INTERACTABLES, ...SOHO_DOORS, ...SOHO_CHARACTERS, ...WEST_INTERACTABLES, ...WEST_DOORS, ...EAST_INTERACTABLES, ...EAST_DOORS, ...PARK_INTERACTABLES, ...PARK_DOORS, ...NORTH_INTERACTABLES, ...NORTH_DOORS, ...HILL_INTERACTABLES, ...HILL_DOORS, ...INFLUENCERS, ...PHONE_BOX_DOORS],
};

/** And everything else in Camden. */
const RING_SECONDS = 4;
const DOORS = [...INTERACTABLES, ...SOHO_DOORS, ...WEST_DOORS, ...EAST_DOORS, ...PARK_DOORS, ...NORTH_DOORS, ...HILL_DOORS];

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
  createFullScreen(
    { button: find<HTMLButtonElement>("full-screen"), hint: find("home-screen-hint") },
    { read: () => read(FULL_SCREEN_KEY), write: (value) => write(FULL_SCREEN_KEY, value) }
  );
  const phoneMenu = createPhoneMenu({ hud: find("hud"), button: find<HTMLButtonElement>("menu-open"), zoom: find("zoom") }, controls.release);
  const quip = find("quip");
  const bubble = find("overheard");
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
  // For testing: add ?pub=islington-town-house to the address to start outside it, hungry and rich. Nothing is saved.
  const testDoor = DOORS.find(({ id }) => id === new URLSearchParams(window.location.search).get("pub"));
  const testSave = testDoor && JSON.stringify({ x: testDoor.x, z: testDoor.z + 2, money: 100, energy: MAX_ENERGY, peasSquashed: 0, mission: testDoor.id === SCHOOL ? createMission() : null });
  const save = parseSave(testSave ?? read(SAVE_KEY));
  /** Camden, plus whatever today's date has put in it. */
  let world = WORLD;
  const game = createGame(world, save);
  const quest = createQuest(parseQuestSave(testDoor ? null : read(QUEST_KEY)));
  const crowd = createCrowd();
  const standers = createStanders();
  const sohoCrowd = createCrowd(Math.random, SOHO_TOWN);
  const oldCompton = createAcross(Math.random, OLD_COMPTON);
  const sohoStanders = createStanders(SOHO_TOWN);
  const oxfordStreet = createAcross(Math.random, OXFORD_STREET);
  const portobello = createCrowd(Math.random, PORTOBELLO);
  const westStanders = createStanders(PORTOBELLO);
  const yorkWay = createCrowd(Math.random, YORK_WAY);
  const eustonRoad = createAcross(Math.random, EUSTON_ROAD);
  const upperStreet = createCrowd(Math.random, UPPER_STREET);
  const essexRoad = createAcross(Math.random, ESSEX_ROAD);
  const eastStanders = [...createStanders(YORK_WAY), ...createStanders(UPPER_STREET)];
  const eastTraffic = createAllTraffic(WORLD, Math.random, EAST_ROADS);
  const rally: Rally = { quietFor: 0 };
  const boots = createBoots();
  const roller = createRoller();
  let isJanuary = false;
  let joggers = createJoggers(joggersOut(isJanuary));
  const hampsteadRoad = createCrowd(Math.random, HAMPSTEAD_TOWN);
  const hampsteadBend = createAcross(Math.random, HAMPSTEAD_BEND);
  const parkCrowd = createCrowd(Math.random, PARK_TOWN);
  const kentishRoad = createCrowd(Math.random, KENTISH_ROAD);
  const kentishStanders = createStanders(KENTISH_ROAD);
  const harrowStreet = createCrowd(Math.random, HARROW_HIGH_STREET);
  const harrowStanders = createStanders(HARROW_HIGH_STREET);
  let hasEdge = false;
  const bombed = new Set<InfluencerId>();
  /** Which photos he has walked through on the pastel street. */
  const ruined = new Set<number>();
  let hasClearedStreet = false;
  const zoo = createZoo();
  let phoneBoxesTried = 0;
  /** Seconds until the ringing phone box can be heard again. */
  let ringIn = 1;
  let hasHeardRinging = false;
  let hasBoughtTub = false;
  const everyone = () => [...harrowStreet, ...harrowStanders, ...kentishRoad, ...kentishStanders, ...parkCrowd, ...hampsteadRoad, ...hampsteadBend, ...yorkWay, ...eustonRoad, ...upperStreet, ...essexRoad, ...eastStanders, ...crowd, ...standers, ...sohoCrowd, ...oldCompton, ...sohoStanders, ...oxfordStreet, ...portobello, ...westStanders];
  const sohoTraffic = createAllTraffic(WORLD, Math.random, SOHO_ROADS);
  const [, backStreet] = sohoTraffic;
  /** Oxford Street is one of Soho's. */
  const westTraffic = createAllTraffic(WORLD, Math.random, WEST_ROADS.slice(1));
  const traffic = createAllTraffic(WORLD);
  const cyclists = createPavementCyclists();
  let towpathCyclists = createTowpathCyclists(cyclistsOut(isJanuary));
  const walk = createWalk();
  const walkThings = createWalkThings();
  const life = { yorkies: createYorkies(), crumbs: [] as Crumb[], birds: createPigeons() };
  /** Seconds until the pigeons are worth another joke. */
  let pigeonJokeIn = 8;
  const overheard = createOverheard(parseSaid(read(HEARD_KEY)));
  const pace = createPace();
  /** The pub he is in, or null when he is out on the street. */
  let visit: Visit | null = null;
  /** The Sunday he last nicked a chip, so that he can't live off them. */
  let chipNickedOn = -1;
  let marrowEatenOn = -1;
  let hasSignedBook = false;
  let shift: Shift | null = null;
  /** The escalator job, while he's on it. Not saved, so he has to finish it to get paid. */
  let duty: Duty | null = null;
  let ride: (Ride & { arrive: () => void }) | null = null;
  /** The shouting match he is in the middle of. Not saved either. */
  let debate: Debate | null = null;
  let lastArguments: number[] = [];
  /** Inés, while he's talking to her, and then while she's walking off. */
  let inesStays: Exit | null = null;
  let inesExit: Exit | null = null;
  /** The gravy he is carrying. Not saved: it would only have gone cold. */
  let run: Run | null = null;
  /** The walking lesson he is in the middle of. */
  let strut: Strut | null = null;
  let anitaSays = 0;
  /** The Loud Night, while it's on. */
  let loud: Loud | null = null;
  let runsDone = 0;
  /** Sundays his latest roast will take to sleep off. They go by as he leaves the pub. */
  let sundaysAhead = 0;
  /** It's Thursday, and he has a table to book. */
  let isRinging = false;
  let quipLeft = 0;
  let announcementLeft = 0;
  let heckleIn = 0;

  const pubNow = (): Pub | undefined => PUBS.find(({ id }) => id === visit?.pubId);
  // The save doesn't remember being indoors, so a roast he has paid for but not eaten is refunded.
  const saveNow = () => {
    if (testDoor) return;
    const refund = visit?.hasOrdered ? (pubNow()?.roast?.price ?? 0) : 0;
    write(SAVE_KEY, JSON.stringify({ ...toSave(game), money: game.money + refund }));
    write(QUEST_KEY, JSON.stringify(toQuestSave(quest)));
    write(HEARD_KEY, JSON.stringify(overheard.said));
  };
  const meh = createMeh(
    {
      mark: find<HTMLButtonElement>("talk-meh"),
      open: find<HTMLButtonElement>("meh-open"),
      dialog: find<HTMLDialogElement>("meh-list"),
      list: find<HTMLTextAreaElement>("meh-lines"),
      clear: find<HTMLButtonElement>("meh-clear"),
    },
    { read: () => read(MEH_KEY), write: (value) => write(MEH_KEY, value) }
  );
  const talk = createTalk(
    {
      box: find("talk"),
      speaker: find("talk-speaker"),
      line: find("talk-line"),
      review: find<HTMLAnchorElement>("talk-review"),
      action: find<HTMLButtonElement>("talk-action"),
      next: find<HTMLButtonElement>("talk-next"),
      choices: find("talk-choices"),
      guess: find("talk-guess"),
      guessInput: find<HTMLInputElement>("guess-input"),
      guessValue: find("guess-value"),
    },
    () => {
      controls.release();
      saveNow();
    },
    meh.showLine
  );
  const bookingSite = createBookingSite({
    dialog: find<HTMLDialogElement>("booking"),
    clock: find("booking-clock"),
    status: find("booking-status"),
    tables: find("booking-tables"),
    reload: find<HTMLButtonElement>("booking-reload"),
  });
  const endAnnouncing = (job: Announcing) => {
    const earned = earnedFrom(job);
    game.announcerSunday = game.sundays;
    game.announcerShifts += 1;
    game.money += earned;
    controls.release();
    talk.open(announcerDone(earned, job.sentRight >= GOOD_ANNOUNCING, job.sentWrong, job.missed));
  };
  const announcerBoard = createAnnouncerBoard(
    {
      dialog: find<HTMLDialogElement>("announcer"),
      clock: find("announcer-clock"),
      board: find("announcer-departures"),
      commuter: find("announcer-commuter"),
      patience: find("announcer-patience"),
      result: find("announcer-result"),
      platforms: find("announcer-platforms"),
    },
    { onDone: endAnnouncing }
  );
  const offerAnnouncing = () => {
    if (!canAnnounce(game)) {
      talk.open(ANNOUNCER_REST);
      return;
    }
    const begin = () => {
      controls.release();
      announcerBoard.open(game.announcerShifts);
    };
    const shifts = game.announcerShifts;
    talk.open({ ...announcerOffer(payPerCommuter(shifts), shifts, placesFor(shifts).length), action: { label: "Start a shift", run: begin } });
  };
  const diary = createDiary(
    { button: find<HTMLButtonElement>("diary-open"), dialog: find<HTMLDialogElement>("diary"), list: find("diary-tables") },
    game,
    {
      canOpen: () => !talk.isOpen() && !passport.isOpen() && !announcerBoard.isOpen() && !shift && !duty && !ride,
      onOpen: () => controls.release(),
      onCancel: () => saveNow(),
    }
  );
  const passport = createPassport(
    {
      button: find<HTMLButtonElement>("passport-open"),
      dialog: find<HTMLDialogElement>("passport"),
      rank: find("passport-rank"),
      reputation: find("passport-reputation"),
      notes: find("passport-notes"),
      list: find("passport-pages"),
    },
    game,
    {
      // A shift is against the clock, so it can wait.
      canOpen: () => !talk.isOpen() && !meh.isOpen() && !bookingSite.isOpen() && !announcerBoard.isOpen() && !diary.isOpen() && !tubeBoard.isOpen() && !shift && !duty && !ride,
      onOpen: () => controls.release(),
      reputation: () => reputationOf(game, quest),
      notes: () => (quest.hunt && !quest.hunt.isFound ? [HUNT_PLACES, ...huntNotes(quest.hunt)] : []),
    }
  );
  /** Starts somewhere different each time he plays. */
  let trips = Math.floor(Math.random() * MISHAPS.length);
  const tubeBoard = createTubeBoard(
    { dialog: find<HTMLDialogElement>("tube"), title: find("tube-title"), note: find("tube-note"), announcement: find("tube-announcement"), fare: find("tube-fare"), list: find("tube-trips"), work: find<HTMLButtonElement>("tube-work") },
    game,
    {
    onWork: () => offerEscalator(),
    announce: () => announce(),
    onGo: (trip, fare) => {
      if (!travel(game, trip.to, fare)) return;
      const arrive = () => {
        ride = null;
        quipLeft = 0;
        controls.release();
        renderer.jumpToPlayer();
        fadeIn();
        talk.open(tubeJourney(trip, trips));
        trips += 1;
      };
      // It's nothing but movement, so anybody who has asked for less of that goes straight there.
      if (calm || !isRide(trip)) {
        arrive();
        return;
      }
      ride = { ...startRide(trip), arrive };
      quipLeft = 0;
      controls.release();
      renderer.jumpToPlayer();
      fadeIn();
    },
    }
  );
  const flash = (lines: string[]) => {
    setText(quip, lines[Math.floor(Math.random() * lines.length)]);
    quipLeft = QUIP_SECONDS;
  };
  const sound = createSound(find<HTMLButtonElement>("sound"), { read: () => read(SOUND_KEY), write: (value) => write(SOUND_KEY, value) });
  const sayQuip = (kind: keyof typeof QUIPS) => {
    sound.play(kind);
    flash(QUIPS[kind]);
  };
  let announcements = 0;
  /** See it. Say it. Sorted. */
  const announce = () => {
    const words = ANNOUNCEMENTS[announcements % ANNOUNCEMENTS.length];
    announcements += 1;
    sound.announce(words);
    return `Bing bong. “${words}”`;
  };
  const heckle = () => {
    heckleIn -= STEP_SECONDS;
    if (heckleIn > 0 || quipLeft > 0) return;
    heckleIn = HECKLE_SECONDS;
    flash(HECKLES.slice(0, game.shiftsWorked + 2));
  };

  /** The potato turns up at the end of the meal, if this is the right pub. */
  const checkForPotato = (id: string, table: Visit | null) => {
    const isFirst = findPotato(quest, id);
    if (!isFirst && !findHidden(quest.hunt, id)) {
      if (quest.hunt && !quest.hunt.isFound && SUSPECTS.includes(id)) talk.open(WRONG_PUB);
      return;
    }
    if (table) table.isTriumphant = true;
    talk.open(isFirst ? POTATO_FOUND : SECOND_POTATO_FOUND);
  };

  /** Shows the date that his latest roast has taken him to. */
  const reachSunday = () => {
    const [table] = tablesToday(game);
    if (sundaysAhead > 0) flash([table ? tableReminder(table) : sundaysLater(sundaysAhead)]);
    sundaysAhead = 0;
  };
  /** Straight on to Sunday, unless he has set an alarm for the Thursday before. */
  const wakeUp = () => {
    if (sundaysAhead > 0 && game.hasAlarm) isRinging = true;
    else reachSunday();
  };
  /** One go a week. Switched off first, so closing the game halfway through can't get him another. */
  const answerAlarm = () => {
    isRinging = false;
    game.hasAlarm = false;
    const setAgain = () => {
      game.hasAlarm = true;
      reachSunday();
    };
    const grabPhone = () =>
      bookingSite.open((time) => {
        if (time) book(game, ONLINE_ONLY);
        talk.open({
          ...(time ? devonshireBooked(time, noShowFee(ONLINE_ONLY)) : DEVONSHIRE_MISSED),
          onDone: reachSunday,
          action: time ? undefined : { label: "Set it again", run: setAgain },
        });
      });
    talk.open({ ...ALARM, onDone: reachSunday, action: { label: "Grab the phone", run: grabPhone } });
  };

  /** Which roast they do in this room. Somewhere he has gone back to has a different one. */
  const roastIn = (pub: Pub, room: Visit | null): Pick<Pub, "id" | "slug" | "roast"> => (pub.revisit && room?.room === pub.revisit.id ? pub.revisit : pub);

  /** Is it a roast dinner? Somebody has to decide. */
  const holdVote = (id: string, onDone: () => void) => {
    const vote = (isRoast: boolean) => () => {
      game.stamps[id].isRoast = isRoast;
      talk.open({ ...roastVoted(isRoast), onDone });
    };
    talk.open({ ...ROAST_VOTE, choices: [{ label: "It’s a roast dinner", run: vote(true) }, { label: "It is NOT", run: vote(false) }] });
  };

  /** Only The Islington Town House ever asked. He has already paid, so anything they knock off comes back to him. */
  const askHowItWas = (room: Visit, price: number, onDone: () => void) => {
    const refund = (percent: number, words: (back: number) => Conversation) => {
      const back = percentOff(price, percent);
      const run = () => {
        game.money += back;
        sound.play("sold");
        talk.open({ ...words(back), onDone });
      };
      return { label: takeOffer(percent, back), run };
    };
    const getThrownOut = () => talk.open({ ...THROWN_OUT, onDone: () => leavePub(room.pubId) });
    const holdOut = () => talk.open({ ...HALF_OFFER, choices: [refund(50, tookHalf), { label: DEMAND_ALL, run: getThrownOut }] });
    const complain = () => {
      room.partyFor = PARTY_SECONDS;
      talk.open({ ...TOLD_TRUTH, choices: [refund(25, tookQuarter), { label: HOLD_OUT, run: holdOut }] });
    };
    talk.open({
      ...HOW_WAS_IT,
      choices: [
        { label: SAY_FINE, run: () => talk.open({ ...saidFine(price), onDone }) },
        { label: TELL_TRUTH, run: complain },
      ],
    });
  };

  /** Without a table, he is eating on the street. */
  const eat = (pub: Pub, table: Visit | null) => {
    const { id, slug, roast } = roastIn(pub, table);
    if (!roast) return;
    if (table) table.hasOrdered = false;
    if (id === "guanabana") game.fieryFor = FIERY_SECONDS;
    const finish = () => {
      checkForPotato(id, table);
      if (!table) wakeUp();
    };
    game.energy = MAX_ENERGY;
    // Counted straight away, so closing the game before he leaves can't undo it.
    const eatenOn = game.sundays;
    // Nobody sleeps through a Sunday that he has a table for.
    const isBookedNext = Object.values(game.bookings).includes(game.sundays + 1);
    const slept = isBookedNext ? 1 : sundaysToSleepOff(game.sundays);
    cancelTable(game, id);
    game.sundays += slept;
    game.eggs = [];
    sundaysAhead += slept;
    // An old save can send him back for the potato. He knows the score by then, so there's no bonus.
    if (game.eatenAt.includes(id)) {
      talk.open({ ...sameAgain(id), onDone: finish });
      return;
    }
    // Before the guess, so closing the game halfway through can't get him a second one.
    game.eatenAt.push(id);
    game.stamps[id] = { sundays: eatenOn };
    if (id === SCHOOL && game.mission) game.mission.stage = "report";
    talk.open({
      ...roastEaten(id),
      onGuess: (guess) => {
        const bonus = guessBonus(guess, roast.score);
        game.money += bonus;
        game.stamps[id].guess = guess;
        talk.open({
          ...roastVerdict(id, guess, roast.score, bonus, slug),
          onDone: () => {
            sayQuip("stamped");
            if (id === "tamil-crown") holdVote(id, finish);
            else if (id === TAR_PUB && table) askHowItWas(table, roast.price, finish);
            else finish();
          },
        });
      },
    });
  };

  /** For anywhere he has to book, until his table comes up. */
  const askForTable = (pub: Pub, room: Visit, wait: number | null) => {
    const { id } = pub;
    const skip = (sundays: number) => () => {
      game.sundays += sundays;
      game.eggs = [];
      goToBar(pub, room);
    };
    // With a table somewhere today, he has somewhere to go.
    const isStuck = hasNowhereElse(game, quest) && tablesToday(game).length === 0;
    if (wait !== null) {
      talk.open({ ...tableIn(id, wait, noShowFee(id)), action: isStuck && !hasSoonerTable(game, id) ? { label: "Wait for it", run: skip(wait) } : undefined });
      return;
    }
    if (id !== ONLINE_ONLY) {
      const run = () => {
        book(game, id);
        askForTable(pub, room, sundaysToWait(game, id));
      };
      talk.open({ ...BLACKLOCK_FULL, action: { label: "Book it", run } });
      return;
    }
    if (game.hasAlarm) {
      const sleep = () => {
        game.sundays += 1;
        game.eggs = [];
        sundaysAhead += 1;
        leavePub(id);
      };
      talk.open({ ...ALARM_SET, action: isStuck ? { label: "Sleep till then", run: sleep } : undefined });
      return;
    }
    const run = () => {
      game.hasAlarm = true;
      askForTable(pub, room, wait);
    };
    talk.open({ ...DEVONSHIRE_FULL, action: { label: "Set an alarm", run } });
  };

  /** A warning for each table he has somewhere else today. */
  const missing = (id: string) => tablesToday(game).flatMap((table) => (table === id ? [] : [willMissTable(table, noShowFee(table))]));

  const goToBar = (pub: Pub, room: Visit) => {
    const { id, needs = 0, revisit } = pub;
    const { id: roastId, slug, roast } = roastIn(pub, room);
    if (!roast) {
      talk.open({
        ...jobOffer(game.shiftsWorked, PAY_PER_GLASS),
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
    if (isBookedUp(quest, id)) {
      talk.open(FULLY_BOOKED);
      return;
    }
    if (room.hasOrdered) {
      talk.open(ALREADY_ORDERED);
      return;
    }
    if (hasHadRoast(quest, game.eatenAt, roastId)) {
      const isTooSoon = revisit && roastId === id && !canRevisit(pub, game);
      talk.open({ ...(isTooSoon ? comeBackIn(id, revisit.year) : alreadyEaten(roastId)), reviewSlug: slug });
      return;
    }
    const reputation = reputationOf(game, quest);
    if (!isLetIn(pub, reputation)) {
      talk.open(notHeardOfHim(reputation, needs));
      return;
    }
    const isBooked = needsBooking(id);
    const wait = sundaysToWait(game, id);
    if (isBooked && wait !== 0) {
      askForTable(pub, room, wait);
      return;
    }
    // A booking is a booking, whoever's mother it is.
    const isMothersDay = event === "mothers-day" && !isBooked && !pub.isUndercover;
    const tableAt = mothersDayTable(quest, game.eatenAt);
    if (isMothersDay && id !== tableAt) {
      talk.open(mothersDayFull(tableAt));
      return;
    }
    const offer = roastOffer(roastId, roast.price, game.money, canWorkEscalator(game), canAnnounce(game));
    talk.open({
      ...offer,
      lines: [...missing(id), ...(isMothersDay ? [MOTHERS_DAY_TABLE] : []), ...(isBooked ? [TABLE_READY] : []), ...offer.lines],
      // The review gives the score away, so it is only linked once he has eaten there.
      reviewSlug: game.eatenAt.includes(roastId) ? slug : undefined,
      action:
        game.money >= roast.price
          ? {
              label: `Buy it (${money(roast.price)})`,
              run: () => {
                if (!pay(game, roast.price)) return;
                room.hasOrdered = true;
                talk.open(ROAST_ON_ITS_WAY);
              },
            }
          : undefined,
    });
  };

  const orderAtStall = (pub: Pub) => {
    const { id, slug, roast } = pub;
    if (!roast) return;
    if (hasHadRoast(quest, game.eatenAt, id)) {
      talk.open({ ...alreadyEaten(id), reviewSlug: slug });
      return;
    }
    const offer = roastOffer(id, roast.price, game.money, canWorkEscalator(game));
    talk.open({
      ...offer,
      lines: [...missing(id), ...offer.lines],
      action:
        game.money >= roast.price
          ? {
              label: `Buy it (${money(roast.price)})`,
              run: () => {
                if (pay(game, roast.price)) eat(pub, null);
              },
            }
          : undefined,
    });
  };

  const dealWithSquatters = () => {
    talk.open({
      ...squatDeal(game.granules, game.granules * SQUAT_PRICE),
      action:
        game.granules > 0
          ? {
              label: "Hand them over",
              run: () => {
                sellGranules(game, SQUAT_PRICE);
                sayQuip("squatDeal");
              },
            }
          : undefined,
    });
  };

  /** Whatever this room has on its table. */
  const lookAtExtra = (id: string) => {
    const { extra } = PUB_WORDS[id];
    if (!extra) return;
    const [first] = extra.lines;
    const nibble = () => {
      game.energy = Math.min(MAX_ENERGY, game.energy + 1);
    };
    if (id === "michael-nadra" && game.money >= EXTRA_GRAVY_PRICE) {
      const run = () => {
        if (!pay(game, EXTRA_GRAVY_PRICE)) return;
        nibble();
        flash(EXTRA_GRAVY_DRUNK);
      };
      talk.open({ ...extra, action: { label: `Buy it anyway (${money(EXTRA_GRAVY_PRICE)})`, run } });
    } else if (id === "spread-eagle") {
      talk.open({ ...extra, action: { label: "Write a fact", run: () => flash(BLACKBOARD_FACTS) } });
    } else if (id === "lock-tavern") {
      const run = () => {
        if (visit) visit.partyFor = PARTY_SECONDS;
        flash(DECKS_ON);
      };
      talk.open({ ...extra, action: { label: "Play it", run } });
    } else if (id === "enterprise") {
      if (chipNickedOn === game.sundays) {
        talk.open({ ...extra, lines: [first, CHIPS_GUARDED] });
        return;
      }
      const run = () => {
        chipNickedOn = game.sundays;
        nibble();
        flash(CHIP_NICKED);
      };
      talk.open({ ...extra, action: { label: "Nick a chip", run } });
    } else if (id === "lord-southampton" && hasSignedBook) {
      talk.open({ ...extra, lines: [first, BOOK_HAS_HIM] });
    } else if (id === "lord-southampton") {
      const run = () => {
        hasSignedBook = true;
        flash(BOOK_SIGNED);
      };
      talk.open({ ...extra, action: { label: "Sign it in gravy", run } });
    } else {
      if (id === TAR_PUB) sound.play("ketchupSong");
      talk.open(extra);
    }
  };

  const lookAtSnack = (snack: Snack) => {
    const { id, price } = snack;
    const isFull = isTooFullFor(game, snack);
    const offer = snackOffer(id, price, game.money, isFull);
    const isForgery = id === "wrap" && game.eatenAt.includes("yorkshire-burrito");
    talk.open({
      ...offer,
      lines: isForgery ? [KNOCK_OFF_WRAP, ...offer.lines] : offer.lines,
      action:
        !isFull && game.money >= price
          ? {
              label: `Buy it (£${price})`,
              run: () => {
                if (buySnack(game, snack)) flash(SNACK_WORDS[id].eaten);
                saveNow();
              },
            }
          : undefined,
    });
  };

  const meetPunks = () => {
    talk.open({
      ...punkOffer(PHOTO_PRICE, game.money, quest.hasPotato, game.tattoos.length > 0),
      action:
        game.money >= PHOTO_PRICE
          ? {
              label: `Pose (£${PHOTO_PRICE})`,
              run: () => {
                if (!pay(game, PHOTO_PRICE)) return;
                if (!calm) find("camera-flash").animate({ opacity: [0.8, 0] }, 500);
                flash(PHOTO_TAKEN);
                saveNow();
              },
            }
          : undefined,
    });
  };

  /** Shows each design he hasn't got. Turning one down brings out the next. */
  const browseTattoos = (designs = TATTOOS.filter(({ id }) => !game.tattoos.includes(id))) => {
    const [design, ...rest] = designs;
    if (!design) {
      talk.open(NO_ARMS_LEFT);
      return;
    }
    const { id, price } = design;
    talk.open({
      ...tattooOffer(id, price, game.money),
      action:
        game.money >= price
          ? {
              label: `Get it (£${price})`,
              run: () => {
                if (getTattoo(game, id)) talk.open(tattooDone(id));
              },
            }
          : undefined,
      onDone: () => {
        if (rest.length > 0) browseTattoos(rest);
      },
    });
  };

  const fadeIn = () => {
    if (!calm) find("camera-flash").animate([{ background: "#000", opacity: 1 }, { background: "#000", opacity: 0 }], 1500);
  };
  const offerEscalator = () => {
    if (!canWorkEscalator(game)) {
      talk.open(ESCALATOR_REST);
      return;
    }
    const begin = () => {
      game.bikeFor = 0;
      duty = startDuty();
      controls.release();
      renderer.jumpToPlayer();
    };
    talk.open({ ...escalatorOffer(PAY_PER_TOURIST, MOST_TUTS), action: { label: "Start a shift", run: begin } });
  };
  const handleDuty = (event: DutyEvent, { earned, announced }: Duty) => {
    if (event === "announced") {
      setText(find("announcement-words"), announce());
      announcementLeft = ANNOUNCEMENT_SECONDS;
      return;
    }
    if (event !== "finished" && event !== "sacked") {
      sayQuip(event);
      return;
    }
    duty = null;
    game.escalatorSunday = game.sundays;
    game.money += earned;
    controls.release();
    renderer.jumpToPlayer();
    talk.open(event === "sacked" ? escalatorSacked(earned) : escalatorDone(earned, earned >= GOOD_DUTY, announced));
  };
  const endDebate = (hasWon: boolean) => {
    debate = null;
    game.debateSunday = game.sundays;
    Object.assign(game.player, OFF_THE_CRATE);
    if (hasWon) {
      game.debatesWon += 1;
      game.money += DEBATE_PAY;
      sound.play("sold");
    }
    talk.open(hasWon ? debateWon(DEBATE_PAY) : DEBATE_LOST);
  };
  const nextRound = (current: Debate) => {
    const { shout, comebacks } = ARGUMENTS[current.arguments[current.round]];
    const choices = comebackOrder().map((comeback) => ({
      label: comebacks[comeback],
      run: () => {
        const { round } = current;
        const result = answer(current, comeback);
        talk.open({
          speaker: "The crowd",
          lines: [debateReaction(comeback, round, current.fans, LISTENERS)],
          onDone: () => (result ? endDebate(result === "won") : nextRound(current)),
        });
      },
    }));
    talk.open({ ...debateShout(shout), choices });
  };
  const watchHole = (watching: Watching) => {
    const minute = watchOn(watching);
    const pay = (words: typeof leftTheHole) => {
      game.money += watching.earned;
      sound.play("sold");
      talk.open(words(watching.earned));
    };
    if (minute.type === "knockingOff") {
      pay(holeFinished);
      return;
    }
    const orGo = [
      { label: "Keep watching", run: () => watchHole(watching) },
      { label: `Take the £${watching.earned} and go`, run: () => pay(leftTheHole) },
    ];
    if (minute.type === "quiet") {
      talk.open({ speaker: "A hole", lines: [WATCHING[watching.minute - 1]], choices: orGo });
      return;
    }
    const { asked, right, wrong } = HOLE_QUESTIONS[minute.question];
    const survive = () => talk.open({ speaker: "A hole", lines: [HOLE_ANSWERED[watching.minute % HOLE_ANSWERED.length]], choices: orGo });
    talk.open({
      speaker: "The foreman",
      lines: [asked],
      choices: shuffle([{ label: right, run: survive }, ...wrong.map((label) => ({ label, run: () => talk.open(HOLE_RUMBLED) }))], Math.random),
    });
  };
  const lookAtHole = () => {
    if (!canWatch(game)) {
      talk.open(HOLE_REST);
      return;
    }
    const join = () => {
      // Straight away, so that closing the game can't get him another go.
      game.roadworksSunday = game.sundays;
      watchHole(startWatching(HOLE_QUESTIONS.length));
    };
    talk.open({ ...HOLE_OFFER, action: { label: "Put hands on hips", run: join } });
  };
  const lookAtSofa = () => talk.open({ ...SOFA_OFFER, action: { label: "Have a sit down", run: () => talk.open(sofaSat(sitOnSofa(game))) } });

  const visitSpeakersCorner = () => {
    if (!canDebate(game)) {
      talk.open(DEBATE_REST);
      return;
    }
    const begin = () => {
      debate = startDebate(ARGUMENTS.length, lastArguments);
      lastArguments = debate.arguments;
      game.bikeFor = 0;
      Object.assign(game.player, HIS_CRATE, { facing: 0, moving: false });
      nextRound(debate);
    };
    talk.open({ ...speakersCorner(ROUNDS), action: { label: GET_ON_CRATE, run: begin } });
  };
  const sitOnBench = () => {
    talk.open({
      ...BENCH_OFFER,
      action: {
        label: "Have a kip",
        run: () => {
          const thrown = napOnBench(game);
          fadeIn();
          talk.open(wokenUp(thrown));
        },
      },
    });
  };

  const lookAtBikes = () => {
    talk.open({
      ...bikeOffer(BIKE_PRICE, game.money, game.bikeFor > 0),
      action:
        game.money >= BIKE_PRICE
          ? {
              label: `Ride one (£${BIKE_PRICE})`,
              run: () => {
                if (hireBike(game)) flash(BIKE_UNLOCKED);
                saveNow();
              },
            }
          : undefined,
    });
  };

  const talkToCook = () => {
    if (run) {
      talk.open(GRAVY_RUN_NAG);
      return;
    }
    const next = startRun(runsDone, game);
    talk.open({
      ...gravyRunOffer(next.to, FULL_PAY, HOT_TIP),
      action: {
        label: "Take the gravy",
        run: () => {
          run = next;
        },
      },
    });
  };

  const reachPicnic = (id: string) => {
    if (!run || PICNICS[run.to].id !== id) {
      talk.open(picnicWaiting(run !== null));
      return;
    }
    const { isHot, pay: earned } = payFor(run);
    game.money += earned;
    talk.open(gravyDelivered(run.gravy, isHot, earned));
    run = null;
    runsDone += 1;
  };

  const startLoudNight = () => {
    game.bikeFor = 0;
    overheard.now = null;
    loud = startLoud();
  };

  const planLoudNight = () => {
    if (game.lessons === 2) {
      const agree = () => {
        game.lessons = 3;
      };
      talk.open({ ...LOUD_PLAN, action: { label: "I’m in", run: agree } });
      return;
    }
    const missing = ACTS.map(({ id }) => id).filter((id) => !game.acts.includes(id));
    if (missing.length > 0) {
      talk.open(loudWaiting(missing));
      return;
    }
    if (run) {
      talk.open(ANITA_NO_BOATS);
      return;
    }
    talk.open({ ...LOUD_READY, action: { label: "Turn it UP", run: startLoudNight } });
  };

  const talkToAct = (id: string) => {
    const { name: speaker, idle, offer, label, joined } = ACT_WORDS[id];
    if (game.acts.includes(id) || game.lessons !== 3) {
      talk.open({ speaker, lines: [game.acts.includes(id) ? joined : idle] });
      return;
    }
    const join = () => {
      game.acts.push(id);
      saveNow();
    };
    talk.open({ speaker, lines: offer, action: { label, run: join } });
  };

  const handleLoud = (event: LoudEvent) => {
    if (event.type === "gravied") {
      renderer.splat(event.at, "#5b2c12");
      sayQuip("gravied");
      return;
    }
    if (event.type === "turnedDown") {
      sayQuip("turnedDown");
      return;
    }
    loud = null;
    if (event.type === "lost") {
      talk.open(LOUD_LOST);
      return;
    }
    const isEncore = game.lessons > 3;
    const pay = isEncore ? ENCORE_PAY : LOUD_PAY;
    game.lessons = 4;
    game.money += pay;
    talk.open(isEncore ? encoreWon(pay) : loudWon(pay));
  };

  const talkToAnita = () => {
    if (strut) return;
    if (game.lessons === 0) {
      const dressUp = () => {
        game.lessons = 1;
        talk.open(ANITA_BOA);
      };
      talk.open({ ...ANITA_MEETS, action: { label: "Do your worst", run: dressUp } });
    } else if (game.hasSoldBoa && anitaSays === 0) {
      talk.open(ANITA_ON_BOA);
      anitaSays += 1;
    } else if (game.lessons === 2 || game.lessons === 3) planLoudNight();
    else if (run) talk.open(ANITA_NO_BOATS);
    else if (game.lessons > 3) {
      talk.open({ ...encoreOffer(anitaSays), action: { label: "Again!", run: startLoudNight } });
      anitaSays += 1;
    }
    else {
      const go = () => {
        // She did say walk.
        game.bikeFor = 0;
        strut = startStrut();
      };
      talk.open({ ...ANITA_STRUT, action: { label: "Strut", run: go } });
    }
  };

  const talkToHens = () => {
    if (strut) return;
    if (!canSellBoa(game)) {
      talk.open(game.hasSoldBoa ? HENS_AFTER : HENS_LOST);
      return;
    }
    const sell = () => {
      sellBoa(game, BOA_PRICE);
      // So that it's the first thing Anita brings up.
      anitaSays = 0;
      sayQuip("boaSold");
      saveNow();
    };
    talk.open({ ...hensOffer(BOA_PRICE), action: { label: `Sell the boa (£${BOA_PRICE})`, run: sell } });
  };

  const handleStrut = (event: StrutEvent | null) => {
    if (!event) return;
    if (event === "turned") {
      sayQuip("turned");
      return;
    }
    strut = null;
    if (event !== "done") {
      talk.open(ANITA_VERDICTS[event]);
      return;
    }
    game.lessons = 2;
    game.money += STRUT_PAY;
    talk.open(anitaImpressed(STRUT_PAY));
  };

  /** One marrow a week, for everybody. */
  const visitCorncobyn = () => {
    if (marrowEatenOn === game.sundays) {
      talk.open(CORNCOBYN_AGAIN);
      return;
    }
    const run = () => {
      marrowEatenOn = game.sundays;
      game.energy = Math.min(MAX_ENERGY, game.energy + 1);
      flash(MARROW_EATEN);
    };
    const words = isSnapElection(sundayAfter(previewed ?? game.sundays)) ? CORNCOBYN_ELECTION : SIGNS.corncobyn;
    talk.open({ ...words, action: { label: "Eat the marrow", run } });
  };

  const talkToBarry = () => talk.open({ unlaid: ROAD_UNLAID, wet: ROAD_WET, set: ROAD_SET }[roadState(game)]);

  const meetDetective = () => {
    const last = game.eatenAt.at(-1);
    talk.open(detectiveWords(last ? PUB_WORDS[last].name : null));
  };

  /** Whatever anybody tells him, it always comes down to gravy. */
  const giveEdge = () => {
    if (hasEdge) {
      talk.open(STILL_HAS_AN_EDGE);
      return;
    }
    const flick = () => {
      hasEdge = true;
      sound.play("swing");
      talk.open(HAS_AN_EDGE);
    };
    talk.open({
      ...NO_EDGE_ASKS,
      choices: [...EDGE_ADVICE.map(({ say, happens }) => ({ label: say, run: () => talk.open({ speaker: NO_EDGE_ASKS.speaker, lines: [happens], onDone: giveEdge }) })), { label: FLICK_GRAVY, run: flick }],
    });
  };

  const meetResident = () => {
    if (hasClearedStreet) {
      talk.open(RESIDENT_OUT_AGAIN);
      return;
    }
    const clear = () => {
      hasClearedStreet = true;
      sound.play("sold");
      talk.open(RESIDENT_CLEARED);
    };
    talk.open({
      ...RESIDENT_ASKS,
      choices: [{ label: RESIDENT_CHOICES.clear, run: clear }, { label: RESIDENT_CHOICES.pose, run: () => talk.open({ speaker: RESIDENT_ASKS.speaker, lines: [RESIDENT_POSED] }) }],
    });
  };
  const ruinPhotos = () => {
    const shot = walkIntoShot(ruined, game.player);
    if (shot === null) return;
    sound.play("sold");
    if (ruined.size === POSERS.length) {
      talk.open({ speaker: "Every photo on the street", lines: [IN_SHOT[shot], WHOLE_STREET] });
      return;
    }
    flash([IN_SHOT[shot]]);
    // Longer than most of what he says, and he's walking.
    quipLeft = QUIP_SECONDS * 2;
  };

  const meetStandards = () => {
    if (!game.eatenAt.includes("oxford")) {
      talk.open(STANDARDS_WORDS.before);
      return;
    }
    const words = STANDARDS_WORDS[newFront("oxford", game) ? "after" : "shut"];
    talk.open({ ...words, choices: STANDARDS_CHOICES.map(({ say, happens }) => ({ label: say, run: () => talk.open({ speaker: words.speaker, lines: [happens] }) })) });
  };

  const meetInfluencer = (id: InfluencerId) => {
    const { asks, takes, bombs, again } = INFLUENCER_WORDS[id];
    const speaker = INFLUENCERS.find((influencer) => influencer.id === id)?.label ?? "";
    if (bombed.has(id)) {
      talk.open({ speaker, lines: again });
      return;
    }
    const bomb = () => {
      const isFamous = photobomb(bombed, id);
      sound.play("sold");
      talk.open({ speaker, lines: isFamous ? [...bombs, GRAVY_FAMOUS] : bombs });
    };
    talk.open({
      speaker,
      lines: asks,
      choices: [{ label: INFLUENCER_CHOICES.take, run: () => talk.open({ speaker, lines: takes }) }, { label: INFLUENCER_CHOICES.bomb, run: bomb }],
    });
  };

  const takeMission = () => {
    const mission = createMission();
    game.mission = mission;
    game.money += EXPENSES;
    saveNow();
    talk.open(missionBrief(mission.facts.colour));
  };
  /** Asks one thing at a time, and doesn't say how he did until the end. */
  const giveReport = (answers: number[] = []) => {
    const question = REPORT_QUESTIONS[answers.length];
    if (question) {
      const { ask, options } = question;
      const choices = options.map((label, i) => ({ label, run: () => giveReport([...answers, i]) }));
      talk.open({ speaker: "Reporting back", lines: [...(answers.length === 0 ? [REPORT_START] : []), ask], choices });
      return;
    }
    const hasRightPen = game.mission?.hasRightPen ?? false;
    const result = finishMission(game, answers);
    if (!result) return;
    if (result.paid > 0) sound.play("sold");
    saveNow();
    talk.open(reportDone(result.right, MOST_RIGHT, result.paid, hasRightPen));
  };
  /** Any box will do, wherever he is. */
  const answerPhone = () => {
    if (!game.mission) talk.open({ ...missionCall(EXPENSES), action: { label: ACCEPT_MISSION, run: takeMission } });
    else if (game.mission.stage === "report") giveReport();
    else talk.open(missionReminder(game.mission.facts.colour));
  };
  const hearPhone = () => {
    if (!ringingBox(game) || loud || strut || talk.isOpen()) return;
    ringIn -= STEP_SECONDS;
    if (ringIn > 0) return;
    ringIn = RING_SECONDS;
    if (hasHeardRinging) sound.play("ringing");
    else sayQuip("ringing");
    hasHeardRinging = true;
  };

  /** Two questions, and never the same one twice. */
  const askAtGym = (mission: Mission, asked: number[] = []) => {
    if (mission.stage !== "gym") {
      talk.open(GYM_LEAFLETS);
      return;
    }
    if (asked.length === 2) {
      mission.stage = "shop";
      saveNow();
      talk.open(GYM_DONE);
      return;
    }
    const choices = GYM_QUESTIONS.flatMap(({ ask, answer }, i) =>
      asked.includes(i) ? [] : [{ label: ask, run: () => talk.open({ speaker: GYM_DESK.speaker, lines: [answer], onDone: () => askAtGym(mission, [...asked, i]) }) }]
    );
    talk.open({ ...GYM_DESK, lines: asked.length === 0 ? GYM_DESK.lines : [GYM_AGAIN], choices });
  };
  const buyTheList = (mission: Mission) => {
    if (mission.stage !== "shop") {
      talk.open(mission.stage === "gym" ? SHOP_TOO_SOON : SHOP_AGAIN);
      return;
    }
    const total = RECEIPTS[mission.facts.total];
    if (game.money < total) {
      talk.open(shopSkint(total));
      return;
    }
    const buy = (colour: number) => () => {
      if (!pay(game, total)) return;
      mission.hasRightPen = colour === mission.facts.colour;
      mission.stage = "canteen";
      sound.play("sold");
      saveNow();
      talk.open(shopDone(colour, total));
    };
    talk.open({ ...SHOP_LIST, choices: PEN_COLOURS.map((colour, i) => ({ label: colour[0].toUpperCase() + colour.slice(1), run: buy(i) })) });
  };
  const resistTub = (tub: Conversation) => {
    if (hasBoughtTub) {
      talk.open({ ...tub, lines: [TUB_RESISTED] });
      return;
    }
    const run = () => {
      if (!pay(game, TUB_PRICE)) return;
      hasBoughtTub = true;
      game.granules = Math.min(MAX_GRANULES, game.granules + 1);
      flash(TUB_BOUGHT);
    };
    const canBuy = game.money >= TUB_PRICE && game.granules < MAX_GRANULES;
    talk.open({ ...tub, action: canBuy ? { label: `Buy it (${money(TUB_PRICE)})`, run } : undefined });
  };
  const readMenu = (order: () => void) =>
    talk.open({
      ...CANTEEN_MENU,
      choices: [
        ...NOT_THE_ROAST.map(({ order: label, refusal }) => ({ label, run: () => talk.open({ speaker: CANTEEN_MENU.speaker, lines: [refusal], onDone: () => readMenu(order) }) })),
        { label: SUNDAY_ROLLOVER, run: order },
      ],
    });
  /** The rooms that only the mission has. Returns whether it was dealt with here. */
  const doAtSchool = (id: string, { room, hasOrdered }: Visit, pub: Pub): boolean => {
    const { mission } = game;
    if (!mission) return false;
    if (room === GYM && id === "bar") askAtGym(mission);
    else if (room === GYM && id === "wall") talk.open({ speaker: "A poster", lines: [GYM_POSTERS[mission.facts.poster].line] });
    else if (room === SHOP && id === "bar") buyTheList(mission);
    else if (room === SHOP && id === "extra") {
      const { extra } = PUB_WORDS[SHOP];
      if (extra) resistTub(extra);
    } else if (room === SCHOOL && id === "bar" && (mission.stage === "gym" || mission.stage === "shop")) talk.open(canteenTooSoon(mission.stage));
    else if (room === SCHOOL && id === "bar" && !hasOrdered && mission.stage === "canteen") readMenu(() => visit && goToBar(pub, visit));
    else return false;
    return true;
  };

  const interactOutside = (id: string) => {
    // Nobody can hear him.
    if (loud) return;
    if (id in ACT_WORDS) {
      if (!strut) talkToAct(id);
      return;
    }
    if (isWitness(id) && !strut && quest.hunt && hear(quest.hunt, id)) {
      talk.open(clueFrom(id, says(quest.hunt, id)));
      return;
    }
    if (id === "speakers-corner") {
      visitSpeakersCorner();
      return;
    }
    if (isInfluencer(id)) {
      meetInfluencer(id);
      return;
    }
    const lookAt = { roadworks: lookAtHole, sofa: lookAtSofa, corncobyn: visitCorncobyn, "tar-gang": talkToBarry, detective: meetDetective, "no-edge": giveEdge, "trading-standards": meetStandards, [RESIDENT.id]: meetResident }[id];
    if (lookAt) {
      lookAt();
      return;
    }
    if (isPhoneBox(id) && (isUndercover(game) || (!game.mission && game.eatenAt.length > 0))) {
      answerPhone();
      return;
    }
    if (isPhoneBox(id)) {
      talk.open({ speaker: "A phone box", lines: PHONE_BOX_WORDS[phoneBoxesTried % PHONE_BOX_WORDS.length] });
      phoneBoxesTried += 1;
      return;
    }
    if (id === "lamps") {
      browseLamps();
      return;
    }
    if (isDancer(id)) {
      sound.play("castanets");
      talk.open(dancerWords(id, { met: game.inesMet, where: inesPlace(game)?.where ?? null }));
      return;
    }
    if (id === INES) {
      sound.play("castanets");
      const part = INES_STORY[game.inesMet];
      // Straight away, so that closing the game can't get him another go.
      const exit = meetInes(game);
      inesStays = exit;
      talk.open({
        ...part,
        onDone: () => {
          inesExit = exit;
          inesStays = null;
        },
      });
      return;
    }
    if (id === "cane-lady") {
      if (quest.hasPotato && !quest.hunt) {
        quest.hunt = startHunt(game.eatenAt);
        talk.open(huntBegins());
      } else talk.open(quest.hunt && !quest.hunt.isFound ? huntReminder(quest.hunt) : caneLady(game.beanie === "on"));
      return;
    }
    if (id === BEANIE_SELLER.id) {
      browseBeanies();
      return;
    }
    if (id === ROOFER.id) {
      const isSelling = tilesWanted(game) > 0;
      const sell = () => {
        sellTiles(game);
        sayQuip("sold");
      };
      talk.open({ ...rooferTalk(game), action: isSelling ? { label: "Sell", run: sell } : undefined });
      return;
    }
    if (id === "hens") {
      talkToHens();
      return;
    }
    if (id === "anita") {
      talkToAnita();
      return;
    }
    if (id === "gravy-cook") {
      talkToCook();
      return;
    }
    if (id.startsWith("picnic-")) {
      reachPicnic(id);
      return;
    }
    if (id.startsWith("bikes-")) {
      lookAtBikes();
      return;
    }
    if (id === MICROPHONE.id) {
      if (strut) sayQuip("noPubsMidStrut");
      else if (run) sayQuip("noTubeWithGravy");
      else offerAnnouncing();
      return;
    }
    if (isStation(id)) {
      if (strut) sayQuip("noPubsMidStrut");
      else if (run) sayQuip("noTubeWithGravy");
      else if (!isStationOpen(game, STATIONS[id])) {
        const { name, isBusy = false } = STATIONS[id];
        talk.open({ ...stationShut(name, isBusy), action: isBusy ? { label: ASK_FOR_JOB, run: offerEscalator } : undefined });
      }
      else {
        controls.release();
        tubeBoard.open(id);
      }
      return;
    }
    if (id === "bench") {
      sitOnBench();
      return;
    }
    if (id === "tattoo") {
      browseTattoos();
      return;
    }
    if (id === "punks") {
      meetPunks();
      return;
    }
    const snack = SNACKS.find((food) => food.id === id);
    if (snack) {
      lookAtSnack(snack);
      return;
    }
    if (id === "bt-tower") walk.isLookingUp = true;
    if (SIGNS[id]) {
      talk.open(SIGNS[id]);
      return;
    }
    const pub = PUBS.find((place) => place.id === id);
    if (!pub) return;
    if (strut) {
      sayQuip("noPubsMidStrut");
      return;
    }
    if (pub.isStall) {
      orderAtStall(pub);
      return;
    }
    if (run) {
      sayQuip("noPubsWithGravy");
      return;
    }
    const enter = (roomId: string) => {
      // Dumped outside, blocking the door.
      game.bikeFor = 0;
      visit = startVisit(id, roomId);
      controls.release();
      renderer.jumpToPlayer();
      return visit;
    };
    if (id === SCHOOL) {
      if (roomFor(game.mission)) enter(GYM);
      else talk.open(schoolShut(game.eatenAt.includes(SCHOOL)));
      return;
    }
    if (isBoardedUp(pub, game)) {
      const ghost = HAUNTINGS[id];
      if (ghost) talk.open({ ...ghost.haunted, action: { label: ghost.help, run: () => talk.open(ghost.atRest) } });
      else talk.open({ ...HAUNTED, action: { label: "Climb in", run: () => enter(SQUAT) } });
      return;
    }
    const room = enter(pub.revisit && hasMovedOn(pub, game) ? pub.revisit.id : id);
    // Where there's no roast there's a job, so offer it straight away.
    if (!pub.roast) goToBar(pub, room);
  };

  const leavePub = (id: string) => {
    visit = null;
    const door = DOORS.find((thing) => thing.id === id);
    if (door) Object.assign(game.player, { x: door.x, z: door.z + 0.6, facing: 0 });
    wakeUp();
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
    if (pub.id === SCHOOL && doAtSchool(event.id, room, pub)) return;
    const { people, wall } = PUB_WORDS[room.room];
    if (event.id === "bar" && room.room === SQUAT) dealWithSquatters();
    else if (event.id === "bar") goToBar(pub, room);
    else if (event.id === "dinner") eat(pub, room);
    else if (event.id === "wall") {
      if (wall) talk.open(wall);
    } else if (event.id === "extra") lookAtExtra(room.room);
    else talk.open(people[Number(event.id.replace("person-", ""))]);
  };

  const talkToDave = () => {
    const left = SALES_NEEDED - salesMade(quest);
    if (quest.stage === "new") {
      talk.open({ ...DAVE_OFFER, action: { label: "I’m in", run: () => startDealing(quest, game) } });
    } else if (quest.stage === "dealing" && left > 0) talk.open(daveWaiting(left));
    else if (quest.stage === "dealing") {
      startElon(quest);
      talk.open(DAVE_ON_ELON);
    } else if (quest.stage === "elon") talk.open(DAVE_REMINDER_ELON);
    else talk.open(daveAfter(quest.potatoAt, quest.hasPotato));
  };

  const handleRun = (event: RunEvent) => {
    if (event.type === "drip") renderer.splat(event.at, "#5b2c12");
    if (event.type === "bump") sayQuip("gravyBump");
    if (event.type !== "empty") return;
    run = null;
    // Unless it went because of something that already has him talking.
    if (!talk.isOpen()) talk.open(GRAVY_ALL_GONE);
  };

  const browseBeanies = () => {
    if (game.beanie) {
      const isOn = game.beanie === "on";
      const swap = () => {
        swapBeanie(game);
        saveNow();
      };
      talk.open({ ...beanieAgain(isOn), action: { label: isOn ? "Take it off" : "Put it back on", run: swap } });
      return;
    }
    const buy = () => {
      if (!buyBeanie(game)) return;
      saveNow();
      talk.open(BEANIE_BOUGHT);
    };
    talk.open({ ...beanieOffer(BEANIE_PRICE, game.money), action: game.money >= BEANIE_PRICE ? { label: `Buy it (${money(BEANIE_PRICE)})`, run: buy } : undefined });
  };
  const browseLamps = () => {
    const buy = () => {
      game.money -= LAMP_PRICE;
      saveNow();
      talk.open(LAMP_BOUGHT);
    };
    talk.open({ ...lampOffer(LAMP_PRICE, game.money), action: game.money >= LAMP_PRICE ? { label: `Buy it (${money(LAMP_PRICE)})`, run: buy } : undefined });
  };

  const handleTraffic = (event: TrafficEvent) => {
    if (event.type === "peaRunOver") renderer.splat(event.at, "#5da02f");
    if (event.type === "beep" || event.type === "peaRunOver" || event.type === "tanker") {
      // Not worth interrupting anything for a pea on the far side of Camden.
      const isNearby = event.type !== "peaRunOver" || Math.abs(event.at.x - game.player.x) < 12;
      if (isNearby) sayQuip(event.type);
      return;
    }
    handle(event);
    if (event.type === "hurt") sayQuip("runOver");
  };

  const handleCyclist = (event: CyclistEvent) => {
    if (event.type === "bell") {
      sayQuip("bell");
      return;
    }
    handle(event);
    if (event.type === "hurt") sayQuip("cyclistHit");
  };

  const handleTowpathCyclist = (event: TowpathCyclistEvent) => {
    if (event.type === "bell") {
      sayQuip("bell");
      return;
    }
    if (event.type === "sunk") {
      renderer.splat(event.at, "#5aa8c0");
      sayQuip("sunk");
      return;
    }
    handle(event);
    // Being in the canal is the better joke.
    if (event.type === "hurt" && !game.swim) sayQuip("towpathHit");
  };

  const handle = (event: QuestEvent | EggEvent | YorkieEvent | JoggerEvent | WalkEvent | WalkThingEvent | ZooEvent) => {
    switch (event.type) {
      case "hurt":
        if (run) {
          getMugged(run);
          renderer.splat(game.player, "#5b2c12");
        }
        break;
      case "talk":
        interactOutside(event.id);
        break;
      case "swing":
        sound.play("swing");
        // Never over the top of what somebody else is saying.
        if (quipLeft > 0 || overheard.now || loud) break;
        if ([...sohoCrowd, ...oldCompton, ...sohoStanders].some(({ kind, x, z }) => kind === "society" && Math.hypot(x - game.player.x, z - game.player.z) < SHUSH_DISTANCE)) {
          sayQuip("shushed");
          overheard.quietFor = Math.max(overheard.quietFor, QUIP_SECONDS);
        }
        break;
      case "nightBus":
        run = null;
        strut = null;
        loud = null;
        renderer.jumpToPlayer();
        talk.open(nightBus(event.fare, event.by));
        break;
      case "peaSquashed":
        renderer.splat(event.at, "#5da02f");
        sayQuip(event.fed ? "peasEaten" : "peaSquashed");
        break;
      case "gravyBeaten":
        renderer.splat(event.at, "#5b2c12");
        sayQuip("gravyBeaten");
        break;
      case "splash":
        renderer.splat(event.at, "#5aa8c0");
        sayQuip("splash");
        break;
      case "yorkieFlattened":
        renderer.splat(event.at, "#6b431f");
        sayQuip("yorkieFlattened");
        break;
      case "dave":
        talkToDave();
        break;
      case "elonHit":
        renderer.splat(event.at, "#5b2c12");
        sayQuip("elonHit");
        break;
      case "elonBeaten":
        renderer.splat(event.at, "#5b2c12");
        talk.open(elonBeaten(quest.potatoAt, quest.hasPotato));
        break;
      case "egg":
        flash([eggFound(event.found, REAL_EGGS)]);
        break;
      case "allEggs":
        talk.open(ALL_EGGS);
        break;
      case "licked":
      case "copied":
        sayQuip(event.type);
        break;
      case "peaEgg":
      case "sold":
      case "noGranules":
      case "caught":
      case "spotted":
      case "gotAway":
      case "elonCrashed":
      case "elonShrugged":
      case "tin":
      case "bikeDumped":
      case "yorkieCharge":
      case "potatoLoose":
      case "potatoCaught":
      case "potatoStolen":
      case "catSwipe":
      case "crownPinched":
      case "crownHopped":
      case "crownBack":
      case "crownDropped":
      case "marathon":
      case "marathonJostle":
      case "marathonPotato":
      case "shoved":
      case "watchPaused":
      case "yorkieClonk":
      case "yorkieSoggy":
      case "tooWatery":
      case "thickened":
        sayQuip(event.type);
        break;
      default:
        break;
    }
  };

  const handleShift = (event: ShiftEvent, { earned }: Shift) => {
    if (event === "delivered" || event === "smashed") sayQuip(event);
    if (event !== "finished") return;
    shift = null;
    game.money += earned;
    game.shiftsWorked = nextRowdiness(game.shiftsWorked, earned);
    renderer.jumpToPlayer();
    talk.open(jobDone(earned, earned >= GOOD_SHIFT));
  };

  // For testing: add ?date=2017-07-02 to the address to see that Sunday. It isn't saved.
  const previewed = sundaysUntil(new URLSearchParams(window.location.search).get("date"));
  let season: Season | null = null;
  let event: EventId | null = null;
  const holdEvent = (next: EventId | null) => {
    event = next;
    renderer.setEvent(next);
  };
  let hasBikes: boolean | null = null;
  let isClosed: boolean | null = null;
  let hasElection: boolean | null = null;
  const fillStreets = () => {
    const extras = [...(event ? [EVENT_PLACES[event]] : []), ...(hasBikes ? [BIKE_PLACES] : []), ...(isClosed ? [CLOSURE_PLACES] : []), ...(hasElection ? [RALLY_PLACES] : [])];
    world = {
      ...WORLD,
      solids: [...WORLD.solids, ...extras.flatMap(({ solids }) => solids)],
      interactables: [...WORLD.interactables, ...extras.flatMap(({ interactables }) => interactables)],
    };
  };
  const updateDate = () => {
    const today = sundayAfter(previewed ?? game.sundays - sundaysAhead);
    setText(find("date"), showDate(today));
    if (event !== eventOn(today) || hasBikes !== hasLimeBikes(today) || isClosed !== isHighStreetClosed(today) || hasElection !== isSnapElection(today)) {
      hasElection = isSnapElection(today);
      renderer.setRally(hasElection);
      hasBikes = hasLimeBikes(today);
      holdEvent(eventOn(today));
      renderer.setBikes(hasBikes);
      isClosed = isHighStreetClosed(today);
      renderer.setClosure(isClosed);
      for (const each of traffic) if (each.road === HIGH_STREET) setClosed(each, isClosed);
      fillStreets();
    }
    if (isJanuary !== isResolutionSeason(today)) {
      isJanuary = isResolutionSeason(today);
      joggers = createJoggers(joggersOut(isJanuary));
      towpathCyclists = createTowpathCyclists(cyclistsOut(isJanuary));
    }
    if (season === seasonOf(today)) return;
    season = seasonOf(today);
    renderer.setSeason(season);
  };

  let title = reputationTitle(reputationOf(game, quest));
  /** Waits its turn, so that it doesn't talk over anything else. */
  const announceTitle = () => {
    const reputation = reputationOf(game, quest);
    if (title === reputationTitle(reputation) || quipLeft > 0 || shift || duty || ride || talk.isOpen()) return;
    title = reputationTitle(reputation);
    flash([reputationUp(reputation)]);
  };
  const updateHud = () => {
    announceTitle();
    updateDate();
    setText(find("energy-text"), `${game.energy} of ${MAX_ENERGY}`);
    energyBar.style.setProperty("--full", `${(game.energy / MAX_ENERGY) * 100}%`);
    setText(find("money"), money(game.money + (shift?.earned ?? 0) + (duty?.earned ?? 0)));
    setText(find("peas"), String(game.peasSquashed));
    setText(find("granules"), String(game.granules));
    setText(find("passport-open"), passport.label());
    diary.update();
    setText(find("reputation"), String(reputationOf(game, quest)));
    setText(find("potatoes"), String(Number(quest.hasPotato) + Number(quest.hunt?.isFound ?? false)));
    const next = objective({
      ...quest,
      sales: salesMade(quest),
      salesNeeded: SALES_NEEDED,
      granules: game.granules,
      elonHitsNeeded: ELON_HITS_NEEDED,
    });
    const planning = game.lessons === 3 && game.player.z > SOHO_WAKES ? loudWay(game.acts.length, ACTS.length) : next || (quest.hasPotato ? huntObjective(quest.hunt) : "");
    const { mission } = game;
    const job = mission && isUndercover(game) ? missionWay(mission.stage) : ringingBox(game) ? PHONE_RINGING : planning;
    const errand = strut ? strutWay(strut.hasTurned) : job;
    const goal = loud ? LOUD_GOAL : run ? gravyRunWay(run.to) : errand;
    setText(find("objective"), goal);
    find("objective").hidden = shift !== null || duty !== null || ride !== null || debate !== null || goal === "";
    jobStatus.hidden = !shift && !duty && !ride && !run && !strut && !loud && !debate;
    if (loud) setText(jobStatus, loudStatus(loud.volume, loud.left));
    if (strut) setText(jobStatus, strutStatus(strut.left));
    if (run) setText(jobStatus, gravyRunStatus(run.gravy, run.wobble, HOT_SECONDS - run.seconds));
    if (debate) setText(jobStatus, debateStatus(Math.min(ROUNDS, debate.round + 1), ROUNDS, debate.fans, LISTENERS));
    if (ride) setText(jobStatus, RIDE_STATUS[ride.isOutbound ? "out" : "back"]);
    if (duty) setText(jobStatus, escalatorStatus(duty.left, duty.earned, duty.tuts, MOST_TUTS));
    if (shift) setText(jobStatus, `${Math.ceil(shift.left)}s left · Carrying ${shift.carried}`);
    const nearby = visit ? visit.nearby : loud || duty || ride ? null : game.nearby;
    useButton.hidden = shift !== null || duty !== null;
    ladleButton.hidden = visit !== null || ride !== null;
    useButton.disabled = !nearby && !ride;
    setText(useButton, ride ? RIDE_STATUS.skip : (nearby?.verb ?? "Talk"));
    setText(find("prompt"), nearby && !talk.isOpen() && !shift ? (newFront(nearby.id, game)?.sign ?? nearby.label) : "");
  };

  /** Indoors is always busy, and always a bit too warm. */
  const updateSound = () => {
    const isNear = ({ x, z }: { x: number; z: number }) => Math.hypot(x - game.player.x, z - game.player.z) < HEARING;
    const isParty = visit !== null && visit.partyFor > 0;
    sound.update({
      people: visit || duty || ride ? 10 : everyone().filter(isNear).length,
      traffic: visit || duty || ride ? 0 : [...traffic, ...sohoTraffic, ...westTraffic, ...eastTraffic].reduce((total, road) => total + road.vehicles.filter((vehicle) => isNear(placeOf(road, vehicle))).length, 0),
      music: loud?.volume ?? (isParty ? 60 : 0),
    });
  };

  /** Puts the speech bubble over whoever is talking. */
  const updateBubble = () => {
    const speech = visit || duty || ride || talk.isOpen() ? null : overheard.now;
    bubble.hidden = !speech;
    if (!speech) return;
    setText(bubble, speech.line);
    const { x, y } = renderer.toScreen(speech.speaker);
    // Kept on the screen, even when the person is at the edge of it.
    const half = bubble.offsetWidth / 2 + 8;
    const left = Math.max(half, Math.min(window.innerWidth - half, x));
    bubble.style.transform = `translate(${left}px, ${y}px) translate(-50%, -100%)`;
  };

  let last = performance.now();
  let owed = 0;
  let frames = 0;
  let countedFrom = last;
  const showFps = new URLSearchParams(window.location.search).has("fps");
  fps.hidden = !showFps;

  /** What everybody's talking about: whatever is all down his front, until he has heard it all, and then today's event. */
  const mutterings = () => {
    const unheard = isStained(game) ? STAIN_MUTTERINGS.filter((line) => !overheard.said.includes(line)) : [];
    if (unheard.length > 0) return unheard;
    return event && (EVENT_MUTTERINGS[event] ?? null);
  };

  const tick = () => {
    if (phoneMenu.isOpen()) return;
    if (bookingSite.isOpen()) {
      bookingSite.step(STEP_SECONDS);
      return;
    }
    if (announcerBoard.isOpen()) {
      announcerBoard.step(STEP_SECONDS);
      return;
    }
    if (talk.isOpen() || meh.isOpen() || passport.isOpen() || diary.isOpen() || tubeBoard.isOpen()) return;
    if (isRinging && !visit) {
      answerAlarm();
      return;
    }
    const [missed] = missedTables(game);
    if (missed && !ride && !visit && !shift && !duty && sundaysAhead === 0) {
      const paid = chargeNoShow(game, missed);
      talk.open(noShow(missed, noShowFee(missed), paid));
      return;
    }
    const input = controls.read();
    if (ride) {
      const current = ride;
      const { sight, isOver } = stepRide(current, STEP_SECONDS);
      if (sight !== null) {
        setText(quip, RIDE_SIGHTS[sight][current.isOutbound ? "out" : "back"]);
        quipLeft = SIGHT_SECONDS;
      }
      if (isOver || input.use) current.arrive();
    } else if (duty) {
      const current = duty;
      if (input.ladle && current.player.swing === 0) sound.play("swing");
      for (const event of stepDuty(current, input, STEP_SECONDS)) handleDuty(event, current);
    } else if (shift) {
      const current = shift;
      heckle();
      for (const event of stepShift(current, input, STEP_SECONDS)) handleShift(event, current);
    } else if (visit) {
      const room = visit;
      for (const event of stepVisit(room, input, STEP_SECONDS)) handleVisit(event, room);
    } else {
      const ines = inesPlace(game);
      const here = ines ? { ...world, solids: [...world.solids, { ...ines, w: 0.8, d: 0.8 }], interactables: [...world.interactables, talkTo({ ...ines, id: INES }, game.inesMet > 2 ? "Inés" : undefined)] } : world;
      const isByRoller = game.player.x > ISLINGTON_WAKES && game.player.z < SOHO_WAKES;
      if (isByRoller && stepRoller(roller, game, STEP_SECONDS)) sayQuip("rollerBlocked");
      step(game, input, STEP_SECONDS, isByRoller ? { ...here, solids: [...here.solids, rollerBlock(roller)] } : here).forEach(handle);
      if (stepBoots(boots, game)) sayQuip("tarred");
      if (isOnHampsteadRoad(game.player)) {
        stepCrowd(hampsteadRoad, game, STEP_SECONDS);
        stepAcross(hampsteadBend, game, STEP_SECONDS);
      }
      if (isByThePark(game.player)) {
        stepCrowd(parkCrowd, game, STEP_SECONDS);
        if (!talk.isOpen()) stepZoo(zoo, game, STEP_SECONDS).forEach(handle);
      }
      if (isByKentishTown(game.player)) stepCrowd(kentishRoad, game, STEP_SECONDS, Math.random, traffic.map(isSafeToWalk));
      if (isInHarrow(game.player)) stepCrowd(harrowStreet, game, STEP_SECONDS);
      hearPhone();
      if (inesExit) inesExit = stepExit(inesExit, STEP_SECONDS);
      // They wait for him to turn up. Camden can't, or the traffic would stop for anybody left in the road.
      if (game.player.z > SOHO_WAKES) {
        const { x } = game.player;
        if (x > SOHO_SLEEPS) {
          stepCrowd(sohoCrowd, game, STEP_SECONDS, Math.random, [true, true, isStreetClear(backStreet, sohoCrowd)]);
          stepAcross(oldCompton, game, STEP_SECONDS);
        }
        if (x < OXFORD_STREET_WAKES) stepAcross(oxfordStreet, game, STEP_SECONDS);
        if (x < PORTOBELLO_WAKES) stepCrowd(portobello, game, STEP_SECONDS);
        if (!talk.isOpen() && x < BAYSWATER_WAKES) for (const road of westTraffic) stepTraffic(road, game, [], world, STEP_SECONDS).forEach(handleTraffic);
        if (!talk.isOpen()) for (const road of sohoTraffic) stepTraffic(road, game, sohoCrowd, world, STEP_SECONDS).forEach(handleTraffic);
      }
      else if (game.player.x > KINGS_CROSS_WAKES) {
        const { x } = game.player;
        if (x < KINGS_CROSS_SLEEPS) {
          stepCrowd(yorkWay, game, STEP_SECONDS);
          stepAcross(eustonRoad, game, STEP_SECONDS);
        }
        if (x > ISLINGTON_WAKES) {
          stepCrowd(upperStreet, game, STEP_SECONDS);
          stepAcross(essexRoad, game, STEP_SECONDS);
          if (hasElection && !visit && !talk.isOpen() && stepRally(rally, game.player, STEP_SECONDS)) sayQuip("chant");
        }
        if (!talk.isOpen()) for (const road of eastTraffic) stepTraffic(road, game, [], world, STEP_SECONDS).forEach(handleTraffic);
      }
      if (!visit && !talk.isOpen() && !loud && !strut) {
        // One thing at a time: not while there's a potato on the loose, and no potato while this is on.
        stepWalk(walk, game, STEP_SECONDS, Math.random, walkThings.now !== null).forEach(handle);
        ruinPhotos();
        stepWalkThings(walkThings, game, STEP_SECONDS, walk.potato !== null || walk.theft !== null || run !== null).forEach(handle);
      }
      if (!visit && !talk.isOpen() && game.player.x > TOWPATH_WAKES && game.player.z < SOHO_WAKES) {
        stepJoggers(joggers, game, world, STEP_SECONDS).forEach(handle);
        stepTowpathCyclists(towpathCyclists, game, world, STEP_SECONDS).forEach(handleTowpathCyclist);
        const glares = bounce([...joggers, ...towpathCyclists.filter(({ sunkFor }) => sunkFor === 0)], STEP_SECONDS);
        if (quipLeft === 0 && glares.some(({ x, z }) => Math.hypot(x - game.player.x, z - game.player.z) < 12)) sayQuip("glare");
      }
      stepCrowd(crowd, game, STEP_SECONDS, Math.random, traffic.map(isSafeToWalk), traffic.map((road) => canCrossHighStreet(road, traffic)));
      if (!visit && !talk.isOpen()) {
        stepPavementCyclists(cyclists, game, crowd, world, STEP_SECONDS, (road, x) => isClearAt(traffic[road], x)).forEach(handleCyclist);
      }
      if (!visit && !talk.isOpen()) {
        const people = [...crowd, ...kentishRoad, ...cyclists, ...(isOnBeat(quest) ? [quest.officer] : [])];
        for (const road of traffic) stepTraffic(road, game, people, world, STEP_SECONDS, Math.random, traffic).forEach(handleTraffic);
      }
      if (!visit && !talk.isOpen()) {
        // Even a burnt Yorkshire pudding knows not to interrupt Anita Basting.
        if (!loud && !strut) stepYorkies(life.yorkies, game, life.crumbs, world, STEP_SECONDS).forEach(handle);
        pigeonJokeIn -= STEP_SECONDS;
        if (stepPigeons(life.birds, life.crumbs, game.player, STEP_SECONDS, world.solids) > 0) {
          if (pigeonJokeIn <= 0 && quipLeft === 0 && !overheard.now && !loud) {
            pigeonJokeIn = 45;
            sayQuip("scattered");
          } else sound.play("scattered");
        }
      }
      if (loud && !talk.isOpen()) stepLoud(loud, game, STEP_SECONDS).forEach(handleLoud);
      if (strut && !talk.isOpen()) handleStrut(stepStrut(strut, game, STEP_SECONDS));
      if (run && !talk.isOpen()) stepRun(run, game, everyone(), STEP_SECONDS).forEach(handleRun);
      if (!loud) stepOverheard(overheard, everyone(), game.player, STEP_SECONDS, mutterings());
      if (!visit && !talk.isOpen()) stepQuest(quest, game, input, STEP_SECONDS, world).forEach(handle);
      if (!visit && !talk.isOpen() && event === "easter") stepEggs(game, world).forEach(handle);
    }
  };

  const frame = (now: number) => {
    // After a pause, carry on from where we were and don't try to catch up.
    const elapsed = (now - last) / 1000;
    const dt = Math.min(0.1, elapsed);
    last = now;
    for (owed += dt; owed >= STEP_SECONDS; owed -= STEP_SECONDS) tick();
    quipLeft = Math.max(0, quipLeft - dt);
    if (quipLeft === 0) setText(quip, "");
    announcementLeft = duty ? Math.max(0, announcementLeft - dt) : 0;
    find("announcement").hidden = announcementLeft === 0;
    updateHud();
    if (!talk.isOpen()) walk.isLookingUp = false;
    if (ride) renderer.drawRide(ride, dt);
    else if (duty) renderer.drawDuty(duty, dt);
    else if (shift && visit) renderer.drawShift(shift, visit.pubId, dt);
    else if (visit) renderer.drawVisit(visit, game, dt);
    else {
      watchPace(pace, elapsed);
      thinOut(crowd, pace.size, game.player);
      thinOut(sohoCrowd, pace.size, game.player);
      thinOut(oldCompton, pace.size / 2, game.player);
      thinOut(oxfordStreet, pace.size / 2, game.player);
      thinOut(portobello, pace.size * 0.6, game.player);
      thinOut(hampsteadRoad, pace.size, game.player);
      thinOut(hampsteadBend, pace.size, game.player);
      thinOut(parkCrowd, pace.size, game.player);
      thinOut(kentishRoad, pace.size, game.player);
      thinOut(harrowStreet, pace.size, game.player);
      thinOut(yorkWay, pace.size / 2, game.player);
      thinOut(eustonRoad, pace.size / 2, game.player);
      thinOut(upperStreet, pace.size / 2, game.player);
      thinOut(essexRoad, pace.size / 2, game.player);
      const marchers = (loud?.marchers ?? []).map(({ slot, ...rest }) => ({ ...rest, look: FIRST_MARCHER + slot, pauseFor: 0 }));
      // First, because they only get drawn once somebody has been made for them.
      renderer.draw({ game, quest, crowd: [...marchers, ...joggers.map((jogger, i) => ({ ...jogger, pauseFor: Math.max(jogger.pauseFor, jogger.glare?.left ?? 0), look: FIRST_JOGGER + i })), ...everyone()], isLoud: loud !== null, traffic: [...traffic, ...sohoTraffic, ...westTraffic, ...eastTraffic], cyclists, towpathCyclists, run, debate, inesExit: inesExit ?? inesStays, life, walk, walkThings, boots, roller, zoo, ringing: ringingBox(game) }, dt);
    }
    updateBubble();
    updateSound();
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
