// Home backdrop: a slow, soft aurora drawn in a WebGL fragment shader behind the glass cards.
// Original code, no assets, no network. Falls back to the CSS gradient when WebGL is missing,
// pauses when the page is hidden, and draws one still frame for people who ask for less motion.
const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
const FS = `precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float dark;
float glow(vec2 uv, vec2 c, float k) { vec2 d = uv - c; return k / (dot(d, d) + 0.18); }
void main() {
  vec2 uv = gl_FragCoord.xy / r.y;            // y in 0..1, x in 0..aspect
  vec2 par = (m - 0.5) * 0.08;
  float ar = r.x / r.y;
  float a = glow(uv, vec2(ar * 0.22 + 0.10 * sin(t * 0.11) + par.x, 0.80 + 0.08 * cos(t * 0.13) + par.y), 0.26);
  float b = glow(uv, vec2(ar * 0.85 + 0.12 * cos(t * 0.09), 0.35 + 0.10 * sin(t * 0.07) + par.y), 0.26);
  float c = glow(uv, vec2(ar * 0.50 + 0.15 * sin(t * 0.05 + 1.3), 0.05 + 0.06 * cos(t * 0.10)), 0.24);
  vec3 c1 = vec3(0.17, 0.33, 0.90), c2 = vec3(0.55, 0.30, 0.90), c3 = vec3(0.10, 0.78, 0.66);
  vec3 base = mix(vec3(0.90, 0.93, 1.00), vec3(0.06, 0.08, 0.11), dark);
  float s = mix(0.42, 0.30, dark);                  // tint by mixing, not adding: adding clips to white
  vec3 col = mix(base, c1, clamp(a * s, 0.0, 0.9));
  col = mix(col, c2, clamp(b * s, 0.0, 0.9));
  col = mix(col, c3, clamp(c * s, 0.0, 0.9));
  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
  return s;
}

// Returns a stop() function, or null when WebGL is unavailable (the CSS gradient stays).
export function startHomeScene(canvas) {
  let gl;
  try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false }); } catch { return null; }
  if (!gl) return null;
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch { return null; }

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const uR = U('r'), uT = U('t'), uM = U('m'), uDark = U('dark');

  // Theme: read the page's --bg so the aurora matches light and dark modes.
  const bgHex = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  const dark = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.test(bgHex)
    ? (parseInt(bgHex.slice(1, 3), 16) * 0.3 + parseInt(bgHex.slice(3, 5), 16) * 0.6 + parseInt(bgHex.slice(5, 7), 16) * 0.1) < 128 : false;
  gl.uniform1f(uDark, dark ? 1 : 0);

  // One still frame for reduced motion and for Save-Data (slow or metered connections, often low-end phones).
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  const mouse = [0.5, 0.5];
  const onMove = e => { mouse[0] = e.clientX / innerWidth; mouse[1] = 1 - e.clientY / innerHeight; };
  if (!still) addEventListener('pointermove', onMove, { passive: true });

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(innerWidth * dpr)), h = Math.max(1, Math.round(innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uR, w, h);
  };
  const draw = time => {
    size();
    gl.uniform1f(uT, time);
    gl.uniform2f(uM, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0, stopped = false;
  const loop = ts => {
    if (stopped) return;
    if (!canvas.isConnected) return stop();       // the view was replaced: release everything
    if (!document.hidden) draw(ts / 1000);
    raf = requestAnimationFrame(loop);
  };
  const onVis = () => { if (!document.hidden && !stopped && !raf) raf = requestAnimationFrame(loop); };
  const onResize = () => { if (still) draw(0); };
  function stop() {
    stopped = true; cancelAnimationFrame(raf);
    removeEventListener('pointermove', onMove); removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
  }
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVis);

  if (still) draw(0); else raf = requestAnimationFrame(loop);
  return stop;
}
