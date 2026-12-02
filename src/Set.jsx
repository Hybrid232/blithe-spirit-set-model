import { createContext, useContext, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { INFO } from './data.js'

const shade = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString()

export const SetCtx = createContext(null)
const PI = Math.PI
const BRASS = { metalness: 0.85, roughness: 0.3 }

function B({ p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c, m = {} }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.75} {...m} />
    </mesh>
  )
}

function Cyl({ p = [0, 0, 0], r = [0, 0, 0], a, c, m = {} }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={a} />
      <meshStandardMaterial color={c} roughness={0.7} side={THREE.DoubleSide} {...m} />
    </mesh>
  )
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const snap = v => Math.round(v * 20) / 20

function Pick({ id, position = [0, 0, 0], rotation = [0, 0, 0], label = 1.2, labelAt, ring = 0.6, children }) {
  const { selected, setSelected, labels, plan, overlay, colors: P, arrange, layout, moveItem } = useContext(SetCtx)
  const text = plan ? INFO[id][2] : INFO[id][0]
  const on = selected === id
  const L = layout[id]
  const movable = arrange && !!L
  const drag = useRef(null)
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const pos = L ? [L.x, position[1], L.z] : position
  const rot = L ? [0, L.ry, 0] : rotation

  const down = e => {
    if (!movable) return
    e.stopPropagation()
    setSelected(id)
    if (!e.ray.intersectPlane(plane, hit)) return
    drag.current = { dx: hit.x - L.x, dz: hit.z - L.z }
    e.target.setPointerCapture(e.pointerId)
    document.body.style.cursor = 'grabbing'
  }
  const move = e => {
    if (!drag.current) return
    e.stopPropagation()
    if (!e.ray.intersectPlane(plane, hit)) return
    moveItem(id, { x: snap(clamp(hit.x - drag.current.dx, -4.6, 4.6)), z: snap(clamp(hit.z - drag.current.dz, -2.6, 3.4)) })
  }
  const up = e => {
    if (!drag.current) return
    drag.current = null
    try { e.target.releasePointerCapture(e.pointerId) } catch (err) {}
    document.body.style.cursor = movable ? 'grab' : ''
  }

  return (
    <group position={pos} rotation={rot}>
      <group
        onClick={e => { e.stopPropagation(); setSelected(id) }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerOver={e => { e.stopPropagation(); document.body.style.cursor = movable ? 'grab' : 'pointer' }}
        onPointerOut={() => { if (!drag.current) document.body.style.cursor = '' }}
      >
        {children}
      </group>
      {on && (
        <mesh rotation-x={-PI / 2} position-y={0.015}>
          <ringGeometry args={[ring, ring + 0.06, 56]} />
          <meshBasicMaterial color={movable ? '#ffffff' : P.brass} />
        </mesh>
      )}
      {labels && label != null && text && (
        <Html position={labelAt || [0, label, 0]} center zIndexRange={[20, 0]} portal={overlay}>
          <button className={'tag' + (on ? ' on' : '')} onClick={() => setSelected(id)}>{text}</button>
        </Html>
      )}
    </group>
  )
}

function Wall() {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="wall" position={[-1.4, 0, -3]} label={3.0} ring={0.3}>
      <B p={[1.4, 1.6, -0.08]} s={[8.4, 3.2, 0.15]} c={P.emerald} />
      <B p={[1.4, 0.5, 0.01]} s={[8.4, 1, 0.04]} c={P.panel} />
      <B p={[1.4, 1.02, 0.04]} s={[8.4, 0.05, 0.05]} c={P.brass} m={BRASS} />
      <B p={[1.4, 2.62, 0.02]} s={[8.4, 0.05, 0.05]} c={P.brass} m={BRASS} />
      <B p={[1.4, 3.18, 0.02]} s={[8.4, 0.08, 0.08]} c={P.brass} m={BRASS} />
    </Pick>
  )
}

