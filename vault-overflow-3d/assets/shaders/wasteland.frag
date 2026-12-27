precision highp float;

varying vec3 v_norm;
varying vec3 v_worldPos;
varying vec3 v_localPos;

uniform vec3 u_color;
uniform vec3 u_camPos;
uniform int u_type;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float hexGrid(vec2 uv) {
  vec2 r = vec2(1.0, 1.73205);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  float edge = 0.5 - max(abs(gv.x), dot(abs(gv), normalize(vec2(1.0, 1.73205))));
  return smoothstep(0.06, 0.015, edge);
}

void main() {
  vec3 N = normalize(v_norm);
  vec3 V = normalize(u_camPos - v_worldPos);

  // Режим 1: Земля Пустоши с трещинами, дорогой и радиационным туманом
  if (u_type == 1) {
    float n1 = noise(v_worldPos.xz * 0.45);
    float n2 = noise(v_worldPos.xz * 2.2);
    float cracks = smoothstep(0.46, 0.50, abs(n1 - n2));

    vec2 grid = abs(fract(v_worldPos.xz * 0.12 - 0.5) - 0.5) / 0.018;
    float roadLine = 1.0 - min(min(grid.x, grid.y), 1.0);

    vec3 drySoil = mix(vec3(0.16, 0.14, 0.10), vec3(0.24, 0.21, 0.15), n1);
    vec3 cracked = mix(vec3(0.07, 0.06, 0.05), drySoil, cracks);
    vec3 surface = mix(cracked, vec3(0.12, 0.13, 0.12), roadLine * 0.55);

    float fog = exp(-length(v_worldPos.xz - u_camPos.xz) * 0.025);
    vec3 radFog = vec3(0.13, 0.17, 0.12);
    gl_FragColor = vec4(mix(radFog, surface, fog), 1.0);
    return;
  }

  // Режим 2: ЭЛТ-экран терминала Vault-Overflow
  if (u_type == 2) {
    float scanline = 0.75 + 0.25 * sin(v_worldPos.y * 45.0 - u_time * 8.0);
    gl_FragColor = vec4(u_color * scanline * 1.35, 1.0);
    return;
  }

  // Режим 3: Объёмный 3D гексагональный щит вокруг персонажа
  if (u_type == 3) {
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);
    vec2 sphUV = vec2(atan(v_localPos.z, v_localPos.x), acos(clamp(v_localPos.y, -1.0, 1.0)));
    float hex = hexGrid(sphUV * vec2(7.0, 5.5) + vec2(u_time * 0.35, 0.0));
    float pulse = 0.6 + 0.4 * sin(v_localPos.y * 8.0 - u_time * 5.0);

    vec3 baseCyan = vec3(0.05, 0.55, 0.95);
    vec3 rimWhite = vec3(0.75, 0.96, 1.0);
    vec3 col = mix(baseCyan, rimWhite, clamp(fresnel + hex * 0.55, 0.0, 1.0));
    float alpha = clamp(0.14 + fresnel * 0.72 + hex * 0.65 * pulse, 0.0, 0.92);

    gl_FragColor = vec4(col * 1.35, alpha);
    return;
  }

  // Режим 0: Стандартный рендер 3D-объектов (персонаж, верстаки, враги)
  vec3 L = normalize(vec3(0.55, 0.9, 0.45));
  float diff = max(dot(N, L), 0.24);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 28.0);
  gl_FragColor = vec4(u_color * diff + vec3(0.22) * spec, 1.0);
}
