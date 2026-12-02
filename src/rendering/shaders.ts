import type { InstrumentId } from '../content/types.js';

const SHARED_HEADER = /* wgsl */ `
struct Uniforms {
  viewport_time : vec4<f32>, // xy = size px, z = time sec, w = reduced_motion
  pointer_seed  : vec4<f32>, // xy = pointer [0..1], z = seed, w = dpr
  params        : vec4<f32>, // experiment-specific parameters
};

@group(0) @binding(0) var<uniform> u : Uniforms;

struct VertexOutput {
  @builtin(position) pos : vec4<f32>,
  @location(0) uv : vec2<f32>,
};

@vertex
fn vs_main(@builtin(vertex_index) idx : u32) -> VertexOutput {
  var positions = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>( 3.0, -1.0),
    vec2<f32>(-1.0,  3.0)
  );
  var out : VertexOutput;
  let p = positions[idx];
  out.pos = vec4<f32>(p, 0.0, 1.0);
  out.uv = p * 0.5 + vec2<f32>(0.5, 0.5);
  return out;
}

fn polygon_sdf(p : vec2<f32>, n_in : f32, r : f32) -> f32 {
  let n = max(3.0, floor(n_in + 0.5));
  let an = 3.14159265 / n;
  let he = r * tan(an);
  let bn = (atan2(p.y, p.x) + 6.2831853) % (2.0 * an) - an;
  let q = vec2<f32>(length(p) * cos(bn) - r, abs(length(p) * sin(bn)) - he);
  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0);
}
`;

const HERO_OBSERVATORY_FRAG = /* wgsl */ `
@fragment
fn fs_main(in : VertexOutput) -> @location(0) vec4<f32> {
  let res = max(u.viewport_time.xy, vec2<f32>(1.0));
  let aspect = res.x / res.y;
  let uv = in.uv;
  let p = (uv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0);
  let ptr = (u.pointer_seed.xy - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0);
  let t = u.viewport_time.z * 0.35;

  let freq = u.params.x;
  let aperture = u.params.y;
  let coherence = u.params.z;

  let d0 = length(p - ptr * 0.55);
  let d1 = length(p + ptr * 0.35);
  let wave_a = cos(d0 * freq * 6.28318 - t * 1.4);
  let wave_b = cos(d1 * (freq * 1.27) * 6.28318 + t * 0.9);
  let interference = mix(wave_a, wave_a * wave_b, coherence);

  let nodal = exp(-abs(interference) * 6.5);
  let ring = exp(-abs(length(p) - aperture * 0.62) * 34.0);
  let outer_ring = exp(-abs(length(p) - aperture * 0.86) * 52.0);
  let envelope = exp(-dot(p, p) / (aperture * aperture * 0.95 + 0.14));

  // Fine vernier hairline axes
  let axis_x = exp(-abs(p.y) * 260.0) * 0.22;
  let axis_y = exp(-abs(p.x) * 260.0) * 0.22;
  let tick_x = exp(-abs(fract(p.x * 12.0 + 0.5) - 0.5) * 90.0) * exp(-abs(p.y) * 45.0) * 0.35;
  let tick_y = exp(-abs(fract(p.y * 12.0 + 0.5) - 0.5) * 90.0) * exp(-abs(p.x) * 45.0) * 0.35;

  let bg = vec3<f32>(0.055, 0.072, 0.088);
  let teal = vec3<f32>(0.24, 0.57, 0.55);
  let brass = vec3<f32>(0.85, 0.60, 0.29);
  let bone = vec3<f32>(0.94, 0.92, 0.87);

  var col = bg;
  col += teal * (nodal * envelope * 0.68);
  col += brass * (ring * 0.85 + pow(max(0.0, interference), 6.0) * envelope * 0.35);
  col += bone * (outer_ring * 0.42 + axis_x + axis_y + tick_x + tick_y);

  // Subtle radial vignette
  col *= 1.0 - smoothstep(0.65, 1.45, length(p)) * 0.35;
  return vec4<f32>(col, 1.0);
}
`;