function Windows() {
  const P = useContext(SetCtx).colors
  const bars = [-0.7, 0, 0.7]
  const rails = [0.02, 0.85, 1.7, 2.48]
  return (
    <Pick id="windows" position={[-2.8, 0, -2.94]} label={3.2} ring={0.75}>
      <B p={[0, 1.25, -0.05]} s={[1.4, 2.5, 0.02]} c="#1d3527" m={{ emissive: '#2f5a44', emissiveIntensity: 0.35 }} />
      <B p={[0, 1.25, 0]} s={[1.4, 2.5, 0.02]} c={P.glass} m={{ transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.2 }} />
      {bars.map(x => <B key={x} p={[x, 1.25, 0.02]} s={[x ? 0.07 : 0.05, 2.5, 0.06]} c={P.ivory} />)}
      {rails.map(y => <B key={y} p={[0, y, 0.02]} s={[1.47, 0.05, 0.06]} c={P.ivory} />)}
      <B p={[-0.92, 1.4, 0.07]} s={[0.34, 2.8, 0.1]} c={P.claret} m={{ roughness: 0.95 }} />
      <B p={[0.92, 1.4, 0.07]} s={[0.34, 2.8, 0.1]} c={P.claret} m={{ roughness: 0.95 }} />
      <B p={[0, 2.86, 0.08]} s={[2.25, 0.14, 0.14]} c={P.brass} m={BRASS} />
    </Pick>
  )
}

function Fireplace({ fire }) {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="fireplace" position={[0, 0, -2.85]} label={1.55} ring={1}>
      <B p={[0, 0.6, 0]} s={[1.7, 1.2, 0.3]} c={P.ivory} m={{ roughness: 0.5 }} />
      <B p={[0, 1.1, 0.02]} s={[1.5, 0.12, 0.3]} c={shade(P.ivory, 0.92)} />
      <B p={[0, 0.42, 0.1]} s={[0.9, 0.84, 0.14]} c="#0b0b0b" />
      <B p={[0, 1.24, 0.03]} s={[1.95, 0.08, 0.42]} c={P.brass} m={BRASS} />
      <B p={[0, 0.03, 0.42]} s={[2.0, 0.06, 0.55]} c="#2b211b" />
      <Cyl p={[0, 0.12, 0.2]} r={[0, 0, PI / 2]} a={[0.05, 0.05, 0.55, 10]} c="#3b2616" />
      {[-0.16, 0, 0.16].map((x, i) => (
        <mesh key={x} position={[x, 0.3 - (i % 2) * 0.04, 0.2]}>
          <coneGeometry args={[0.09, i === 1 ? 0.42 : 0.3, 10]} />
          <meshStandardMaterial color="#ff9a3a" emissive="#ff6a10" emissiveIntensity={2.5} />
        </mesh>
      ))}
      <pointLight ref={fire} position={[0, 0.45, 0.7]} color="#ff8a3a" intensity={3} distance={7} decay={1.6} />
    </Pick>
  )
}

function Sconce({ x, on }) {
  const P = useContext(SetCtx).colors
  return (
    <group position={[x, 1.95, -2.92]}>
      <B p={[0, 0, 0]} s={[0.14, 0.3, 0.03]} c={P.brass} m={BRASS} />
      <mesh position={[0, 0.06, 0.1]}>
        <cylinderGeometry args={[0.06, 0.11, 0.16, 18, 1, true]} />
        <meshStandardMaterial color="#ffe2a8" emissive="#ffd08a" emissiveIntensity={on ? 1.6 : 0.05} side={THREE.DoubleSide} />
      </mesh>
      {on && <pointLight position={[0, 0.05, 0.25]} color="#ffd59a" intensity={1.2} distance={3.5} decay={2} />}
    </group>
  )
}

