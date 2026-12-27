// The Union Jack beanie: on the stall outside Oxford Circus, on the man who sells them and, for £5, on Lord Gravy.
import { ball, type Vec } from "./models";
import { makeMesh, type Piece, tube } from "./person-model";

const [BLUE, WHITE, RED] = ["#24408a", "#f7f5ee", "#d0202a"];
/** Each stripe is a flat ball, slightly bigger than the hat, so that only its edge shows. */
const STRIPES: [colour: string, thick: number, bigger: number, turns: number[]][] = [
  [WHITE, 0.09, 1.02, [Math.PI / 4, -Math.PI / 4]],
  [WHITE, 0.17, 1.04, [0, Math.PI / 2]],
  [RED, 0.09, 1.07, [0, Math.PI / 2]],
];

/** How big is how far it is from the middle to the edge. */
export const makeBeanie = ([x, y, z]: Vec, big = 0.5): Piece[] => {
  const tall = big * 0.76;
  return [
    makeMesh(ball, BLUE, [x, y, z], [big, tall, big]),
    ...STRIPES.flatMap(([colour, thick, bigger, turns]) =>
      turns.map((turn) => {
        const stripe = makeMesh(ball, colour, [x, y, z], [thick * big * 2, tall * bigger, big * bigger]);
        stripe.rotation.y = turn;
        return stripe;
      })
    ),
    makeMesh(tube(1, 1), RED, [x, y - big * 0.08, z], [big * 1.06, big * 0.36, big * 1.06]),
    makeMesh(ball, WHITE, [x, y + tall + big * 0.16, z], [big * 0.32, big * 0.32, big * 0.32]),
  ];
};
