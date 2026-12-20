// The map's GPU renderer: every disc is one instance of a quad whose fragment shader cuts a
// signed-distance circle (fill + status ring, antialiased), every link one instance of a quad
// stretched between two discs. Two instanced draw calls a frame, whatever the catalog's size.
//
// Built on the shared WebGL helpers (context attributes, program compile, instancing through
// WebGL2 or ANGLE_instanced_arrays). GLSL ES 1.00, so a WebGL1 context runs the same shaders.
import { createSequenceGl, glKind, type SequenceGl } from '../../webgl/context';
import { createInstancingSupport, type InstancingSupport } from '../../webgl/instancing';
import { compileProgram, type ShaderProgram } from '../../webgl/program';
import { productionStatusMeta } from '../../status';
import { MIN_DISC_PX } from '../picking';
import { EDGE_COLOR, EDGE_FOCUS_COLOR, hexToRgb, kindRgb, MAP_BACKGROUND } from '../style';

import type { MapModel } from '../model';
import type { MapRenderer, MapScene } from './types';

const NODE_VS = `
attribute vec2 aCorner;
attribute vec3 aDisc;
attribute vec3 aFill;
attribute vec4 aRing;
attribute vec2 aLook;
uniform vec2 uCamera;
uniform float uZoom;
uniform vec2 uView;
uniform float uMinPx;
uniform mediump float uAa;
varying vec2 vLocal;
varying float vRadius;
varying vec3 vFill;
varying vec4 vRing;
varying float vAlpha;
void main() {
  float r = max(aDisc.z * uZoom, uMinPx) * aLook.y;
  float outer = r + max(0.8, r * 0.12) + max(1.4, r * 0.22) + 2.0 * uAa;
  vec2 centre = (aDisc.xy - uCamera) * uZoom + uView * 0.5;
  vec2 p = centre + aCorner * outer;
  vec2 clip = p / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vLocal = aCorner * outer;
  vRadius = r;
  vFill = aFill;
  vRing = aRing;
  vAlpha = aLook.x;
}
`;

const NODE_FS = `
precision mediump float;
uniform mediump float uAa;
varying vec2 vLocal;
varying float vRadius;
varying vec3 vFill;
varying vec4 vRing;
varying float vAlpha;
void main() {
  float d = length(vLocal);
  float fill = 1.0 - smoothstep(vRadius - uAa, vRadius + uAa, d);
  float inner = vRadius + max(0.8, vRadius * 0.12);
  float outer = inner + max(1.4, vRadius * 0.22);
  float ring = smoothstep(inner - uAa, inner + uAa, d) * (1.0 - smoothstep(outer - uAa, outer + uAa, d));
  // Zoomed far out a ring would drown the kind colour: it fades in as the disc grows.
  ring *= vRing.a * smoothstep(3.0, 5.0, vRadius);
  float cover = (fill + ring) * vAlpha;
  if (cover < 0.003) discard;
  gl_FragColor = vec4((vFill * fill + vRing.rgb * ring) * vAlpha, cover);
}
`;

const EDGE_VS = `
attribute vec2 aCorner;
attribute vec4 aSeg;
attribute vec2 aLook;
uniform vec2 uCamera;
uniform float uZoom;
uniform vec2 uView;
uniform mediump float uAa;
varying float vAcross;
varying float vHalf;
varying float vAlpha;
varying float vFocus;
void main() {
  vec2 a = (aSeg.xy - uCamera) * uZoom + uView * 0.5;
  vec2 b = (aSeg.zw - uCamera) * uZoom + uView * 0.5;
  vec2 dir = b - a;
  float len = max(length(dir), 0.0001);
  vec2 normal = vec2(-dir.y, dir.x) / len;
  float halfWidth = mix(0.6, 1.1, aLook.y) + uAa;
  vec2 p = mix(a, b, aCorner.x) + normal * aCorner.y * halfWidth;
  vec2 clip = p / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vAcross = aCorner.y * halfWidth;
  vHalf = halfWidth;
  vAlpha = aLook.x;
  vFocus = aLook.y;
}
`;

const EDGE_FS = `
precision mediump float;
uniform mediump float uAa;
uniform vec3 uColor;
uniform vec3 uFocusColor;
varying float vAcross;
varying float vHalf;
varying float vAlpha;
varying float vFocus;
void main() {
  float cover = (1.0 - smoothstep(vHalf - 2.0 * uAa, vHalf, abs(vAcross))) * vAlpha;
  if (cover < 0.003) discard;
  gl_FragColor = vec4(mix(uColor, uFocusColor, vFocus) * cover, cover);
}
`;