function Mirror({ on }) {
  const P = useContext(SetCtx).colors
  const rays = Array.from({ length: 16 }, (_, i) => (i / 16) * PI * 2)
  return (
    <Pick id="mirror" position={[0, 0, -2.9]} label={2.75} ring={0.5}>
      <group position={[0, 1.95, 0]}>
        <Cyl r={[PI / 2, 0, 0]} a={[0.42, 0.42, 0.04, 48]} c={P.brass} m={BRASS} />
        <Cyl p={[0, 0, 0.025]} r={[PI / 2, 0, 0]} a={[0.3, 0.3, 0.02, 48]} c="#c9d6cf" m={{ metalness: 1, roughness: 0.08 }} />
        {rays.map(a => (
          <B key={a} p={[Math.sin(a) * 0.56, Math.cos(a) * 0.56, 0]} r={[0, 0, -a]} s={[0.035, a % (PI / 4) < 0.01 ? 0.3 : 0.18, 0.03]} c={P.brass} m={BRASS} />
        ))}
      </group>
      <Sconce x={-1.3} on={on} />
      <Sconce x={1.3} on={on} />
    </Pick>
  )
}

function Doors() {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="doors" position={[2.8, 0, -2.92]} label={3.1} ring={0.75}>
      {[-0.33, 0.33].map(x => (
        <group key={x} position={[x, 0, 0]}>
          <B p={[0, 1.2, 0]} s={[0.64, 2.4, 0.06]} c={P.walnut} m={{ roughness: 0.55 }} />
          <B p={[0, 0.65, 0.035]} s={[0.44, 0.85, 0.02]} c={shade(P.walnut, 0.82)} />
          <B p={[0, 1.72, 0.035]} s={[0.44, 0.85, 0.02]} c={shade(P.walnut, 0.82)} />
          <mesh position={[x > 0 ? -0.24 : 0.24, 1.1, 0.06]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color={P.brass} {...BRASS} />
          </mesh>
        </group>
      ))}
      <B p={[0, 1.2, -0.01]} s={[1.46, 2.5, 0.04]} c={P.ivory} />
      <B p={[0, 2.5, 0.02]} s={[1.56, 0.1, 0.12]} c={P.brass} m={BRASS} />
      <B p={[0, 2.62, 0.02]} s={[1.1, 0.1, 0.1]} c={P.brass} m={BRASS} />
      <B p={[0, 2.74, 0.02]} s={[0.6, 0.1, 0.08]} c={P.brass} m={BRASS} />
    </Pick>
  )
}

function Rug() {
  const P = useContext(SetCtx).colors
  const ring = (a, b, c, y) => (
    <mesh rotation-x={-PI / 2} position-y={y} receiveShadow>
      <ringGeometry args={[a, b, 96]} />
      <meshStandardMaterial color={c} roughness={0.95} {...(c === P.brass ? { metalness: 0.3 } : {})} />
    </mesh>
  )
  return (
    <Pick id="rug" position={[0, 0.004, 0.6]} labelAt={[0, 0.25, 1.55]} ring={0.2}>
      <group scale={[2.9, 1, 1.8]}>
        <mesh rotation-x={-PI / 2} receiveShadow>
          <circleGeometry args={[1, 96]} />
          <meshStandardMaterial color={P.panel} roughness={0.95} />
        </mesh>
        {ring(0.74, 0.86, P.emerald, 0.002)}
        {ring(0.86, 0.875, P.brass, 0.003)}
        {ring(0.73, 0.74, P.brass, 0.003)}
        {ring(0.31, 0.325, P.brass, 0.003)}
        {ring(0.96, 1, P.emerald, 0.002)}
      </group>
    </Pick>
  )
}