const APERTURE_CAUSTICS_FRAG = /* wgsl */ `
@fragment
fn fs_main(in : VertexOutput) -> @location(0) vec4<f32> {
  let res = max(u.viewport_time.xy, vec2<f32>(1.0));
  let aspect = res.x / res.y;
  let p = (in.uv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0);
  let ptr = (u.pointer_seed.xy - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0);
  let t = u.viewport_time.z * 0.42;

  let blades = u.params.x;
  let focal = u.params.y;
  let disp = u.params.z * 0.045;
  let exposure = u.params.w;

  let q = p - ptr * 0.35;
  let rot = t * 0.12;
  let c = cos(rot);
  let s = sin(rot);
  let rq = vec2<f32>(c * q.x - s * q.y, s * q.x + c * q.y);

  let d_r = polygon_sdf(rq + vec2<f32>(disp, 0.0), blades, 0.28 * focal);
  let d_g = polygon_sdf(rq, blades, 0.28 * focal);
  let d_b = polygon_sdf(rq - vec2<f32>(disp, 0.0), blades, 0.28 * focal);

  let angle = atan2(rq.y, rq.x);
  let spike = pow(abs(cos(angle * floor(blades + 0.5) * 0.5)), 14.0) * exp(-length(rq) * 2.6);

  let ring_r = exp(-abs(d_r) * 26.0) + exp(-abs(d_r - 0.11 * focal) * 18.0) * 0.55;
  let ring_g = exp(-abs(d_g) * 26.0) + exp(-abs(d_g - 0.11 * focal) * 18.0) * 0.55;
  let ring_b = exp(-abs(d_b) * 26.0) + exp(-abs(d_b - 0.11 * focal) * 18.0) * 0.55;

  let caustic = pow(0.5 + 0.5 * cos(length(rq) * 18.0 / max(focal, 0.25) - t * 1.4), 4.0) * exp(-length(rq) * 2.1);

  let bg = vec3<f32>(0.052, 0.068, 0.084);
  let warm = vec3<f32>(0.88, 0.62, 0.30);
  let mid = vec3<f32>(0.93, 0.90, 0.84);
  let cool = vec3<f32>(0.26, 0.62, 0.59);

  var col = bg;
  col += warm * (ring_r * 0.58 + spike * 0.45) * exposure;
  col += mid * (ring_g * 0.42 + caustic * 0.35) * exposure;
  col += cool * (ring_b * 0.56 + caustic * 0.48) * exposure;

  let crosshair = (exp(-abs(p.x) * 220.0) + exp(-abs(p.y) * 220.0)) * 0.14;
  col += mid * crosshair;
  return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`;

const CHLADNI_RESONANCE_FRAG = /* wgsl */ `
@fragment
fn fs_main(in : VertexOutput) -> @location(0) vec4<f32> {
  let res = max(u.viewport_time.xy, vec2<f32>(1.0));
  let aspect = res.x / res.y;
  let p = (in.uv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0) * 1.65;
  let ptr = (u.pointer_seed.xy - vec2<f32>(0.5)) * 1.4;
  let t = u.viewport_time.z * 0.5;

  let n = u.params.x;
  let m = u.params.y;
  let coupling = u.params.z;
  let sharpness = u.params.w;

  let pi = 3.14159265;
  let px = p.x + ptr.x * 0.16;
  let py = p.y + ptr.y * 0.16;

  let u_val = cos(n * pi * px + t * 0.25) * cos(m * pi * py - t * 0.18)
            - coupling * cos(m * pi * px - t * 0.15) * cos(n * pi * py + t * 0.22);

  let width = mix(0.24, 0.045, sharpness);
  let nodal = exp(-abs(u_val) / width);
  let antinode = smoothstep(0.35, 1.4, abs(u_val));

  let plate_mask = smoothstep(0.98, 0.94, max(abs(p.x / max(aspect, 1.0)), abs(p.y)));

  let bg = vec3<f32>(0.058, 0.074, 0.086);
  let plate_tint = vec3<f32>(0.11, 0.16, 0.18);
  let brass = vec3<f32>(0.86, 0.61, 0.30);
  let bone = vec3<f32>(0.95, 0.93, 0.88);
  let teal = vec3<f32>(0.24, 0.56, 0.54);

  var col = mix(bg, plate_tint, antinode * 0.45 * plate_mask);
  col += mix(teal, brass, 0.5 + 0.5 * sin(u_val * 2.5)) * (nodal * 0.72 * plate_mask);
  col += bone * (pow(nodal, 3.0) * 0.65 * plate_mask);

  // Subtle boundary frame
  let frame = exp(-abs(max(abs(p.x / max(aspect, 1.0)), abs(p.y)) - 0.95) * 85.0);
  col += bone * frame * 0.35;
  return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`;

