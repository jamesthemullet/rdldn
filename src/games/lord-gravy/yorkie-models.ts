// The burnt Yorkshire puddings, the gravy they slip in, their crumbs, the pigeons that eat them, and the roof.
import * as THREE from "three";
import { heightAt } from "./camden";
import { ball, box, paint, part, shadow } from "./models";
import { ROOFER_LOOK } from "./people";
import { makePerson } from "./person-model";
import { type Bird, type Crumb, heightOf } from "./pigeons";
import { DISTRICTS } from "./soho";
import { ROOFER, SPILL_RADIUS, SPILLS, TILES_NEEDED, type Yorkie } from "./yorkies";

const disc = new THREE.CylinderGeometry(1, 1, 1, 14);
const white = paint("#ffffff");
const black = paint("#160d08");

/** From the middle of the bottom, up the outside, over the rim and down into the hollow: how far out, how high, and how well done. */
const PROFILE: [number, number, string][] = [
  [0.01, 0, "#b06f2c"],
  [0.5, 0, "#c98838"],
  [0.7, 0.16, "#eab057"],
  [0.8, 0.42, "#e0a046"],
  [1.02, 0.66, "#cf8630"],
  [1.12, 0.86, "#b56a22"],
  [1, 1.04, "#a4581a"],
  [0.78, 0.98, "#c47a2c"],
  [0.62, 0.66, "#e2a448"],
  [0.42, 0.42, "#f2c878"],
  [0.01, 0.38, "#f7d48c"],
];
const SIDES = 18;
const BURNT = new THREE.Color("#1c100a");
/** Puffed up, and never evenly. */
const pudding = (() => {
  const shape = new THREE.LatheGeometry(PROFILE.map(([out, up]) => new THREE.Vector2(out, up)), SIDES);
  const { position } = shape.attributes;
  const colours = new Float32Array(position.count * 3);
  const colour = new THREE.Color();
  for (let i = 0; i < position.count; i += 1) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const turn = Math.atan2(x, z);
    const puff = Math.sin(turn * 3 + 0.6) * 0.17 + Math.sin(turn * 5) * 0.12;
    const out = 1 + puff * 0.55 * y;
    position.setXYZ(i, x * out, y * (1 + puff), z * out);
    // Burnt wherever it has risen the most.
    const char = y > 0.6 && Math.hypot(x, z) > 0.7 ? Math.min(1, Math.max(0, puff * 4 + 0.15)) : 0;
    colour.set(PROFILE[i % PROFILE.length][2]).lerp(BURNT, char).toArray(colours, i * 3);
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  return shape;
})();
const crispy = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
/** What gravy does to it. */
const SOGGY = "#b98a68";
/** Half its height, which is what it tumbles around. */
const MIDDLE = 0.55;

const makeYorkie = () => {
  const root = new THREE.Group();
  const tumbler = new THREE.Group();
  const skin = crispy();
  const face = new THREE.Group();
  for (const side of [-1, 1]) {
    const brow = part(box, black, [side * 0.24, 0.3, 0.1], [0.36, 0.1, 0.1]);
    brow.rotation.z = side * 0.5;
    face.add(part(ball, white, [side * 0.23, 0.06, 0], [0.19, 0.21, 0.14]), part(ball, black, [side * 0.2, 0.06, 0.12], [0.09, 0.11, 0.07]), brow);
  }
  // Up on the rim, like a frog, so they can be seen from above.
  face.position.set(0, 1.12 - MIDDLE, 0.92);
  tumbler.add(part(pudding, skin, [0, -MIDDLE, 0]), face);
  const haze = new THREE.MeshLambertMaterial({ color: "#4a4a4a", transparent: true, opacity: 0.45 });
  const smoke = [0, 1, 2].map(() => part(ball, haze, [0, 0, 0]));
  root.add(shadow(0.9), tumbler, ...smoke);
  return { root, tumbler, skin, smoke, rolled: 0, x: 0, z: 0 };
};

const instanced = (geometry: THREE.BufferGeometry, color: string, count: number) => {
  const mesh = new THREE.InstancedMesh(geometry, paint(color), count);
  // They move about, so where they started says nothing about whether they can be seen.
  mesh.frustumCulled = false;
  return mesh;
};

