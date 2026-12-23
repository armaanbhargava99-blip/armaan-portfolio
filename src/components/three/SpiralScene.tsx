"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { clamp } from "@/lib/utils";

/* ---------- Spiral definition: every dimension derives from these ---------- */
export const SPIRAL = {
  /** Distance from the pillar's axis to the centre of each card. */
  radius: 2.6,
  /** Angle between consecutive cards (rad): seven cards to a full turn. */
  dTheta: 0.9,
  /** Vertical rise per card. */
  rise: 0.9,
  /** Card size (16:9, matching the snapshots). */
  cardW: 2.4,
  cardH: 1.35,
  /** Scale of every card that is not selected. */
  rest: 0.9,
  /** How far the selected card slides out along its arm, toward the viewer. */
  lift: 0.5,
  /** The central pillar: radius, and how far it runs past the first and last card. */
  pillar: 0.3,
  over: 2,
} as const;

const PAL = {
  bg: "#f4f1ea",
  stone: "#f0ebe1",
  arm: "#52615a",
  edgeRest: new THREE.Color("#c9c2b4"),
  edgeActive: new THREE.Color("#29332e"),
};

/** The colour side of a card: the case's own palette. */
export interface CardScheme {
  bg: string;
  accent: string;
  /** Four supporting colours, top to bottom. */
  swatches: [string, string, string, string];
}

