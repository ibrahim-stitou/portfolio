/**
 * A picture made of points, in plain WebGL: every point belongs to picture A, and travels
 * either to its place in picture B or into a cloud of noise. The same field dissolves the portrait
 * into the film, and pours the film back into the portrait.
 */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Source = CanvasImageSource | string;

export const CLOUD = "cloud";

const VERT = `
precision highp float;
attribute vec2 uv;
attribute vec4 rnd;
attribute vec4 ca;
attribute vec4 cb;
uniform vec2 res, org, mouse;
uniform vec4 ra, rb;
uniform float dpr, k, time, toCloud, burst, stag, reach, push, sa, sb, fade, tail;
varying vec4 col;
varying float soft;
float ease(float x) { return x * x * x * (x * (x * 6. - 15.) + 10.); }
void main() {
  vec2 a = ra.xy + uv * ra.zw;
  float late = stag * clamp(distance(a, org) / reach, 0., 1.) + .14 * rnd.x;
  float e = ease(clamp(k * (1. + stag + .14) - late, 0., 1.));
  float mid = sin(3.14159 * e);
  // Box-Muller: the cloud has the same gaussian spread as the opening shot of the film.
  float r = sqrt(-2. * log(max(rnd.x, .0005))), th = 6.28318 * rnd.y;
  vec2 gauss = r * vec2(cos(th), sin(th));
  vec2 drift = vec2(sin(time * .5 + rnd.z * 40.), cos(time * .4 + rnd.w * 40.));
  vec2 b = mix(rb.xy + uv * rb.zw, rb.xy + rb.zw * (.5 + gauss * vec2(.33, .31)) + drift * 16., toCloud);
  vec2 p = mix(a, b, e);
  p += mid * burst * (gauss * .5 + drift * .3 + normalize(a - org + .01) * rnd.w);
  // The cursor parts the points around it.
  vec2 d = p - mouse;
  float f = exp(-dot(d, d) / 1100.) * push;
  p += (normalize(d + .01) * (3. + 11. * rnd.x) + gauss * 3.5) * f;
  gl_Position = vec4(p / res * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  float cloudSize = mix(1., 2.7, rnd.z * rnd.z);
  float s = mix(sa, mix(sb, cloudSize, toCloud), e);
  s = mix(s, min(s, 1.9), max(mid * .9, min(f * 1.2, .55)));
  gl_PointSize = max(1., s * dpr);
  col = mix(ca, cb, e);
  col.a *= fade * mix(1., mix(1., .35 + .65 * rnd.w, toCloud), e) * (1. - tail * smoothstep(.8, 1., e));
  soft = max(mid, toCloud * e);
}`;

const FRAG = `
precision mediump float;
varying vec4 col;
varying float soft;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float a = col.a * mix(1., 1. - smoothstep(.7, 1.05, d), soft);
  gl_FragColor = vec4(col.rgb * a, a);
}`;

export interface Frame {
  /** 0 = picture A, 1 = picture B or cloud. */
  k: number;
  time: number;
  from: Box;
  to: Box;
  origin?: { x: number; y: number };
  mouse?: { x: number; y: number };
  push?: number;
  burst?: number;
  stagger?: number;
  fade?: number;
  /** 1: points vanish on arrival (used when they land on something that is not a picture). */
  tail?: number;
}

