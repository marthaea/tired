import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const MODEL_PATHS = [
  '/models/model__1_.glb',
  '/models/model__2_.glb',
  '/models/model__3_.glb',
  '/models/model__4_.glb',
  '/models/model__5_.glb',
  '/models/model__6_.glb',
  '/models/model__8_.glb',
  '/models/model__9_.glb',
  '/models/model__10_.glb',
  '/models/model__11_.glb',
]

export const CAM_CONFIGS = [
  { pos: [0,    1.35, 4.0], look: [0,  0.9,  0] },
  { pos: [1.8,  1.2,  3.6], look: [0,  1.0,  0] },
  { pos: [0,    0.75, 3.2], look: [0,  1.15, 0] },
  { pos: [-2.0, 1.0,  3.4], look: [0,  1.05, 0] },
  { pos: [0,    2.4,  3.8], look: [0,  1.1,  0] },
  { pos: [0.6,  1.7,  3.3], look: [0,  1.2,  0] },
  { pos: [2.2,  0.9,  3.2], look: [0,  0.95, 0] },
  { pos: [-1.2, 1.5,  3.6], look: [0,  1.0,  0] },
  { pos: [0.8,  0.6,  3.0], look: [0,  1.25, 0] },
  { pos: [0,    1.35, 4.2], look: [0,  0.9,  0] },
]

// Set opacity on every material in a model
function setModelOpacity(modelEntry, opacity) {
  modelEntry.opacity = opacity
  modelEntry.materials.forEach(mat => {
    mat.transparent = true
    mat.opacity = opacity
    mat.needsUpdate = true
  })
  // Hide completely when fully invisible (performance)
  modelEntry.scene.visible = opacity > 0.001
}

// Collect all unique materials in a scene
function collectMaterials(scene) {
  const mats = new Set()
  scene.traverse(child => {
    if (child.isMesh && child.material) {
      const matList = Array.isArray(child.material) ? child.material : [child.material]
      matList.forEach(m => mats.add(m))
    }
  })
  return Array.from(mats)
}

// Scale + center a model to a standard size
function normaliseModel(scene) {
  const box = new THREE.Box3().setFromObject(scene)
  const size = box.getSize(new THREE.Vector3())
  const scale = 2.2 / Math.max(size.x, size.y, size.z)
  const center = box.getCenter(new THREE.Vector3())
  scene.scale.setScalar(scale)
  scene.position.x = -center.x * scale
  scene.position.y = -box.min.y * scale
  scene.position.z = -center.z * scale
}

