// The long table outside The Wrong Order, and the people waiting at it.
import * as THREE from "three";
import { DINERS, DINING_TABLE, WAITER } from "./camden";
import { DISHES, type Dish, type MixUp } from "./mix-up";
import { ball, box, paint, part } from "./models";
import { DINER_PEOPLE, WAITER_LOOK } from "./people";
import { makePerson } from "./person-model";

const MEAT: Record<Dish, string> = { beef: "#6b2f1f", lamb: "#c77b74", chicken: "#e0a552", "nut roast": "#8a7a3a" };
const TABLE_TOP = 0.95;

const makePlate = (dish: Dish) => {
  const root = new THREE.Group();
  root.add(
    part(new THREE.CylinderGeometry(0.46, 0.38, 0.07, 14), paint("#f7f3ea"), [0, 0.04, 0]),
    // Each is a different shape as well as a different colour.
    dish === "chicken"
      ? part(ball, paint(MEAT[dish]), [-0.12, 0.2, 0], [0.22, 0.17, 0.17])
      : part(box, paint(MEAT[dish]), [-0.12, 0.15, 0], dish === "nut roast" ? [0.24, 0.24, 0.34] : [0.32, 0.12, 0.3]),
    part(ball, paint("#d99a3c"), [0.18, 0.17, -0.1], [0.16, 0.13, 0.16]),
    part(ball, paint("#4f8a35"), [0.16, 0.13, 0.18], [0.1, 0.08, 0.1])
  );
  return root;
};

export const makeMixUp = () => {
  const root = new THREE.Group();
  const { x, z, w } = DINING_TABLE;
  const front = z + DINING_TABLE.d / 2;
  root.add(
    part(box, paint("#f4efe4"), [x, TABLE_TOP - 0.04, front - 0.45], [w, 0.08, 0.9]),
    part(box, paint("#7a4a2a"), [x, 0.45, front - 0.45], [w - 0.3, 0.86, 0.6])
  );
  const { root: waiter } = makePerson(WAITER_LOOK);
  waiter.position.set(WAITER.x, 0, WAITER.z);
  root.add(waiter);
  const plates = DINERS.map((diner, seat) => {
    const { root: person } = makePerson(DINER_PEOPLE[seat]);
    person.position.set(diner.x, 0, front - 1.4);
    root.add(person);
    return DISHES.map((dish) => {
      const plate = makePlate(dish);
      plate.position.set(diner.x, TABLE_TOP, front - 0.45);
      root.add(plate);
      return { dish, plate };
    });
  });

  const draw = ({ stage, served }: MixUp, time: number, calm: boolean) => {
    plates.forEach((choices, seat) => {
      for (const { dish, plate } of choices) plate.visible = served[seat] === dish;
    });
    // Panicking.
    waiter.rotation.y = calm || stage === "done" ? 0 : Math.sin(time * 5) * 0.5;
  };
  return { root, draw };
};