const MORPHOGENETIC_ADVECTION_FRAG = /* wgsl */ `
fn stream_psi(p : vec2<f32>, scale : f32, vort : f32, visc : f32, t : f32, ptr : vec2<f32>) -> f32 {
  let damp = 1.0 - visc * 0.55;
  let base = sin(p.x * scale + t) * cos(p.y * scale - t * 0.8)
           + 0.5 * damp * sin((p.x * 1.9 - p.y * 1.4) * scale + t * 1.2)
           + 0.28 * damp * cos((p.x * 2.7 + p.y * 2.2) * scale - t * 0.7);
  let d = p - ptr;
  let dipole = vort * 0.45 * log(dot(d, d) + 0.045);
  return base + dipole;
}

@fragment
fn fs_main(in : VertexOutput) -> @location(0) vec4<f32> {
  let res = max(u.viewport_time.xy, vec2<f32>(1.0));
  let aspect = res.x / res.y;
  var p = (in.uv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0) * 1.8;
  let ptr = (u.pointer_seed.xy - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0) * 1.4;
  let t = u.viewport_time.z * 0.28;

  let scale = u.params.x;
  let vort = u.params.y;
  let visc = u.params.z;
  let contrast = u.params.w;

  let eps = 0.015;
  for (var i = 0; i < 3; i = i + 1) {
    let dy = (stream_psi(p + vec2<f32>(0.0, eps), scale, vort, visc, t, ptr)
            - stream_psi(p - vec2<f32>(0.0, eps), scale, vort, visc, t, ptr)) / (2.0 * eps);
    let dx = (stream_psi(p + vec2<f32>(eps, 0.0), scale, vort, visc, t, ptr)
            - stream_psi(p - vec2<f32>(eps, 0.0), scale, vort, visc, t, ptr)) / (2.0 * eps);
    p += vec2<f32>(dy, -dx) * 0.035;
  }

  let field = stream_psi(p, scale, vort, visc, t, ptr);
  let bands = abs(sin(field * (4.5 + contrast * 5.0)));
  let ridge = pow(1.0 - bands, mix(2.0, 6.5, contrast));

  let bg = vec3<f32>(0.056, 0.072, 0.085);
  let teal = vec3<f32>(0.21, 0.54, 0.52);
  let brass = vec3<f32>(0.84, 0.59, 0.29);
  let bone = vec3<f32>(0.93, 0.91, 0.86);

  var col = bg + teal * (0.28 * (0.5 + 0.5 * cos(field * 2.2)));
  col += mix(teal, brass, smoothstep(-0.6, 0.8, field)) * ridge * 0.9;
  col += bone * pow(ridge, 3.0) * 0.4;

  // Dipole reticle highlight
  let r_ptr = length((in.uv - vec2<f32>(0.5)) * vec2<f32>(aspect, 1.0) * 1.8 - ptr);
  col += brass * exp(-abs(r_ptr - 0.12) * 55.0) * 0.65;

  return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`;

const PARAMETRIC_GRID_FRAG = /* wgsl */ `
@fragment
fn fs_main(in : VertexOutput) -> @location(0) vec4<f32> {
  let res = max(u.viewport_time.xy, vec2<f32>(1.0));
  let uv = in.uv;
  let ptr = u.pointer_seed.xy;
  let t = u.viewport_time.z * 0.25;

  let subdiv = max(2.0, floor(u.params.x + 0.5));
  let ratio = clamp(u.params.y, 0.25, 0.78);
  let tension = u.params.z;
  let weight = u.params.w;

  let gx = uv.x * subdiv;
  let gy = uv.y * subdiv;
  let fx = fract(gx);
  let fy = fract(gy);

  let line_x = exp(-min(fx, 1.0 - fx) * 48.0) + exp(-abs(fx - ratio) * 58.0) * 0.65;
  let line_y = exp(-min(fy, 1.0 - fy) * 48.0) + exp(-abs(fy - ratio) * 58.0) * 0.65;

  let dist_ptr = length(uv - ptr);
  let field = exp(-dist_ptr * (2.2 + tension * 2.5));
  let harmonic = 0.5 + 0.5 * cos((floor(gx) * 1.3 + floor(gy) * 2.1 + u.pointer_seed.z * 0.01) + t * 0.4);

  let bg = vec3<f32>(0.06, 0.075, 0.09);
  let slate = vec3<f32>(0.13, 0.17, 0.20);
  let brass = vec3<f32>(0.85, 0.60, 0.30);
  let teal = vec3<f32>(0.24, 0.56, 0.54);
  let bone = vec3<f32>(0.94, 0.92, 0.87);

  var col = mix(bg, slate, harmonic * 0.55 + field * 0.35);
  col += teal * (field * 0.38 * weight);
  col += bone * (max(line_x, line_y) * 0.45 * weight);
  col += brass * exp(-abs(dist_ptr - 0.11) * 75.0) * 0.75;

  return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`;

export function getShaderSource(id: InstrumentId): string {
  switch (id) {
    case 'aperture-caustics':
      return `${SHARED_HEADER}\n${APERTURE_CAUSTICS_FRAG}`;
    case 'chladni-resonance':
    case 'dir-harmonic-field':
      return `${SHARED_HEADER}\n${CHLADNI_RESONANCE_FRAG}`;
    case 'morphogenetic-advection':
      return `${SHARED_HEADER}\n${MORPHOGENETIC_ADVECTION_FRAG}`;
    case 'parametric-grid-synthesis':
    case 'dir-monograph-atelier':
      return `${SHARED_HEADER}\n${PARAMETRIC_GRID_FRAG}`;
    case 'hero-observatory':
    case 'dir-calibrated-slate':
    case 'dir-optical-vernier':
    default:
      return `${SHARED_HEADER}\n${HERO_OBSERVATORY_FRAG}`;
  }
}