export default function AvatarScene({ activeIndex, onLoad, onProgressUpdate }) {
  const containerRef = useRef(null)
  const stateRef = useRef({
    // Array of { scene, mixer, action, materials, opacity, targetOpacity }
    models: [],
    currentIndex: 0,
    renderer: null,
    animFrameId: null,
    clock: null,
    ring: null,
    outerRing: null,
    particles: null,
    camera: null,
    targetCamPos: new THREE.Vector3(0, 1.35, 4.0),
    targetCamLook: new THREE.Vector3(0, 0.9, 0),
    currentCamLook: new THREE.Vector3(0, 0.9, 0),
    loadedCount: 0,
    scene: null,
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const s = stateRef.current

    // ── Renderer ──────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.5
    container.appendChild(renderer.domElement)
    s.renderer = renderer

    // ── Scene ─────────────────────────────────────────────────────
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x050302, 0.055)
    s.scene = scene

    // ── Camera ────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      40, container.clientWidth / container.clientHeight, 0.01, 200
    )
    camera.position.set(0, 1.35, 4.0)
    camera.lookAt(0, 0.9, 0)
    s.camera = camera

    // ── Lighting ──────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x200E05, 1.5))

    const key = new THREE.DirectionalLight(0xFFD060, 5.0)
    key.position.set(2.5, 5.5, 3)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.near = 0.1; key.shadow.camera.far = 20
    key.shadow.camera.left = -3; key.shadow.camera.right = 3
    key.shadow.camera.top = 5; key.shadow.camera.bottom = -1
    key.shadow.bias = -0.001
    scene.add(key)

    scene.add(Object.assign(new THREE.DirectionalLight(0xFF4500, 1.8), { position: new THREE.Vector3(-3.5, 1.5, 1) }))
    scene.add(Object.assign(new THREE.DirectionalLight(0xFFBB00, 3.5), { position: new THREE.Vector3(-0.5, 3.5, -4) }))
    scene.add(Object.assign(new THREE.PointLight(0x004444, 1.2, 9),    { position: new THREE.Vector3(0, 2.5, -4) }))
    scene.add(Object.assign(new THREE.PointLight(0xFF8800, 2.0, 3),    { position: new THREE.Vector3(0, 0.3, 1.5) }))

    const spot = new THREE.SpotLight(0xFFAA00, 5.0, 7, Math.PI / 9, 0.65, 1.5)
    spot.position.set(0, 6, 0.5)
    scene.add(spot); scene.add(spot.target)

    // ── Ground ────────────────────────────────────────────────────
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(4, 72),
      new THREE.MeshStandardMaterial({ color: 0x0D0804, metalness: 0.8, roughness: 0.3 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 80),
      new THREE.MeshBasicMaterial({ color: 0xFFAA00, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    )
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002
    scene.add(ring); s.ring = ring

    const midRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.16, 80),
      new THREE.MeshBasicMaterial({ color: 0xFF4500, side: THREE.DoubleSide, transparent: true, opacity: 0.28 })
    )
    midRing.rotation.x = -Math.PI / 2; midRing.position.y = 0.002
    scene.add(midRing); s.outerRing = midRing

    scene.add(Object.assign(
      new THREE.Mesh(
        new THREE.RingGeometry(1.9, 1.93, 80),
        new THREE.MeshBasicMaterial({ color: 0xFFBB00, side: THREE.DoubleSide, transparent: true, opacity: 0.10 })
      ),
      { rotation: new THREE.Euler(-Math.PI / 2, 0, 0), position: new THREE.Vector3(0, 0.002, 0) }
    ))

    // ── Particles ─────────────────────────────────────────────────
    const pCount = 90
    const pGeo   = new THREE.BufferGeometry()
    const pPos   = new Float32Array(pCount * 3)
    const pPhase = new Float32Array(pCount)
    for (let i = 0; i < pCount; i++) {
      pPos[i*3]   = (Math.random() - 0.5) * 3.5
      pPos[i*3+1] = Math.random() * 4.0
      pPos[i*3+2] = (Math.random() - 0.5) * 3.5
      pPhase[i]   = Math.random() * Math.PI * 2
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0xFFCC44, size: 0.022, transparent: true, opacity: 0.7, depthWrite: false,
    }))
    scene.add(particles)
    s.particles = { mesh: particles, positions: pPos, phases: pPhase }

    // ── Render loop ───────────────────────────────────────────────
    s.clock = new THREE.Clock()
    const animate = () => {
      s.animFrameId = requestAnimationFrame(animate)
      const delta = s.clock.getDelta()
      const t = s.clock.elapsedTime

      // Update each loaded model's mixer + animate opacity fade
      s.models.forEach(entry => {
        if (!entry) return
        entry.mixer.update(delta)

        // Smooth opacity lerp toward target
        if (Math.abs(entry.opacity - entry.targetOpacity) > 0.005) {
          const next = entry.opacity + (entry.targetOpacity - entry.opacity) * 0.08
          setModelOpacity(entry, next)
        } else if (entry.opacity !== entry.targetOpacity) {
          setModelOpacity(entry, entry.targetOpacity)
        }
      })

      // Camera lerp
      camera.position.lerp(s.targetCamPos, 0.045)
      s.currentCamLook.lerp(s.targetCamLook, 0.045)
      camera.lookAt(s.currentCamLook)

      // Ring pulse
      if (s.ring) {
        s.ring.material.opacity = 0.45 + Math.sin(t * 1.8) * 0.2
        s.outerRing.material.opacity = 0.14 + Math.sin(t * 1.1 + 1) * 0.08
      }

      // Particles float
      if (s.particles) {
        const { mesh, positions, phases } = s.particles
        for (let i = 0; i < pCount; i++) {
          positions[i*3+1] += 0.0018
          positions[i*3]   += Math.sin(t * 0.6 + phases[i]) * 0.0005
          if (positions[i*3+1] > 4.2) positions[i*3+1] = 0
        }
        mesh.geometry.attributes.position.needsUpdate = true
      }

      renderer.render(scene, camera)
    }
    animate()

    // ── PROGRESSIVE LOADING ───────────────────────────────────────
    // Each model is a fully self-contained entry with its OWN mixer + action
    const loader = new GLTFLoader()

    const buildEntry = (gltf) => {
      const modelScene = gltf.scene
      normaliseModel(modelScene)
      modelScene.traverse(c => {
        if (c.isMesh) { c.castShadow = true; c.receiveShadow = true }
      })

      const materials = collectMaterials(modelScene)
      const mixer = new THREE.AnimationMixer(modelScene)
      let action = null
      if (gltf.animations && gltf.animations.length > 0) {
        action = mixer.clipAction(gltf.animations[0])
        action.loop = THREE.LoopRepeat
      }

      return { scene: modelScene, mixer, action, materials, opacity: 0, targetOpacity: 0 }
    }

    // Load model 0 first — unblock the UI immediately
    loader.load(MODEL_PATHS[0], gltf => {
      const entry = buildEntry(gltf)
      s.models[0] = entry
      scene.add(entry.scene)

      // First model is fully visible and playing
      setModelOpacity(entry, 1)
      entry.targetOpacity = 1
      if (entry.action) entry.action.play()
      s.currentIndex = 0
      s.loadedCount = 1

      if (onLoad) onLoad(MODEL_PATHS.length)
      if (onProgressUpdate) onProgressUpdate(1, MODEL_PATHS.length)

      // Load the rest silently in the background, one at a time
      let i = 1
      const loadNext = () => {
        if (i >= MODEL_PATHS.length) return
        const idx = i
        loader.load(MODEL_PATHS[idx], g => {
          const e = buildEntry(g)
          s.models[idx] = e
          scene.add(e.scene)
          // Start hidden — only the active model should be visible
          setModelOpacity(e, 0)
          e.targetOpacity = 0
          // If this is the currently active section, show it right away
          if (idx === s.currentIndex) {
            e.targetOpacity = 1
            if (e.action) e.action.play()
          }
          s.loadedCount = idx + 1
          if (onProgressUpdate) onProgressUpdate(s.loadedCount, MODEL_PATHS.length)
          i++
          setTimeout(loadNext, 200)
        }, undefined, err => {
          console.warn(`Model ${idx} failed:`, err)
          i++
          setTimeout(loadNext, 200)
        })
      }
      loadNext()

    }, undefined, err => console.error('First model failed to load:', err))

    // ── Resize ────────────────────────────────────────────────────
    const onResize = () => {
      const w = container.clientWidth, h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(s.animFrameId)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement)
    }
  }, [])

  // ── Camera on section change ───────────────────────────────────
  useEffect(() => {
    const s = stateRef.current
    const cfg = CAM_CONFIGS[activeIndex] ?? CAM_CONFIGS[0]
    s.targetCamPos.set(...cfg.pos)
    s.targetCamLook.set(...cfg.look)
  }, [activeIndex])

  // ── Switch character on section change ────────────────────────
  useEffect(() => {
    const s = stateRef.current
    if (activeIndex === s.currentIndex) return

    const prev = s.models[s.currentIndex]
    const next = s.models[activeIndex]

    // Fade OUT previous character
    if (prev) {
      prev.targetOpacity = 0
      if (prev.action) prev.action.stop()
    }

    // Fade IN next character (if already loaded)
    if (next) {
      next.targetOpacity = 1
      if (next.action) {
        next.action.reset()
        next.action.play()
      }
    }
    // If next model isn't loaded yet, the loadNext() callback above
    // will detect s.currentIndex === idx and show it when ready

    s.currentIndex = activeIndex
  }, [activeIndex])

  return <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
}