function Armchair({ position, rotation, label }) {
  const P = useContext(SetCtx).colors
  const dark = shade(P.claret, 0.74)
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <B p={[0, 0.18, 0.05]} s={[0.78, 0.3, 0.66]} c={dark} />
      <B p={[0, 0.41, 0.07]} s={[0.6, 0.16, 0.62]} c={P.claret} m={{ roughness: 0.9 }} />
      <B p={[0, 0.88, -0.27]} s={[0.82, 0.98, 0.16]} c={P.claret} m={{ roughness: 0.9 }} />
      {[-0.37, 0.37].map(x => (
        <group key={x}>
          <B p={[x, 0.98, -0.13]} s={[0.1, 0.62, 0.3]} c={P.claret} m={{ roughness: 0.9 }} />
          <B p={[x, 0.5, 0.08]} s={[0.12, 0.3, 0.64]} c={P.claret} m={{ roughness: 0.9 }} />
        </group>
      ))}
    </group>
  )
}

function Chair({ a }) {
  const P = useContext(SetCtx).colors
  const R = 0.8
  return (
    <group position={[Math.sin(a) * R, 0, Math.cos(a) * R]} rotation={[0, a + PI, 0]}>
      <B p={[0, 0.45, 0]} s={[0.42, 0.05, 0.42]} c={P.walnut} />
      <B p={[0, 0.485, 0.01]} s={[0.36, 0.03, 0.36]} c={P.claret} />
      <B p={[0, 0.76, -0.19]} s={[0.4, 0.5, 0.04]} c={P.walnut} />
      <B p={[0, 1.0, -0.19]} s={[0.42, 0.04, 0.06]} c={P.brass} m={BRASS} />
      {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z]) => (
        <B key={x + ',' + z} p={[x, 0.22, z]} s={[0.04, 0.44, 0.04]} c={P.walnut} />
      ))}
    </group>
  )
}

function SeanceTable() {
  const P = useContext(SetCtx).colors
  const angles = Array.from({ length: 5 }, (_, i) => (i / 5) * PI * 2 + PI / 5)
  return (
    <Pick id="table" position={[-1.1, 0, 0.3]} label={1.35} ring={1.15}>
      <Cyl p={[0, 0.74, 0]} a={[0.5, 0.5, 0.05, 48]} c={P.walnut} m={{ roughness: 0.4 }} />
      <Cyl p={[0, 0.715, 0]} a={[0.47, 0.47, 0.02, 48]} c={P.brass} m={BRASS} />
      <Cyl p={[0, 0.38, 0]} a={[0.06, 0.08, 0.7, 16]} c={P.walnut} />
      <Cyl p={[0, 0.02, 0]} a={[0.3, 0.3, 0.04, 32]} c={P.walnut} />
      {angles.map(a => <Chair key={a} a={a} />)}
    </Pick>
  )
}

function Sofa() {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="sofa" position={[2.05, 0, 0.65]} rotation={[0, -PI / 2, 0]} label={1.1} ring={1.1}>
      <B p={[0, 0.2, 0]} s={[1.9, 0.3, 0.85]} c={shade(P.ivory, 0.9)} />
      <B p={[0, 0.42, 0.06]} s={[1.65, 0.14, 0.72]} c={P.ivory} m={{ roughness: 0.9 }} />
      <B p={[0, 0.62, -0.34]} s={[1.9, 0.55, 0.18]} c={P.ivory} m={{ roughness: 0.9 }} />
      {[-0.86, 0.86].map(x => (
        <group key={x}>
          <Cyl p={[x, 0.48, 0]} r={[PI / 2, 0, 0]} a={[0.16, 0.16, 0.85, 24]} c={P.ivory} m={{ roughness: 0.9 }} />
          <Cyl p={[x * 0.85, 0.62, -0.05]} r={[0, 0, PI / 2]} a={[0.09, 0.09, 0.3, 16]} c={P.claret} />
        </group>
      ))}
      {[-0.95, 0.95].map(x => <B key={x} p={[x * 0.9, 0.03, 0]} s={[0.08, 0.06, 0.7]} c={P.brass} m={BRASS} />)}
    </Pick>
  )
}

