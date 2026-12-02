import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CameraControls, MapControls, Environment, Lightformer } from '@react-three/drei'
import { SetModel, SetCtx } from './Set.jsx'
import { C, INFO, LAYOUT, PALETTE, PRESETS, SCHEMES } from './data.js'

const LKEY = 'blithe-set-layout'
function loadLayout() {
  const out = JSON.parse(JSON.stringify(LAYOUT))
  try {
    const saved = JSON.parse(localStorage.getItem(LKEY) || 'null')
    if (saved && typeof saved === 'object') {
      for (const k of Object.keys(LAYOUT)) {
        const v = saved[k]
        if (v && [v.x, v.z, v.ry].every(n => typeof n === 'number' && isFinite(n))) out[k] = { x: v.x, z: v.z, ry: v.ry }
      }
    }
  } catch (e) {}
  return out
}
const deg = ry => Math.round((((-ry * 180) / Math.PI) % 360 + 360) % 360)
const STEP = Math.PI / 12

const KEY = 'blithe-set-palette'
const HEX = /^#[0-9a-f]{6}$/i
function loadColors() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved && typeof saved === 'object') {
      const out = { ...C }
      for (const k of Object.keys(C)) if (HEX.test(saved[k] || '')) out[k] = saved[k]
      return out
    }
  } catch (e) {}
  return { ...C }
}

function Swatch({ id, name, value, onChange }) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [value])
  const bad = !HEX.test(text)
  const edit = v => {
    const t = v.startsWith('#') ? v : '#' + v
    setText(t)
    if (HEX.test(t)) onChange(id, t.toUpperCase())
  }
  return (
    <li>
      <label className="pick" title={'Choose ' + name.toLowerCase()}>
        <input id={'c-' + id} type="color" value={value} onChange={e => onChange(id, e.target.value.toUpperCase())} aria-label={name + ' colour'} />
        <span style={{ background: value }} />
      </label>
      <label htmlFor={'h-' + id}>{name}</label>
      <input id={'h-' + id} className={'hex' + (bad ? ' bad' : '')} value={text} maxLength={7}
        spellCheck={false} onChange={e => edit(e.target.value.trim())} onBlur={() => setText(value)} aria-invalid={bad} />
    </li>
  )
}

function Lights({ seance }) {
  return (
    <>
      <color attach="background" args={['#0b0c0c']} />
      <ambientLight intensity={seance ? 0.05 : 0.28} color="#ffe8cc" />
      <hemisphereLight args={['#ffe9cf', '#140f0c', seance ? 0.06 : 0.35]} />
      <directionalLight
        castShadow
        position={[4, 9, 7]}
        intensity={seance ? 0.18 : 1.7}
        color={seance ? '#8fa6ff' : '#ffe2b8'}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8} shadow-camera-right={8}
        shadow-camera-top={8} shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      <spotLight position={[-6, 7, 4]} angle={0.6} penumbra={0.8} intensity={seance ? 0 : 40} color="#ffd9b0" />
      <Environment resolution={128} frames={1} environmentIntensity={seance ? 0.12 : 0.6}>
        <Lightformer form="rect" intensity={2} position={[0, 6, 6]} scale={[12, 3, 1]} color="#ffe2b8" />
        <Lightformer form="rect" intensity={1} position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#ffd2a0" />
        <Lightformer form="rect" intensity={0.6} position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#cfe0d8" />
      </Environment>
    </>
  )
}

function Orbit({ ctrl, auto, locked }) {
  useEffect(() => {
    const [, p, t] = PRESETS[0]
    ctrl.current?.setLookAt(...p, ...t, false)
  }, [ctrl])
  useFrame((_, d) => { if (auto && ctrl.current) ctrl.current.rotate(d * 0.18, 0, false) })
  return (
    <CameraControls ref={ctrl} makeDefault enabled={!locked} minDistance={2} maxDistance={20}
      maxPolarAngle={Math.PI / 2.08} dollySpeed={0.6} />
  )
}

function FitPlan({ locked }) {
  const { camera, size } = useThree()
  useEffect(() => {
    camera.zoom = Math.min(size.width / 17.5, size.height / 15)
    camera.updateProjectionMatrix()
  }, [camera, size])
  return <MapControls enabled={!locked} enableRotate={false} screenSpacePanning makeDefault minZoom={15} maxZoom={200} />
}

