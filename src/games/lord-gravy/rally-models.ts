// Eleven teenagers, a brass band and a man waiting for a bus.
import * as THREE from "three";
import type { Point } from "./camden";
import { CORNCOBYN } from "./islington";
import { ball, box, makeSign, paint, part } from "./models";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";
import { makePerson } from "./person-model";
import { BAND, BUS_MAN, TEENAGERS } from "./rally";

const SKINS = Object.values(SKIN);
const HAIRS = Object.values(HAIR);
const TOPS = ["#d2372f", "#f4efe4", "#26262c", "#d2372f", "#e8c23a"];
const STYLES = ["long", "short", "bun", "braids", "bob"] as const;
const teenager = (i: number): Person =>
  passerBy(SKINS[(i * 5 + 2) % SKINS.length], [STYLES[i % STYLES.length], HAIRS[(i * 3) % 4]], TOPS[(i * 2) % TOPS.length], i % 2 === 0 ? DENIM : BLACK, { height: 0.86 + (i % 4) * 0.03, build: 0.88, holds: i % 3 === 0 ? "placard" : i % 3 === 1 ? "phone" : undefined });

const BRASS = paint("#e0b030");
const bell = new THREE.ConeGeometry(1, 1, 12, 1, true).rotateX(-Math.PI / 2);
/** A trumpet, a trombone and a very big drum. */
const INSTRUMENTS = [
  () => [part(box, BRASS, [0, 1.25, 0.6], [0.07, 0.07, 0.6]), part(bell, BRASS, [0, 1.25, 0.95], [0.17, 0.17, 0.26])],
  () => [part(box, BRASS, [-0.06, 1.22, 0.75], [0.05, 0.05, 0.95]), part(box, BRASS, [0.08, 1.1, 0.85], [0.05, 0.05, 0.8]), part(bell, BRASS, [-0.06, 1.22, 1.3], [0.22, 0.22, 0.3])],
  () => [part(new THREE.CylinderGeometry(0.48, 0.48, 0.4, 16).rotateX(Math.PI / 2), paint("#d2372f"), [0, 0.85, 0.6]), part(new THREE.CylinderGeometry(0.44, 0.44, 0.42, 16).rotateX(Math.PI / 2), paint("#f4efe4"), [0, 0.85, 0.6]), part(ball, paint("#8a5a30"), [0.42, 1.15, 0.7], [0.1, 0.1, 0.1])],
];

export const makeRally = () => {
  const root = new THREE.Group();
  const stand = (look: Person, { x, z }: Point, facing?: number) => {
    const { root: person } = makePerson(look);
    person.position.set(x, 0, z);
    person.rotation.y = facing ?? Math.atan2(CORNCOBYN.x - x, CORNCOBYN.z - z);
    root.add(person);
    return person;
  };
  const fans = TEENAGERS.map((at, i) => stand(teenager(i), at));
  const band = BAND.map((at, i) => {
    const player = stand(passerBy(SKINS[(i * 2 + 1) % SKINS.length], ["short", HAIRS[i]], "#7a1f2a", BLACK, { headwear: { style: "cap", colour: "#7a1f2a" }, old: i === 1, beard: i === 2 }), at, 0);
    player.add(...INSTRUMENTS[i]());
    return player;
  });
  // Facing the other way, looking for the 38.
  stand(passerBy(SKIN.light, ["bald", HAIR.grey], "#8a8d74", "#5a5046", { glasses: true, old: true, holds: "phone", kit: ["backpack"] }), BUS_MAN, -Math.PI / 2);
  const poles = [-3.6, 3.6].map((along) => part(box, paint("#8a5a30"), [337.6 + along, 0.8, 31.9], [0.12, 1.6, 0.12]));
  const banner = makeSign("For the many, not the peas", 7.4);
  // Low down, or it hides the back row.
  banner.position.set(337.6, 1.05, 32);
  root.add(...poles, banner);

  const draw = (time: number, calm: boolean) => {
    fans.forEach((fan, i) => {
      fan.position.y = calm ? 0 : Math.abs(Math.sin(time * 5 + (i % 3) * 0.5)) * 0.28;
    });
    band.forEach((player, i) => {
      player.rotation.z = calm ? 0 : Math.sin(time * 4 + i) * 0.08;
    });
  };
  return { root, draw };
};