// `uAa` is read by both stages, so it carries an explicit precision: the vertex stage defaults to
// highp, the fragment stage here to mediump, and GLSL ES 1.00 rejects a mismatch at link time.

/** Attribute locations, bound before link so the instancing divisors line up with them. */
const NODE_ATTRIBS = { aCorner: 0, aDisc: 1, aFill: 2, aRing: 3, aLook: 4 };
const EDGE_ATTRIBS = { aCorner: 0, aSeg: 1, aLook: 2 };
const NODE_STATIC = 10; // x, y, radius, fill rgb, ring rgb + has-ring
const FLOAT = 4;

interface Resources {
  node: ShaderProgram;
  edge: ShaderProgram;
  instancing: InstancingSupport;
  nodeCorners: WebGLBuffer;
  edgeCorners: WebGLBuffer;
  nodeStatic: WebGLBuffer;
  nodeLook: WebGLBuffer;
  edgeStatic: WebGLBuffer;
  edgeLook: WebGLBuffer;
}

function buffer(gl: SequenceGl, data: Float32Array, usage: number): WebGLBuffer {
  const handle = gl.createBuffer();
  if (!handle) throw new Error('catalog map: could not create a buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, handle);
  gl.bufferData(gl.ARRAY_BUFFER, data, usage);
  return handle;
}

function nodeStaticData(model: MapModel): Float32Array {
  const data = new Float32Array(model.nodes.length * NODE_STATIC);
  for (const node of model.nodes) {
    const o = node.index * NODE_STATIC;
    const fill = kindRgb(node.type);
    const ring = node.status ? hexToRgb(productionStatusMeta[node.status].color) : null;
    data.set([node.x, node.y, node.radius, ...fill, ...(ring ?? [0, 0, 0]), ring ? 1 : 0], o);
  }
  return data;
}

function edgeStaticData(model: MapModel): Float32Array {
  const data = new Float32Array(model.edges.length * 4);
  model.edges.forEach((edge, e) => {
    const a = model.nodes[edge.from]!;
    const b = model.nodes[edge.to]!;
    data.set([a.x, a.y, b.x, b.y], e * 4);
  });
  return data;
}

function createResources(gl: SequenceGl, model: MapModel): Resources | null {
  const instancing = createInstancingSupport(gl);
  if (!instancing) return null;
  const node = compileProgram(gl, NODE_VS, NODE_FS, NODE_ATTRIBS);
  const edge = compileProgram(gl, EDGE_VS, EDGE_FS, EDGE_ATTRIBS);
  return {
    node,
    edge,
    instancing,
    nodeCorners: buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW),
    edgeCorners: buffer(gl, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW),
    nodeStatic: buffer(gl, nodeStaticData(model), gl.STATIC_DRAW),
    nodeLook: buffer(gl, new Float32Array(model.nodes.length * 2), gl.DYNAMIC_DRAW),
    edgeStatic: buffer(gl, edgeStaticData(model), gl.STATIC_DRAW),
    edgeLook: buffer(gl, new Float32Array(Math.max(model.edges.length, 1) * 2), gl.DYNAMIC_DRAW),
  };
}

function deleteResources(gl: SequenceGl, resources: Resources): void {
  gl.deleteProgram(resources.node.handle);
  gl.deleteProgram(resources.edge.handle);
  for (const handle of [
    resources.nodeCorners,
    resources.edgeCorners,
    resources.nodeStatic,
    resources.nodeLook,
    resources.edgeStatic,
    resources.edgeLook,
  ]) {
    gl.deleteBuffer(handle);
  }
}

/** Points `location` at `size` floats of `handle`, per vertex (divisor 0) or per instance (1). */
function attribute(
  gl: SequenceGl,
  instancing: InstancingSupport,
  handle: WebGLBuffer,
  location: number,
  size: number,
  stride: number,
  offset: number,
  divisor: number,
): void {
  gl.bindBuffer(gl.ARRAY_BUFFER, handle);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * FLOAT, offset * FLOAT);
  instancing.divisor(location, divisor);
}

/** Divisors outlive the draw on WebGL1 (no VAO): put every location back to per-vertex. */
function resetAttributes(gl: SequenceGl, instancing: InstancingSupport, count: number): void {
  for (let location = 0; location < count; location += 1) {
    instancing.divisor(location, 0);
    gl.disableVertexAttribArray(location);
  }
}