function Lamp({ on }) {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="lamp" position={[-2.15, 0, 1.8]} label={1.4} ring={0.42}>
      <Cyl p={[0, 0.6, 0]} a={[0.28, 0.28, 0.04, 32]} c={P.walnut} m={{ roughness: 0.4 }} />
      <Cyl p={[0, 0.3, 0]} a={[0.04, 0.04, 0.58, 12]} c={P.brass} m={BRASS} />
      <Cyl p={[0, 0.02, 0]} a={[0.2, 0.2, 0.03, 24]} c={P.brass} m={BRASS} />
      <Cyl p={[0, 0.77, 0]} a={[0.05, 0.09, 0.3, 20]} c={P.brass} m={BRASS} />
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 0.22, 24, 1, true]} />
        <meshStandardMaterial color="#efe0c0" emissive="#ffcf8a" emissiveIntensity={on ? 1.3 : 0.04} side={THREE.DoubleSide} />
      </mesh>
      <B p={[0.1, 0.66, 0.05]} s={[0.22, 0.06, 0.16]} c={P.claret} />
      <B p={[0.1, 0.71, 0.05]} s={[0.2, 0.04, 0.14]} c={P.emerald} />
      {on && <pointLight position={[0, 0.95, 0]} color="#ffcf8a" intensity={2.2} distance={4.5} decay={2} />}
    </Pick>
  )
}

function BarCart() {
  const P = useContext(SetCtx).colors
  const glass = { transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.1 }
  return (
    <Pick id="bar" position={[-3.2, 0, -1.4]} rotation={[0, 0.5, 0]} label={1.35} ring={0.55}>
      {[[-0.36, -0.19], [0.36, -0.19], [-0.36, 0.19], [0.36, 0.19]].map(([x, z]) => (
        <group key={x + ',' + z}>
          <Cyl p={[x, 0.45, z]} a={[0.015, 0.015, 0.82, 8]} c={P.brass} m={BRASS} />
          <Cyl p={[x, 0.05, z]} r={[0, 0, PI / 2]} a={[0.05, 0.05, 0.03, 16]} c="#222" />
        </group>
      ))}
      <B p={[0, 0.3, 0]} s={[0.78, 0.03, 0.42]} c={P.walnut} />
      <B p={[0, 0.82, 0]} s={[0.78, 0.03, 0.42]} c={P.walnut} m={{ roughness: 0.35 }} />
      {[['#2f5a3a', -0.26], ['#8a5a1a', -0.13], ['#d9d4c4', 0.0]].map(([c, x]) => (
        <group key={x} position={[x, 0.84, -0.08]}>
          <Cyl p={[0, 0.12, 0]} a={[0.04, 0.04, 0.24, 14]} c={c} m={glass} />
          <Cyl p={[0, 0.28, 0]} a={[0.012, 0.02, 0.08, 10]} c={c} m={glass} />
        </group>
      ))}
      <Cyl p={[0.2, 0.95, -0.06]} a={[0.045, 0.05, 0.2, 16]} c="#cfd3d6" m={{ metalness: 1, roughness: 0.15 }} />
      {[0.1, 0.24].map(x => (
        <group key={x} position={[x, 0.84, 0.1]}>
          <Cyl p={[0, 0.06, 0]} a={[0.005, 0.005, 0.12, 6]} c="#ddd" m={glass} />
          <mesh position={[0, 0.15, 0]} rotation-x={PI}>
            <coneGeometry args={[0.05, 0.06, 16, 1, true]} />
            <meshStandardMaterial color="#e8f0ee" side={THREE.DoubleSide} {...glass} />
          </mesh>
        </group>
      ))}
    </Pick>
  )
}