const MOST_CRUMBS = 40;
/** One draw call for each part of a pigeon, however many there are. */
const makeFlock = (count: number) => {
  const root = new THREE.Group();
  const parts = {
    body: instanced(ball, "#8d95a1", count),
    neck: instanced(ball, "#3f7a6a", count),
    head: instanced(ball, "#5c6470", count),
    beak: instanced(box, "#e0a030", count),
    tail: instanced(box, "#4a505a", count),
    wings: instanced(box, "#b4bac4", count * 2),
  };
  root.add(...Object.values(parts));
  const bird = new THREE.Object3D();
  const piece = new THREE.Object3D();
  bird.add(piece);
  const put = (mesh: THREE.InstancedMesh, i: number, at: [number, number, number], size: [number, number, number], tilt = 0) => {
    piece.position.set(...at);
    piece.scale.set(...size);
    piece.rotation.set(0, 0, tilt);
    piece.updateMatrix();
    mesh.setMatrixAt(i, piece.matrix.premultiply(bird.matrix));
  };
  const draw = (birds: Bird[], time: number, calm: boolean, isInView: (at: { x: number; z: number }) => boolean) => {
    let shown = 0;
    for (const [i, each] of birds.entries()) {
      if (!isInView(each)) continue;
      const up = heightOf(each);
      const isFlying = each.flying > 0;
      const isPecking = !isFlying && each.pause > 0 && !calm && Math.sin(time * 5 + i * 1.7) > 0.3;
      bird.position.set(each.x, heightAt(each) + up * 3, each.z);
      bird.rotation.set(0, each.heading, 0);
      bird.scale.setScalar(1.25);
      bird.updateMatrix();
      // Walking pigeons lead with the head.
      const nod = isPecking || isFlying || calm || each.pause > 0 ? 0 : Math.sin(time * 14 + i) * 0.05;
      put(parts.body, shown, [0, 0.24, 0], [0.16, 0.15, 0.26]);
      put(parts.neck, shown, isPecking ? [0, 0.24, 0.24] : [0, 0.38, 0.17 + nod], [0.09, 0.12, 0.09]);
      put(parts.head, shown, isPecking ? [0, 0.14, 0.32] : [0, 0.5, 0.2 + nod], [0.085, 0.085, 0.1]);
      put(parts.beak, shown, isPecking ? [0, 0.06, 0.38] : [0, 0.49, 0.32 + nod], [0.03, 0.03, 0.08]);
      put(parts.tail, shown, [0, 0.24, -0.3], [0.14, 0.04, 0.2]);
      const flap = isFlying ? (calm ? 0.3 : Math.sin(time * 32 + i) * 0.9) : 0;
      for (const side of [-1, 1]) {
        const isOut = isFlying ? ([side * 0.33, 0.32 + flap * 0.18, 0] as const) : ([side * 0.15, 0.27, -0.04] as const);
        put(parts.wings, shown * 2 + (side === 1 ? 1 : 0), [...isOut], isFlying ? [0.46, 0.03, 0.24] : [0.04, 0.16, 0.34], side * flap);
      }
      shown += 1;
    }
    for (const [name, mesh] of Object.entries(parts)) {
      mesh.count = name === "wings" ? shown * 2 : shown;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  return { root, draw };
};

/** His house, with a ladder up it, and a tile on the roof for each one he has bought. */
const makeRoof = () => {
  const root = new THREE.Group();
  const house = DISTRICTS.flatMap(({ buildings }) => buildings).find(({ x, z, w, d }) => Math.abs(ROOFER.x - x) < w / 2 && ROOFER.z - z - d / 2 > 0 && ROOFER.z - z - d / 2 < 3);
  if (!house) return { root, tiles: [] };
  const wood = paint("#c49a5a");
  const front = house.z + house.d / 2 + 0.35;
  const at = ROOFER.x + 1.6;
  const rungs = Array.from({ length: Math.floor(house.h / 0.6) }, (_, i) => part(box, wood, [at, 0.5 + i * 0.6, front], [0.7, 0.08, 0.08]));
  root.add(...[-0.35, 0.35].map((side) => part(box, wood, [at + side, house.h / 2 + 0.3, front], [0.1, house.h + 0.6, 0.1])), ...rungs);
  const skin = crispy();
  const tiles = Array.from({ length: TILES_NEEDED }, (_, i) => {
    const tile = part(pudding, skin, [0, 0, 0], [0.85, 0.7, 0.85]);
    tile.rotation.y = i * 1.3;
    tile.position.set(house.x - house.w / 2 + 1.4 + (i % 6) * 2, house.h + 0.12, house.z + 2.6 - Math.floor(i / 6) * 1.9);
    root.add(tile);
    return tile;
  });
  return { root, tiles };
};

export type StreetLife = { yorkies: Yorkie[]; crumbs: Crumb[]; birds: Bird[] };
export const makeStreetLife = (birdCount: number) => {
  const root = new THREE.Group();
  const gravy = new THREE.MeshLambertMaterial({ color: "#5b2c12" });
  const spills = SPILLS.map(({ x, z }) => {
    const spill = new THREE.Group();
    spill.position.set(x, 0, z);
    spill.add(part(disc, gravy, [0, 0.08, 0], [SPILL_RADIUS, 0.04, SPILL_RADIUS]), part(disc, gravy, [0.9, 0.075, 0.7], [0.6, 0.04, 0.5]), part(disc, gravy, [-1, 0.07, -0.5], [0.5, 0.04, 0.6]));
    return spill;
  });
  const flock = makeFlock(birdCount);
  const roof = makeRoof();
  const roofer = makePerson(ROOFER_LOOK).root;
  roofer.position.set(ROOFER.x, 0, ROOFER.z);
  const bits = instanced(box, "#7a5228", MOST_CRUMBS);
  const bit = new THREE.Object3D();
  const models: ReturnType<typeof makeYorkie>[] = [];
  root.add(...spills, flock.root, roof.root, roofer, bits);

  const draw = ({ yorkies, crumbs, birds }: StreetLife, tilesSold: number, time: number, calm: boolean, isInView: (at: { x: number; z: number }) => boolean) => {
    roofer.visible = isInView(ROOFER);
    roof.root.visible = roofer.visible;
    for (const spill of spills) spill.visible = isInView(spill.position);
    yorkies.forEach((yorkie, i) => {
      if (!models[i]) {
        models[i] = makeYorkie();
        root.add(models[i].root);
      }
      const model = models[i];
      const isSoggy = yorkie.soggyFor > 0;
      model.root.visible = yorkie.goneFor === 0 && isInView(yorkie);
      model.rolled += Math.hypot(yorkie.x - model.x, yorkie.z - model.z);
      Object.assign(model, { x: yorkie.x, z: yorkie.z });
      if (yorkie.mode === "aiming") model.rolled = 0;
      const shiver = yorkie.mode === "aiming" && !calm ? Math.sin(time * 45) * 0.07 : 0;
      model.root.position.set(yorkie.x + shiver, 0, yorkie.z);
      model.root.rotation.y = yorkie.heading;
      const isTumbling = yorkie.mode === "charging";
      // Head over heels when it charges, and the right way up for everything else.
      model.tumbler.rotation.x = isTumbling ? model.rolled / 0.9 : 0;
      model.tumbler.scale.y = isSoggy ? 0.55 : 1;
      const hop = isTumbling || isSoggy || calm ? 0 : Math.abs(Math.sin(model.rolled * 3)) * 0.2;
      model.tumbler.position.y = (isTumbling ? 1 : isSoggy ? MIDDLE * 0.55 : MIDDLE) + hop + 0.04;
      model.skin.color.set(isSoggy ? SOGGY : "#ffffff");
      model.smoke.forEach((puff, j) => {
        const age = calm ? j / 3 : (time * (yorkie.mode === "resting" ? 0.5 : 1.1) + j / 3) % 1;
        puff.visible = !isSoggy;
        puff.position.set(Math.sin(j * 2 + time) * 0.15, 1.2 + age * 1.6, -age * 0.5);
        puff.scale.setScalar(0.14 + age * 0.3);
      });
    });
    bits.count = crumbs.length;
    crumbs.forEach(({ x, z }, i) => {
      bit.position.set(x, 0.12, z);
      bit.rotation.y = i;
      bit.scale.set(0.2, 0.12, 0.16);
      bit.updateMatrix();
      bits.setMatrixAt(i, bit.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;
    flock.draw(birds, time, calm, isInView);
    roof.tiles.forEach((tile, i) => {
      tile.visible = i < tilesSold;
    });
  };
  return { root, draw };
};