/** Paints a card's colour side: a field of the case's accent beside a column of its other colours. */
function schemeTexture(s: CardScheme, aniso: number) {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 288;
  const x = cv.getContext("2d");
  if (x) {
    const pad = 20;
    const gap = 7;
    const field = 280;
    x.fillStyle = s.bg;
    x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = s.accent;
    x.fillRect(pad, pad, field, cv.height - 2 * pad);
    const cx = pad + field + gap;
    const cw = cv.width - cx - pad;
    const ch = (cv.height - 2 * pad - gap * 3) / 4;
    s.swatches.forEach((c, i) => {
      x.fillStyle = c;
      x.fillRect(cx, pad + i * (ch + gap), cw, ch);
    });
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

const smooth = (x: number) => x * x * (3 - 2 * x);

export interface SpiralSceneProps {
  /** Snapshot image per card, bottom to top. */
  images: string[];
  /** Colour side per card, same order. */
  schemes: CardScheme[];
  /** Shared fractional active index: written by scroll / keys, read every frame here. */
  target: React.MutableRefObject<number>;
  onSelect: (i: number) => void;
  onOpen: (i: number) => void;
  /** Hovered card (null when none) and whether it is the selected one. */
  onHover?: (i: number | null, selected: boolean) => void;
  onReady: (invalidate: () => void) => void;
  visible: boolean;
  reduced: boolean;
  lowPower: boolean;
}

function Spiral({ images, schemes, target, onSelect, onOpen, onHover, onReady, visible, reduced, lowPower }: SpiralSceneProps) {
  const count = images.length;
  const root = useRef<THREE.Group>(null);
  const cards = useRef<(THREE.Group | null)[]>([]);
  const arms = useRef<(THREE.Mesh | null)[]>([]);
  const cur = useRef(target.current);
  const pointer = useRef({ x: 0, y: 0 });
  const drift = useRef({ x: 0, y: 0 });
  const hover = useRef(-1);
  /** Eased hover amount per card. */
  const hv = useRef<number[]>([]);
  const { invalidate, camera, size, gl } = useThree();
  const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());

  /* snapshot side: loaded once, uploaded as soon as each arrives so no card stalls a frame later */
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    return images.map((src) => {
      const t = loader.load(src, (tex) => {
        gl.initTexture(tex);
        invalidate();
      });
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = aniso;
      return t;
    });
  }, [images, gl, invalidate, aniso]);
  /* colour side: painted locally and uploaded straight away, before any card turns to show it */
  const schemeMaps = useMemo(
    () =>
      schemes.map((s) => {
        const t = schemeTexture(s, aniso);
        gl.initTexture(t);
        return t;
      }),
    [schemes, aniso, gl],
  );

  const cardGeo = useMemo(() => new THREE.PlaneGeometry(SPIRAL.cardW, SPIRAL.cardH), []);
  const frameGeo = useMemo(() => new THREE.PlaneGeometry(SPIRAL.cardW + 0.03, SPIRAL.cardH + 0.03), []);
  // A unit arm along +x, starting at the origin: positioned at the pillar and stretched to each card.
  const armGeo = useMemo(() => new THREE.CylinderGeometry(0.014, 0.014, 1, 6).rotateZ(Math.PI / 2).translate(0.5, 0, 0), []);
  const fronts = useMemo(() => textures.map((map) => new THREE.MeshBasicMaterial({ map, toneMapped: false })), [textures]);
  const backs = useMemo(() => schemeMaps.map((map) => new THREE.MeshBasicMaterial({ map, toneMapped: false })), [schemeMaps]);
  const frames = useMemo(
    () =>
      images.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: PAL.edgeRest.clone(),
            side: THREE.DoubleSide,
            toneMapped: false,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
      ),
    [images],
  );
  const stoneMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PAL.stone, roughness: 0.92, metalness: 0 }), []);
  const armMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PAL.arm, roughness: 0.6, metalness: 0.1 }), []);

  const top = (count - 1) * SPIRAL.rise;
  const shaftH = top + 2 * SPIRAL.over;

  useEffect(() => {
    onReady(invalidate);
    const mv = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      invalidate();
    };
    if (!reduced && !lowPower) window.addEventListener("pointermove", mv, { passive: true });
    return () => window.removeEventListener("pointermove", mv);
  }, [invalidate, onReady, reduced, lowPower]);
  useEffect(() => {
    if (visible) invalidate();
  }, [visible, invalidate]);
  useEffect(
    () => () => {
      [cardGeo, frameGeo, armGeo].forEach((g) => g.dispose());
      [...fronts, ...backs, ...frames, stoneMat, armMat].forEach((m) => m.dispose());
      [...textures, ...schemeMaps].forEach((t) => t.dispose());
      document.body.style.cursor = "";
    },
    [cardGeo, frameGeo, armGeo, fronts, backs, frames, stoneMat, armMat, textures, schemeMaps],
  );

  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    // Critically damped follow of the shared progress value: smooth, reversible, never overshoots.
    // Kept under reduced motion too (a touch quicker), so the spiral glides instead of jumping.
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * (reduced ? 8 : 6));
    cur.current += (target.current - cur.current) * k;
    const moving = Math.abs(target.current - cur.current) > 0.0004;
    if (!moving) cur.current = target.current;
    const c = cur.current;

    // The spiral turns round its pillar so the selected card faces the camera; the camera rides
    // up with it, so scrolling down moves the spiral down and scrolling up moves it up.
    g.rotation.y = -Math.PI / 2 - c * SPIRAL.dTheta;
    const h = c * SPIRAL.rise;
    const d = drift.current;
    const px = reduced || lowPower ? 0 : pointer.current.x;
    const py = reduced || lowPower ? 0 : pointer.current.y;
    d.x += (px * 0.45 - d.x) * 0.07;
    d.y += (py * 0.3 - d.y) * 0.07;

    // Fit, centred on the pillar. Wide canvas: the selected card takes about 46% of the width and
    // the whole turn stays in view. Narrow canvas: the card takes most of the width.
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 30;
    const aspect = size.width / Math.max(1, size.height);
    const tanH = Math.tan(((fov / 2) * Math.PI) / 180);
    const front = SPIRAL.radius + SPIRAL.lift;
    const share = clamp(0.7 - ((size.width - 400) * 0.24) / 300, 0.46, 0.7);
    let dist = Math.max(SPIRAL.cardW / share / 2 / (tanH * aspect), SPIRAL.cardH / 0.42 / 2 / tanH);
    if (size.width >= 460) dist = Math.max(dist, 3 / (tanH * aspect) - (front - 1.6));
    camera.position.set(d.x, h + dist * 0.12 - d.y, front + dist);
    look.set(d.x * 0.3, h, front);
    camera.lookAt(look);
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) {
      fog.near = dist + 1;
      fog.far = dist + 2 * SPIRAL.radius + 8;
    }

    let hovering = false;
    for (let i = 0; i < count; i++) {
      const dd = Math.abs(i - c);
      const e = smooth(clamp(1 - dd, 0, 1)); // 1 on the selected card, easing to 0 one card away
      const hTo = hover.current === i && dd > 0.5 ? 1 : 0;
      const hNow = hv.current[i] ?? 0;
      const hNext = Math.abs(hTo - hNow) < 0.002 ? hTo : hNow + (hTo - hNow) * k;
      hv.current[i] = hNext;
      if (hNext !== hTo) hovering = true;
      const a = i * SPIRAL.dTheta;
      const r = SPIRAL.radius + e * SPIRAL.lift + hNext * 0.18;
      const node = cards.current[i];
      if (node) {
        node.position.set(Math.cos(a) * r, i * SPIRAL.rise, -Math.sin(a) * r);
        node.scale.setScalar(SPIRAL.rest + (1 - SPIRAL.rest) * e + hNext * 0.03);
      }
      const arm = arms.current[i];
      if (arm) arm.scale.x = Math.max(0.01, r - SPIRAL.pillar);
      frames[i].color.lerpColors(PAL.edgeRest, PAL.edgeActive, e);
    }
    const drifting = Math.abs(px * 0.45 - d.x) + Math.abs(py * 0.3 - d.y) > 0.002;
    if (moving || drifting || hovering) invalidate();
  });

  return (
    <>
      {/* the pillar: base, shaft and cap; it is round, so it never needs to turn */}
      <mesh position={[0, top / 2, 0]} material={stoneMat}>
        <cylinderGeometry args={[SPIRAL.pillar, SPIRAL.pillar, shaftH, 48]} />
      </mesh>
      <mesh position={[0, -SPIRAL.over, 0]} material={stoneMat}>
        <cylinderGeometry args={[SPIRAL.pillar * 1.45, SPIRAL.pillar * 1.55, 0.22, 48]} />
      </mesh>
      <mesh position={[0, top + SPIRAL.over, 0]} material={stoneMat}>
        <cylinderGeometry args={[SPIRAL.pillar * 1.45, SPIRAL.pillar * 1.3, 0.16, 48]} />
      </mesh>
      <group ref={root}>
        {images.map((src, i) => (
          <group key={src}>
            <mesh
              ref={(el) => {
                arms.current[i] = el;
              }}
              geometry={armGeo}
              material={armMat}
              position={[Math.cos(i * SPIRAL.dTheta) * SPIRAL.pillar, i * SPIRAL.rise, -Math.sin(i * SPIRAL.dTheta) * SPIRAL.pillar]}
              rotation={[0, i * SPIRAL.dTheta, 0]}
            />
            <group
              ref={(el) => {
                cards.current[i] = el;
              }}
              rotation={[0, i * SPIRAL.dTheta + Math.PI / 2, 0]}
              onClick={(e) => {
                e.stopPropagation();
                if (Math.abs(i - target.current) < 0.5) onOpen(i);
                else onSelect(i);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                hover.current = i;
                document.body.style.cursor = "pointer";
                onHover?.(i, Math.abs(i - target.current) < 0.5);
                invalidate();
              }}
              onPointerOut={() => {
                if (hover.current === i) {
                  hover.current = -1;
                  onHover?.(null, false);
                }
                document.body.style.cursor = "";
                invalidate();
              }}
            >
              <mesh geometry={frameGeo} material={frames[i]} />
              {/* snapshot faces out from the pillar; the colour side faces in */}
              <mesh geometry={cardGeo} material={fronts[i]} position-z={0.003} />
              <mesh geometry={cardGeo} material={backs[i]} position-z={-0.003} rotation-y={Math.PI} />
            </group>
          </group>
        ))}
      </group>
    </>
  );
}

export default function SpiralScene(props: SpiralSceneProps) {
  const { lowPower, visible } = props;
  const [dpr, setDpr] = useState<[number, number]>(lowPower ? [1, 1.75] : [1, 2]);
  return (
    <Canvas
      frameloop={visible ? "demand" : "never"}
      dpr={dpr}
      camera={{ fov: 30, position: [0, 1, 13], near: 0.3, far: 90 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.NeutralToneMapping;
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr([0.9, 1.25])} />
      <fog attach="fog" args={[PAL.bg, 9, 22]} />
      <hemisphereLight args={["#fffaf0", "#e3dccf", 1.7]} />
      <directionalLight position={[-5, 8, 7]} intensity={1.1} color="#fff6ea" />
      <Spiral {...props} />
    </Canvas>
  );
}