/**
 * Null when the canvas gives no WebGL context, or one without instancing: the caller falls back
 * to the 2D renderer on a fresh canvas.
 */
export function createGlMapRenderer(
  canvas: HTMLCanvasElement,
  model: MapModel,
): MapRenderer | null {
  const gl = createSequenceGl(canvas);
  if (!gl) return null;
  let resources: Resources | null;
  try {
    resources = createResources(gl, model);
  } catch {
    resources = null;
  }
  if (!resources) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  let lost = false;
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    resources = null;
  };
  const onRestored = () => {
    lost = false;
    try {
      resources = createResources(gl, model);
    } catch {
      resources = null;
    }
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  const background = hexToRgb(MAP_BACKGROUND);
  const edgeColor = hexToRgb(EDGE_COLOR);
  const focusColor = hexToRgb(EDGE_FOCUS_COLOR);
  const nodeLook = new Float32Array(model.nodes.length * 2);
  const edgeLook = new Float32Array(Math.max(model.edges.length, 1) * 2);

  const setCommon = (program: ShaderProgram, scene: MapScene) => {
    const u = program.uniforms;
    gl.uniform2f(u.get('uCamera') ?? null, scene.camera.x, scene.camera.y);
    gl.uniform1f(u.get('uZoom') ?? null, scene.camera.zoom);
    gl.uniform2f(u.get('uView') ?? null, scene.view.width, scene.view.height);
    gl.uniform1f(u.get('uAa') ?? null, scene.view.width / Math.max(scene.width, 1));
  };

  return {
    kind: glKind(gl) === 'webgl2' ? 'webgl2' : 'webgl',
    model,
    draw(scene) {
      if (lost || !resources || gl.isContextLost()) return;
      const r = resources;
      const { emphasis } = scene;
      gl.viewport(0, 0, scene.width, scene.height);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(background[0], background[1], background[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      if (model.edges.length > 0) {
        for (let e = 0; e < model.edges.length; e += 1) {
          edgeLook[e * 2] = emphasis.edgeAlpha[e] ?? 0;
          edgeLook[e * 2 + 1] = emphasis.edgeFocus[e] ?? 0;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, r.edgeLook);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, edgeLook);
        gl.useProgram(r.edge.handle);
        setCommon(r.edge, scene);
        gl.uniform3f(r.edge.uniforms.get('uColor') ?? null, ...edgeColor);
        gl.uniform3f(r.edge.uniforms.get('uFocusColor') ?? null, ...focusColor);
        attribute(gl, r.instancing, r.edgeCorners, EDGE_ATTRIBS.aCorner, 2, 2, 0, 0);
        attribute(gl, r.instancing, r.edgeStatic, EDGE_ATTRIBS.aSeg, 4, 4, 0, 1);
        attribute(gl, r.instancing, r.edgeLook, EDGE_ATTRIBS.aLook, 2, 2, 0, 1);
        r.instancing.drawArrays(gl.TRIANGLE_STRIP, 0, 4, model.edges.length);
        resetAttributes(gl, r.instancing, 3);
      }

      for (let i = 0; i < model.nodes.length; i += 1) {
        nodeLook[i * 2] = emphasis.nodeAlpha[i] ?? 0;
        nodeLook[i * 2 + 1] = emphasis.nodeScale[i] ?? 0;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, r.nodeLook);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nodeLook);
      gl.useProgram(r.node.handle);
      setCommon(r.node, scene);
      gl.uniform1f(r.node.uniforms.get('uMinPx') ?? null, MIN_DISC_PX);
      attribute(gl, r.instancing, r.nodeCorners, NODE_ATTRIBS.aCorner, 2, 2, 0, 0);
      attribute(gl, r.instancing, r.nodeStatic, NODE_ATTRIBS.aDisc, 3, NODE_STATIC, 0, 1);
      attribute(gl, r.instancing, r.nodeStatic, NODE_ATTRIBS.aFill, 3, NODE_STATIC, 3, 1);
      attribute(gl, r.instancing, r.nodeStatic, NODE_ATTRIBS.aRing, 4, NODE_STATIC, 6, 1);
      attribute(gl, r.instancing, r.nodeLook, NODE_ATTRIBS.aLook, 2, 2, 0, 1);
      r.instancing.drawArrays(gl.TRIANGLE_STRIP, 0, 4, model.nodes.length);
      resetAttributes(gl, r.instancing, 5);
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (resources && !gl.isContextLost()) deleteResources(gl, resources);
      resources = null;
    },
  };
}