export class PointField {
  readonly canvas = document.createElement("canvas");
  private gl: WebGLRenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private buffers: Record<"ca" | "cb", WebGLBuffer | null>;
  private toCloud = 0;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);
  private n: number;

  /** Throws when WebGL is unavailable: callers fall back to a plain fade. */
  constructor(
    private cols: number,
    private rows: number,
    private width: number,
    private height: number,
  ) {
    const gl = this.canvas.getContext("webgl", { alpha: true, antialias: false, depth: false });
    if (!gl) throw new Error("WebGL unavailable");
    this.gl = gl;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.canvas.setAttribute("aria-hidden", "true");
    Object.assign(this.canvas.style, { position: "absolute", inset: "0", width: `${width}px`, height: `${height}px`, pointerEvents: "none" });
    this.n = cols * rows;

    const program = gl.createProgram()!;
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("point shader failed to link");
    gl.useProgram(program);
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(program, i)!;
      this.u[name] = gl.getUniformLocation(program, name);
    }

    const uv = new Float32Array(this.n * 2);
    const rnd = new Float32Array(this.n * 4);
    for (let i = 0; i < this.n; i++) {
      uv[i * 2] = ((i % cols) + 0.5) / cols;
      uv[i * 2 + 1] = (Math.floor(i / cols) + 0.5) / rows;
      for (let j = 0; j < 4; j++) rnd[i * 4 + j] = Math.random();
    }
    const attribute = (name: string, size: number, type: number, data: ArrayBufferView | null) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (data) gl.bufferData(gl.ARRAY_BUFFER, data as BufferSource, gl.STATIC_DRAW);
      else gl.bufferData(gl.ARRAY_BUFFER, this.n * 4, gl.DYNAMIC_DRAW);
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, type, type === gl.UNSIGNED_BYTE, 0, 0);
      return buffer;
    };
    attribute("uv", 2, gl.FLOAT, uv);
    attribute("rnd", 4, gl.FLOAT, rnd);
    this.buffers = { ca: attribute("ca", 4, gl.UNSIGNED_BYTE, null), cb: attribute("cb", 4, gl.UNSIGNED_BYTE, null) };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Colours of picture A or B: an image, a video frame, or a flat colour. `radius` (0..0.5) rounds the corners. */
  paint(side: "a" | "b", source: Source, radius = 0) {
    const { cols, rows, gl } = this;
    let data: Uint8ClampedArray;
    if (source === CLOUD) {
      this.toCloud = 1;
      data = new Uint8ClampedArray(this.n * 4);
      for (let i = 0; i < this.n; i++) {
        const t = Math.random();
        const white = Math.random() < 0.08;
        data.set(white ? [255, 255, 255, 255] : [167 - 71 * t, 139 + 26 * t, 250, 255], i * 4);
      }
    } else {
      if (side === "b") this.toCloud = 0;
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.imageSmoothingQuality = "high";
      if (radius) {
        g.beginPath();
        const rx = cols * radius;
        const ry = rows * radius;
        g.moveTo(rx, 0);
        for (const [sx, sy, from] of [[1, 0, -0.5], [1, 1, 0], [0, 1, 0.5], [0, 0, 1]] as const)
          g.ellipse(sx ? cols - rx : rx, sy ? rows - ry : ry, rx, ry, 0, from * Math.PI, (from + 0.5) * Math.PI);
        g.clip();
      }
      if (typeof source === "string") {
        g.fillStyle = source;
        g.fillRect(0, 0, cols, rows);
      } else g.drawImage(source, 0, 0, cols, rows);
      data = g.getImageData(0, 0, cols, rows).data;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[side === "a" ? "ca" : "cb"]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(data.buffer));
  }

  draw({ k, time, from, to, origin, mouse, push = 0, burst = 0, stagger = 0.35, fade = 1, tail = 0 }: Frame) {
    const { gl, u, width, height, cols, rows } = this;
    const o = origin ?? { x: from.x + from.w / 2, y: from.y + from.h / 2 };
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.res, width, height);
    gl.uniform2f(u.org, o.x, o.y);
    gl.uniform2f(u.mouse, mouse?.x ?? -9999, mouse?.y ?? -9999);
    gl.uniform4f(u.ra, from.x, from.y, from.w, from.h);
    gl.uniform4f(u.rb, to.x, to.y, to.w, to.h);
    // Points overlap slightly at rest, so a still field is indistinguishable from the picture.
    const size = (b: Box) => Math.max(b.w / cols, b.h / rows) * 1.12;
    const values: Record<string, number> = {
      dpr: this.dpr, k, time, toCloud: this.toCloud, burst, stag: stagger, push, fade, tail,
      reach: Math.hypot(from.w, from.h) || 1, sa: size(from), sb: size(to),
    };
    for (const name in values) gl.uniform1f(u[name], values[name]);
    gl.drawArrays(gl.POINTS, 0, this.n);
  }

  destroy() {
    this.canvas.remove();
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

export const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