export default function App() {
  const [mode, setMode] = useState('3d')
  const [selected, setSelected] = useState('fireplace')
  const [labels, setLabels] = useState(true)
  const [seance, setSeance] = useState(false)
  const [auto, setAuto] = useState(false)
  const [view, setView] = useState('Overview')
  const [colors, setColors] = useState(loadColors)
  const [layout, setLayout] = useState(loadLayout)
  const [arrange, setArrange] = useState(false)
  const ctrl = useRef()
  const overlay = useRef()
  const moveItem = (id, patch) => setLayout(l => ({ ...l, [id]: { ...l[id], ...patch } }))
  const rotate = (id, d) => setLayout(l => ({ ...l, [id]: { ...l[id], ry: l[id].ry + d } }))
  useEffect(() => { try { localStorage.setItem(LKEY, JSON.stringify(layout)) } catch (e) {} }, [layout])
  const moved = Object.keys(LAYOUT).some(k => ['x', 'z', 'ry'].some(a => Math.abs(layout[k][a] - LAYOUT[k][a]) > 1e-6))
  const canMove = arrange && selected && layout[selected]
  useEffect(() => {
    if (!arrange) return
    const onKey = e => {
      if (!selected || !layout[selected] || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return
      const k = e.key.toLowerCase()
      const L = layout[selected]
      const nudge = { arrowleft: [-0.1, 0], arrowright: [0.1, 0], arrowup: [0, -0.1], arrowdown: [0, 0.1] }[k]
      if (k === 'q') rotate(selected, STEP)
      else if (k === 'e') rotate(selected, -STEP)
      else if (nudge) moveItem(selected, { x: Math.round((L.x + nudge[0]) * 20) / 20, z: Math.round((L.z + nudge[1]) * 20) / 20 })
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [arrange, selected, layout])
  const setColor = (k, v) => setColors(c => ({ ...c, [k]: v }))
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(colors)) } catch (e) {} }, [colors])
  const same = (a, b) => Object.keys(C).every(k => a[k].toUpperCase() === b[k].toUpperCase())
  const scheme = SCHEMES.find(([, v]) => same(v, colors))
  const changed = Object.keys(C).some(k => colors[k].toUpperCase() !== C[k].toUpperCase())
  const plan = mode === '2d'
  const info = selected ? INFO[selected] : null

  const go = ([name, p, t]) => {
    setView(name)
    setAuto(false)
    ctrl.current?.setLookAt(...p, ...t, true)
  }

  return (
    <SetCtx.Provider value={{ selected, setSelected, labels, plan: mode === '2d', overlay, colors, arrange, layout, moveItem }}>
      <div className="app">
        <header className="bar">
          <div className="name">
            <h1>Blithe Spirit</h1>
            <p>Set model: {scheme ? scheme[0].toLowerCase().replace('&', 'and') : 'custom palette'}, three-sided thrust blackbox</p>
          </div>
          <div className="controls">
            <div className="seg" role="group" aria-label="View">
              <button id="m3d" className={!plan ? 'on' : ''} onClick={() => setMode('3d')}>3D model</button>
              <button id="m2d" className={plan ? 'on' : ''} onClick={() => setMode('2d')}>2D ground plan</button>
            </div>
            <label className="chk arr"><input id="arr" type="checkbox" checked={arrange} onChange={e => { setArrange(e.target.checked); setAuto(false) }} />Arrange furniture</label>
            <label className="chk"><input id="lbl" type="checkbox" checked={labels} onChange={e => setLabels(e.target.checked)} />Labels</label>
            {!plan && <label className="chk"><input id="sea" type="checkbox" checked={seance} onChange={e => setSeance(e.target.checked)} />Séance lighting</label>}
            {!plan && !arrange && <label className="chk"><input id="rot" type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />Auto-rotate</label>}
          </div>
        </header>

        <main className="main">
          <section className="stage">
            {!plan && (
              <div className="presets" role="group" aria-label="Camera views">
                {PRESETS.map(pr => (
                  <button key={pr[0]} className={view === pr[0] ? 'on' : ''} onClick={() => go(pr)}>{pr[0]}</button>
                ))}
              </div>
            )}
            <div className="overlay" ref={overlay} />
            <Canvas
              key={mode}
              shadows={!plan}
              dpr={[1, 2]}
              orthographic={plan}
              camera={plan ? { position: [0, 30, 0.001], zoom: 40, near: 0.1, far: 100 } : { position: [6.5, 7, 10], fov: 42 }}
              onPointerMissed={() => setSelected(null)}
            >
              <Lights seance={seance && !plan} />
              <SetModel seance={seance && !plan} plan={plan} />
              {plan ? <FitPlan locked={arrange} /> : <Orbit ctrl={ctrl} auto={auto && !arrange} locked={arrange} />}
            </Canvas>
            <p className="hint">{arrange
              ? 'Arranging: drag a piece to move it. Q and E rotate, arrow keys nudge. The camera is locked; turn off Arrange to look around.'
              : plan
              ? 'Drag to pan, scroll or pinch to zoom. Grid squares are 1 m. Upstage is at the top.'
              : 'Drag to orbit, scroll or pinch to zoom, right-drag to pan. Click any piece.'}</p>
          </section>

          <aside className="side">
            {arrange && (
              <div className="card move">
                <div className="phead">
                  <h3>Arrange furniture</h3>
                  <button id="resetLayout" className="reset" disabled={!moved} onClick={() => setLayout(JSON.parse(JSON.stringify(LAYOUT)))}>Reset layout</button>
                </div>
                {canMove ? (
                  <>
                    <p className="sub">Moving: {INFO[selected][0]}</p>
                    <div className="rot">
                      <button id="rotL" onClick={() => rotate(selected, STEP)}>Rotate left</button>
                      <button id="rotR" onClick={() => rotate(selected, -STEP)}>Rotate right</button>
                    </div>
                    <dl className="pos">
                      <div><dt>Across</dt><dd>{layout[selected].x.toFixed(2)} m</dd></div>
                      <div><dt>Depth</dt><dd>{layout[selected].z.toFixed(2)} m</dd></div>
                      <div><dt>Facing</dt><dd>{deg(layout[selected].ry)}°</dd></div>
                    </dl>
                    <button id="resetPiece" className="reset wide" onClick={() => moveItem(selected, { ...LAYOUT[selected] })}>Put this piece back</button>
                  </>
                ) : (
                  <p className="sub">Click a movable piece: rug, armchairs, séance table, sofa, lamp table, bar cart or gramophone. The walls, fireplace, windows and doors stay fixed.</p>
                )}
              </div>
            )}
            <div className="card">
              {info ? (
                <>
                  <h2>{info[0]}</h2>
                  <p>{info[1]}</p>
                </>
              ) : (
                <>
                  <h2>Explore the room</h2>
                  <p>Click a piece of the set, or its label, to see what it is and why it's there.</p>
                </>
              )}
            </div>
            <div className="card">
              <div className="phead">
                <h3>Palette</h3>
                <button id="reset" className="reset" disabled={!changed} onClick={() => setColors({ ...C })}>Reset</button>
              </div>
              <div className="schemes" role="group" aria-label="Colour schemes">
                {SCHEMES.map(([n, v], i) => (
                  <button key={n} id={'s' + i} className={scheme && scheme[0] === n ? 'on' : ''} onClick={() => setColors({ ...v })}>
                    <span className="chips">{['emerald', 'panel', 'claret', 'brass'].map(k => <i key={k} style={{ background: v[k] }} />)}</span>
                    {n}
                  </button>
                ))}
              </div>
              <p className="sub">Pick a scheme, then fine-tune any colour with its swatch or hex code.</p>
              <ul className="sw">
                {PALETTE.map(([k, n]) => (
                  <Swatch key={k} id={k} name={n} value={colors[k]} onChange={setColor} />
                ))}
              </ul>
            </div>
            <p className="note">Concept model for discussion. Positions and sizes are approximate, not construction drawings. The playing area is about 8 × 6 m.</p>
          </aside>
        </main>
      </div>
    </SetCtx.Provider>
  )
}
