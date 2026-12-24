import * as THREE from "three";
import type { Point } from "./camden";
import { makeCamden, makeLordGravy, makePea, makeSplat } from "./models";
import { type Game, SWING_SECONDS } from "./sim";

const CAMERA_OFFSET = new THREE.Vector3(0, 17, 12.5);
const SPLAT_SECONDS = 6;
const SKY = "#bcd9e4";

export type Renderer = {
  draw: (game: Game, dt: number) => void;
  splat: (at: Point) => void;
  jumpToPlayer: () => void;
  dispose: () => void;
};

/** Throws if the browser can't do 3D. */
export const createRenderer = (canvas: HTMLCanvasElement, calm: boolean): Renderer => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 34, 62);
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 80);
  const sun = new THREE.DirectionalLight("#fff1d6", 2.4);
  sun.position.set(-8, 16, 10);
  scene.add(new THREE.HemisphereLight("#e8f4ff", "#8a7355", 1.9), sun);

  const { town, buildings, markers } = makeCamden();
  const lord = makeLordGravy();
  scene.add(town, lord.root);
  const peas: ReturnType<typeof makePea>[] = [];
  const splats: { mesh: ReturnType<typeof makeSplat>; left: number }[] = [];

  let time = 0;
  let shouldJump = true;
  const target = new THREE.Vector3();
  const lookAt = new THREE.Vector3();

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Portrait phones are narrow, so widen the view to keep the street visible.
    camera.fov = camera.aspect < 1 ? 56 : 42;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const drawPeople = (game: Game) => {
    const { player } = game;
    lord.root.position.set(player.x, 0, player.z);
    lord.root.rotation.y = player.facing;
    lord.root.visible = player.safe === 0 || calm || Math.floor(time * 12) % 2 === 0;
    const stride = player.moving ? Math.sin(time * 14) : 0;
    lord.legs[0].position.z = stride * 0.25;
    lord.legs[1].position.z = -stride * 0.25;
    lord.body.position.y = calm ? 0 : Math.abs(stride) * 0.08;
    const swung = player.swing > 0 ? 1 - player.swing / SWING_SECONDS : 0;
    lord.arm.rotation.y = player.swing > 0 ? -1.3 + swung * 2.8 : 0;

    game.peas.forEach((pea, i) => {
      if (!peas[i]) {
        peas[i] = makePea();
        scene.add(peas[i].root);
      }
      const { root, bouncer } = peas[i];
      root.visible = pea.squashedFor === 0;
      root.position.set(pea.x, 0, pea.z);
      root.rotation.y = pea.heading;
      bouncer.position.y = Math.abs(Math.sin(time * 7 + i)) * 0.35;
    });
  };

  // A building between the camera and Lord Gravy goes see-through.
  const fadeBuildings = ({ player }: Game, dt: number) => {
    for (const { building, materials } of buildings) {
      const { x, z, w, d, h } = building;
      const behind = z - d / 2 - player.z;
      const hidden =
        Math.abs(player.x - x) < w / 2 + 0.8 &&
        behind > -0.5 &&
        behind < ((h + 1.5) * CAMERA_OFFSET.z) / CAMERA_OFFSET.y;
      for (const material of materials) {
        material.opacity = THREE.MathUtils.damp(material.opacity, hidden ? 0.3 : 1, 10, dt);
        const seeThrough = material.opacity < 0.98;
        if (material.transparent !== seeThrough) {
          material.transparent = seeThrough;
          material.needsUpdate = true;
        }
      }
    }
  };

  return {
    draw: (game, dt) => {
      time += dt;
      drawPeople(game);
      fadeBuildings(game, dt);
      for (const marker of markers) {
        // Once he's there, the name above the Talk button takes over.
        marker.visible = game.nearby?.id !== marker.name;
        marker.position.y = 2.3 + (calm ? 0 : Math.sin(time * 3) * 0.15);
      }
      for (const splat of splats) {
        splat.left = Math.max(0, splat.left - dt);
        splat.mesh.visible = splat.left > 0;
        splat.mesh.material.opacity = Math.min(1, splat.left / 2) * 0.8;
      }
      target.set(game.player.x, 1, game.player.z);
      if (shouldJump) lookAt.copy(target);
      else lookAt.lerp(target, 1 - Math.exp(-7 * dt));
      shouldJump = false;
      camera.position.copy(lookAt).add(CAMERA_OFFSET);
      camera.lookAt(lookAt);
      renderer.render(scene, camera);
    },
    splat: ({ x, z }) => {
      let splat = splats.find(({ left }) => left === 0);
      if (!splat) {
        splat = { mesh: makeSplat(), left: 0 };
        splats.push(splat);
        scene.add(splat.mesh);
      }
      splat.left = SPLAT_SECONDS;
      splat.mesh.position.set(x, 0.06, z);
      splat.mesh.scale.set(0.9 + Math.random() * 0.4, 1, 0.7 + Math.random() * 0.4);
    },
    jumpToPlayer: () => {
      shouldJump = true;
    },
    dispose: () => {
      observer.disconnect();
      renderer.dispose();
    },
  };
};
