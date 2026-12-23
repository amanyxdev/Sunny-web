import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'
import { pcParts } from './pcModel.js'

const vertexShader = `
  attribute vec3 aScatter;
  attribute float aSeed;
  attribute float aReflectance;
  uniform float uIntro;
  uniform float uSize;
  uniform float uDpr;
  uniform vec2 uMouse;
  uniform float uMouseStrength;
  uniform float uAspect;
  varying float vAlpha;

  void main() {
    vec3 direction = normalize(mat3(modelMatrix) * normal);
    float light = max(0.0, dot(direction, normalize(vec3(-0.45, 0.85, 0.9))));
    float shade = (0.12 + 0.88 * light) * aReflectance;
    float density = smoothstep(0.015, 0.72, shade);
    vAlpha = (0.30 + 0.70 * shade) * smoothstep(aSeed * 0.40, 1.0, uIntro);
    if (aSeed > density) vAlpha = 0.0;

    float progress = smoothstep(aSeed * 0.25, 1.0, uIntro);
    vec3 p = mix(aScatter, position, progress);
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * viewPosition;
    vec2 delta = clip.xy / clip.w - uMouse;
    delta.x *= uAspect;
    float distanceToMouse = length(delta);
    float repel = (1.0 - smoothstep(0.0, 0.28, distanceToMouse)) * uMouseStrength * progress;
    vec2 offset = delta / max(distanceToMouse, 0.015) * repel * 0.10;
    offset.x /= uAspect;
    clip.xy += offset * clip.w;
    gl_Position = clip;
    gl_PointSize = clamp(uSize * uDpr * (7.5 / -viewPosition.z) * mix(0.65, 1.35, shade), 0.6, 5.0);
  }
`

const fragmentShader = `
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - vec2(0.5));
    float edge = 1.0 - smoothstep(0.27, 0.5, r);
    if (vAlpha < 0.01 || edge < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0), vAlpha * edge);
  }
`

function proceduralModel() {
  return pcParts().map(({ size, position, radius, reflectance, screen }) => {
    const geometry = new RoundedBoxGeometry(...size, 3, radius)
    if (screen) {
      const vertices = geometry.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i) / (size[0] / 2)
        const y = vertices.getY(i) / (size[1] / 2)
        if (vertices.getZ(i) > 0) vertices.setZ(i, vertices.getZ(i) + .08 * Math.max(0, 1 - x * x) * Math.max(0, 1 - y * y))
      }
      geometry.computeVertexNormals()
    }
    geometry.translate(position[0], position[1], position[2] - .25)
    return { geometry, reflectance }
  })
}

async function modelParts(modelPath) {
  if (!modelPath) return proceduralModel()
  try {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
    const { scene } = await new GLTFLoader().loadAsync(modelPath)
    scene.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(scene)
    const center = bounds.getCenter(new THREE.Vector3())
    const size = bounds.getSize(new THREE.Vector3())
    const scale = 3.4 / Math.max(size.x, size.y, size.z)
    const parts = []
    scene.traverse(object => {
      if (!object.isMesh) return
      const geometry = object.geometry.clone().applyMatrix4(object.matrixWorld)
      geometry.translate(-center.x, -center.y, -center.z).scale(scale, scale, scale)
      if (!geometry.attributes.normal) geometry.computeVertexNormals()
      parts.push({ geometry, reflectance: .9 })
      object.geometry.dispose()
      for (const material of [].concat(object.material)) {
        for (const value of Object.values(material)) if (value?.isTexture) value.dispose()
        material.dispose()
      }
    })
    if (parts.length) return parts
  } catch {
    // A missing or invalid optional model uses the built-in computer.
  }
  return proceduralModel()
}

function surfaceArea(geometry) {
  const positions = geometry.attributes.position
  const index = geometry.index
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  let area = 0
  for (let i = 0; i < (index ? index.count : positions.count); i += 3) {
    a.fromBufferAttribute(positions, index ? index.getX(i) : i)
    b.fromBufferAttribute(positions, index ? index.getX(i + 1) : i + 1)
    c.fromBufferAttribute(positions, index ? index.getX(i + 2) : i + 2)
    area += b.sub(a).cross(c.sub(a)).length() * .5
  }
  return area
}

