/** Draws the moving water away from the page's own thread, so nothing it does can hold up scrolling. */

const VERTEX = `#version 300 es
uniform vec4 box;
out vec2 at;
void main() {
  at = mix(box.xy, box.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = vec4(vec2(gl_VertexID & 1, 1 - (gl_VertexID >> 1)) * 2.0 - 1.0, 0.0, 1.0);
}`

/* Two copies of the photo slide along the stream. Each one fades out before it starts again, so there is no visible loop. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform sampler2D map;
uniform float time;
uniform float dark;
in vec2 at;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec4 slide(vec2 flow, float phase, vec2 seed) {
  vec2 from = at - flow * (phase - 0.5);
  // Long thin streaks, brighter and darker, that travel with the water.
  float streaks = 0.8 + 0.4 * noise(from * vec2(230.0, 26.0) + seed);
  // Close to a bank this would pull in rock, so it counts for less there.
  return vec4(texture(photo, from).rgb * streaks, smoothstep(0.1, 0.7, texture(map, from).b));
}
void main() {
  vec3 here = texture(map, at).rgb;
  if (here.b < 0.02) discard;
  vec2 stream = (here.rg * 255.0 - 128.0) / 127.0;
  vec2 flow = stream * vec2(0.06, 0.09);
  float start = time * 0.85 + noise(at * vec2(9.0, 5.0)) * 0.7;
  float one = fract(start), two = fract(start + 0.5);
  float share = abs(one * 2.0 - 1.0);
  vec4 a = slide(flow, one, vec2(0.0)), b = slide(flow, two, vec2(17.0, 9.0));
  vec3 still = texture(photo, at).rgb;
  vec3 water = mix(mix(still, a.rgb, a.a), mix(still, b.rgb, b.a), share);
  water = mix(water, vec3(dot(water, vec3(0.2126, 0.7152, 0.0722)) * 0.5), dark);
  color = vec4(water, 1.0) * smoothstep(0.02, 0.6, here.b);
}`

/** Decoded away from the page's own thread, so scrolling doesn't stall. */
async function load(src: string, width?: number) {
  const blob = await (await fetch(src)).blob()
  return createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none', resizeWidth: width, resizeQuality: 'high' })
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 60))

/** Gets the graphics card ready in small steps and returns how to draw a frame, or nothing when the device can't. */
async function prepare(canvas: OffscreenCanvas, photo: ImageBitmap, map: ImageBitmap, box: number[]) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  // Asking for the result stops the page until it is ready, so give it time first.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  for (let tries = 0; parallel && tries < 30 && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR); tries++) await wait()
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  await wait()
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  ;[photo, map].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, image)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  })
  gl.uniform1i(uniform('photo'), 0)
  gl.uniform1i(uniform('map'), 1)
  gl.uniform4fv(uniform('box'), box)
  const time = uniform('time')
  const dark = uniform('dark')
  return (seconds: number, darkness: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(time, seconds)
    gl.uniform1f(dark, darkness)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}

export type WaterMessage =
  | { canvas: OffscreenCanvas; src: string; map: string; box: [number, number, number, number]; width: number }
  | { near: boolean; dark: boolean }

const page = self as unknown as { postMessage: (message: 'ready') => void; onmessage: ((event: MessageEvent<WaterMessage>) => void) | null }

let draw: Awaited<ReturnType<typeof prepare>>
let near = false
let dark = false
let darkness = 0
let last = 0
let frame = 0

const tick = (now: number) => {
  // Darkens together with the photo, which takes 900 ms.
  const change = Math.min(now - last, 50) / 900
  last = now
  darkness = Math.max(0, Math.min(1, darkness + (dark ? change : -change)))
  const left = 1 - darkness
  draw?.(now / 1000, 1 - left * left)
  frame = requestAnimationFrame(tick)
}
const update = () => {
  cancelAnimationFrame(frame)
  if (near && draw) frame = requestAnimationFrame(tick)
}

page.onmessage = async ({ data }) => {
  if ('near' in data) {
    near = data.near
    dark = data.dark
    return update()
  }
  const { canvas, box } = data
  const [left, top, right, bottom] = box
  try {
    const [photo, map] = await Promise.all([load(data.src, data.width), load(data.map)])
    canvas.width = Math.round(photo.width * (right - left))
    canvas.height = Math.round(photo.height * (bottom - top))
    draw = await prepare(canvas, photo, map, box)
    photo.close()
    map.close()
  } catch {
    // The photo is complete without the water.
  }
  if (!draw) return
  canvas.addEventListener('webglcontextlost', () => {
    draw = undefined
    update()
  })
  draw(0, dark ? 1 : 0)
  page.postMessage('ready')
  update()
}