function Gramophone() {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="gramophone" position={[3.4, 0, -1.5]} rotation={[0, -0.5, 0]} label={1.75} ring={0.5}>
      <B p={[0, 0.45, 0]} s={[0.62, 0.9, 0.5]} c={P.walnut} m={{ roughness: 0.4 }} />
      {[-0.15, 0, 0.15].map(x => <B key={x} p={[x, 0.45, 0.255]} s={[0.025, 0.6, 0.01]} c={P.brass} m={BRASS} />)}
      <B p={[0, 0.06, 0.255]} s={[0.62, 0.04, 0.01]} c={P.brass} m={BRASS} />
      <Cyl p={[-0.05, 0.915, 0.02]} a={[0.18, 0.18, 0.02, 32]} c="#111" m={{ roughness: 0.3 }} />
      <Cyl p={[-0.05, 0.93, 0.02]} a={[0.05, 0.05, 0.005, 20]} c={P.claret} />
      <B p={[0.18, 0.94, 0.12]} r={[0, 0.6, 0]} s={[0.03, 0.03, 0.24]} c={P.brass} m={BRASS} />
      <Cyl p={[0.12, 1.22, -0.1]} r={[-0.9, 0, 0.2]} a={[0.24, 0.02, 0.5, 28, 1, true]} c={P.brass} m={BRASS} />
    </Pick>
  )
}

function Riser({ position, rotation, seats }) {
  const P = useContext(SetCtx).colors
  const W = seats * 0.6
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 1, 2].map(r => {
        const h = r * 0.3 + 0.02
        return (
          <group key={r} position={[0, 0, r * 0.95]}>
            <B p={[0, h / 2, 0]} s={[W, h, 0.95]} c="#1d1d21" />
            {Array.from({ length: seats }, (_, i) => (
              <group key={i} position={[-W / 2 + 0.3 + i * 0.6, h, 0.05]}>
                <B p={[0, 0.44, 0]} s={[0.46, 0.08, 0.44]} c="#33302f" />
                <B p={[0, 0.7, 0.2]} s={[0.46, 0.46, 0.06]} c="#33302f" />
                <B p={[0, 0.2, 0]} s={[0.08, 0.4, 0.08]} c="#222" />
              </group>
            ))}
          </group>
        )
      })}
    </group>
  )
}

function Seating() {
  const P = useContext(SetCtx).colors
  return (
    <Pick id="seating" label={null} ring={0.01}>
      <Riser position={[0, 0, 4.1]} rotation={0} seats={10} />
      <Riser position={[-5.1, 0, 0.3]} rotation={-PI / 2} seats={7} />
      <Riser position={[5.1, 0, 0.3]} rotation={PI / 2} seats={7} />
    </Pick>
  )
}

export function SetModel({ seance, plan }) {
  const P = useContext(SetCtx).colors
  const fire = useRef()
  useFrame(({ clock }) => {
    if (!fire.current) return
    const t = clock.elapsedTime
    fire.current.intensity = (seance ? 4.2 : 3) + Math.sin(t * 9) * 0.35 + Math.sin(t * 23) * 0.25
  })
  const lit = !seance
  return (
    <group>
      <mesh rotation-x={-PI / 2} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0d0d0e" roughness={1} />
      </mesh>
      <mesh rotation-x={-PI / 2} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial color="#17171a" roughness={0.9} />
      </mesh>
      {plan && <gridHelper args={[16, 16, '#3a3a3e', '#26262a']} position={[0, 0.002, 0]} />}
      <Wall />
      <Windows />
      <Fireplace fire={fire} />
      <Mirror on={lit} />
      <Doors />
      <Rug />
      <Pick id="armchairL" label={1.6} ring={0.6}>
        <Armchair position={[0, 0, 0]} rotation={0} />
      </Pick>
      <Pick id="armchairR" label={1.6} ring={0.6}>
        <Armchair position={[0, 0, 0]} rotation={0} />
      </Pick>
      <SeanceTable />
      <Sofa />
      <Lamp on={lit} />
      <BarCart />
      <Gramophone />
      <Seating />
    </group>
  )
}