function sampleCloud(parts, count, depthMaterial, group) {
  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const scatter = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const reflectance = new Float32Array(count)
  let totalArea = 0
  const weighted = parts.map(part => {
    const mesh = new THREE.Mesh(part.geometry, depthMaterial)
    mesh.renderOrder = 0
    group.add(mesh)
    totalArea += surfaceArea(part.geometry)
    return { sampler: new MeshSurfaceSampler(mesh).build(), end: totalArea, reflectance: part.reflectance }
  })
  const position = new THREE.Vector3(), normal = new THREE.Vector3()
  for (let i = 0; i < count; i++) {
    const sample = Math.random() * totalArea
    const part = weighted.find(item => sample < item.end) || weighted.at(-1)
    part.sampler.sample(position, normal)
    position.toArray(positions, i * 3)
    normal.toArray(normals, i * 3)
    scatter.set([(Math.random() - .5) * 6, (Math.random() - .5) * 5, (Math.random() - .5) * 4], i * 3)
    seeds[i] = Math.random()
    reflectance[i] = part.reflectance
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geometry.setAttribute('aReflectance', new THREE.BufferAttribute(reflectance, 1))
  return geometry
}

export async function mountDottedPC(host, { pointCount, mobilePointCount, rotationSpeed, dotSize, modelPath, onReady, onFailure }) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'pc-canvas'
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(37, 1, .1, 25)
  camera.position.set(0, 2.55, 8.4)
  camera.lookAt(0, -.05, .15)
  const group = new THREE.Group()
  scene.add(group)
  const parts = await modelParts(modelPath)
  const mobile = window.matchMedia('(max-width: 760px)')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const count = Math.max(1, Math.round(mobile.matches ? mobilePointCount : pointCount))
  const depthMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })
  const geometry = sampleCloud(parts, count, depthMaterial, group)
  const uniforms = {
    uIntro: { value: reduced.matches ? 1 : 0 }, uSize: { value: dotSize }, uDpr: { value: 1 },
    uMouse: { value: new THREE.Vector2(2, 2) }, uMouseStrength: { value: 0 }, uAspect: { value: 1 },
  }
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 1
  group.add(points)
  const depthMeshes = group.children.filter(child => child.isMesh)
  host.appendChild(canvas)

  let frame = 0, lastTime = 0, elapsed = reduced.matches ? 1.5 : 0, angle = -.42, dragRotation = 0
  let visible = true, failed = false, disposed = false, pointerInside = false, dragId = null, dragX = 0
  const targetMouse = new THREE.Vector2(2, 2)
  const tilt = new THREE.Vector2()
  const targetTilt = new THREE.Vector2()
  const active = () => visible && !document.hidden && !failed && !disposed

  function draw(dt = 0) {
    if (!active()) return
    const staticFrame = reduced.matches
    const easing = 1 - Math.exp(-dt * 9)
    if (!staticFrame) {
      elapsed += dt
      if (dragId === null) angle += dt * rotationSpeed
      tilt.lerp(targetTilt, easing)
      if (pointerInside && uniforms.uMouseStrength.value < .01) uniforms.uMouse.value.copy(targetMouse)
      uniforms.uMouse.value.lerp(targetMouse, easing)
      uniforms.uMouseStrength.value = THREE.MathUtils.lerp(uniforms.uMouseStrength.value, pointerInside ? 1 : 0, easing)
    }
    uniforms.uIntro.value = staticFrame ? 1 : Math.min(elapsed / 1.5, 1)
    if (staticFrame) uniforms.uMouseStrength.value = 0
    group.rotation.set(staticFrame ? .045 : .045 + tilt.y * .12, staticFrame ? -.42 : angle + dragRotation + tilt.x * .27, -.035)
    for (const mesh of depthMeshes) mesh.visible = uniforms.uIntro.value >= .98
    renderer.render(scene, camera)
  }

  function tick(now) {
    frame = 0
    if (!active() || reduced.matches) return
    const dt = lastTime ? Math.min((now - lastTime) / 1000, .05) : 0
    lastTime = now
    draw(dt)
    frame = requestAnimationFrame(tick)
  }

  function updateLoop() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    lastTime = 0
    if (!active()) return
    if (reduced.matches) draw()
    else frame = requestAnimationFrame(tick)
  }

  function resize() {
    const width = host.clientWidth, height = host.clientHeight
    if (!width || !height || failed || disposed) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    uniforms.uDpr.value = dpr
    uniforms.uAspect.value = camera.aspect
    geometry.setDrawRange(0, Math.min(count, mobile.matches ? mobilePointCount : pointCount))
    if (reduced.matches) draw()
  }

  function pointerMove(event) {
    if (reduced.matches) return
    if (event.pointerType === 'touch') {
      if (dragId === event.pointerId) {
        dragRotation += (event.clientX - dragX) * .012
        dragX = event.clientX
      }
      return
    }
    const rect = host.getBoundingClientRect()
    targetMouse.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2)
    targetTilt.copy(targetMouse)
    pointerInside = true
  }
  function pointerLeave() { pointerInside = false; targetTilt.set(0, 0) }
  function pointerDown(event) {
    if (event.pointerType !== 'touch' || reduced.matches) return
    dragId = event.pointerId
    dragX = event.clientX
    host.setPointerCapture(event.pointerId)
  }
  function pointerUp(event) { if (event.pointerId === dragId) dragId = null }
  function contextLost(event) { event.preventDefault(); failed = true; updateLoop(); onFailure() }

  const events = { pointermove: pointerMove, pointerleave: pointerLeave, pointerdown: pointerDown, pointerup: pointerUp, pointercancel: pointerUp, lostpointercapture: pointerUp }
  for (const [type, handler] of Object.entries(events)) host.addEventListener(type, handler)
  canvas.addEventListener('webglcontextlost', contextLost)
  document.addEventListener('visibilitychange', updateLoop)
  reduced.addEventListener('change', updateLoop)
  window.addEventListener('resize', resize)
  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null
  resizeObserver?.observe(host)
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updateLoop() }) : null
  observer?.observe(host)
  renderer.debug.onShaderError = () => { failed = true; updateLoop(); onFailure() }
  resize()
  draw()
  if (!failed) onReady()
  updateLoop()

  return () => {
    disposed = true
    updateLoop()
    resizeObserver?.disconnect()
    observer?.disconnect()
    window.removeEventListener('resize', resize)
    reduced.removeEventListener('change', updateLoop)
    document.removeEventListener('visibilitychange', updateLoop)
    for (const [type, handler] of Object.entries(events)) host.removeEventListener(type, handler)
    canvas.removeEventListener('webglcontextlost', contextLost)
    for (const part of parts) part.geometry.dispose()
    geometry.dispose()
    material.dispose()
    depthMaterial.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
