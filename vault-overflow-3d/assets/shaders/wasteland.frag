precision highp float;

varying vec3 v_norm;
varying vec3 v_worldPos;
varying vec3 v_localPos;

uniform vec3 u_color;
uniform vec3 u_camPos;
uniform int u_type;
uniform float u_time;
uniform float u_fogScale; // 1 = обычный туман, ~0.3 в прицеле снайперки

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

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    amp *= 0.5;
  }
  return v;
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

  // Цикл дня/ночи: полный круг ~7.5 мин, старт утром — день длиннее, ночь читаемая. dayFactor: 0 = ночь, 1 = день.
  float sunPhase = 0.85 + u_time * 0.014;
  float sunSin = sin(sunPhase);
  float dayFactor = smoothstep(-0.22, 0.38, sunSin);
  vec3 sunDir = normalize(vec3(cos(sunPhase) * 0.62, sunSin, -0.78));

  // Режим 4: дневное небо Аппалачей — голубая дымка, мягкие облака, солнце сквозь дымку.
  if (u_type == 4) {
    vec3 dir = normalize(v_localPos);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    vec3 horizon = mix(vec3(0.16, 0.19, 0.26), vec3(0.84, 0.76, 0.60), dayFactor);
    vec3 zenith = mix(vec3(0.045, 0.07, 0.16), vec3(0.35, 0.55, 0.76), dayFactor);
    vec3 col = mix(horizon, zenith, pow(h, 1.25));

    float sunAmount = max(dot(dir, sunDir), 0.0);
    float sunVisible = smoothstep(-0.08, 0.12, sunSin);
    col += vec3(1.0, 0.85, 0.58) * pow(sunAmount, 140.0) * 0.9 * sunVisible;
    col += vec3(0.95, 0.78, 0.52) * pow(sunAmount, 6.0) * 0.14 * sunVisible;
    // Закатное/рассветное свечение у горизонта
    float lowSun = 1.0 - smoothstep(0.0, 0.45, abs(sunSin));
    float sunsetAim = max(dot(dir, normalize(vec3(sunDir.x, 0.12, sunDir.z))), 0.0);
    col += vec3(0.95, 0.45, 0.18) * pow(sunsetAim, 3.0) * lowSun * 0.55;

    vec2 cloudUv = dir.xz / max(dir.y + 0.18, 0.12) * 1.35 + vec2(u_time * 0.008, 0.0);
    float clouds = fbm(cloudUv * 1.6);
    float cloudMask = smoothstep(0.46, 0.72, clouds) * smoothstep(0.02, 0.28, dir.y);
    col = mix(col, vec3(0.95, 0.94, 0.89), cloudMask * 0.6 * (0.25 + 0.75 * dayFactor));

    // Звёзды ночью
    vec3 starCell = floor(dir * 220.0);
    float starHash = fract(sin(dot(starCell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    float stars = step(0.997, starHash) * (1.0 - dayFactor) * smoothstep(0.05, 0.45, dir.y);
    col += vec3(0.9, 0.95, 1.0) * stars * 0.8;

    vec3 horizonFog = mix(vec3(0.15, 0.18, 0.23), vec3(0.58, 0.66, 0.58), dayFactor);
    col = mix(horizonFog, col, smoothstep(-0.08, 0.02, dir.y));
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  vec3 V = normalize(u_camPos - v_worldPos);
  float camDist = length(u_camPos - v_worldPos);
  vec3 fogColor = mix(vec3(0.15, 0.18, 0.23), vec3(0.58, 0.66, 0.58), dayFactor);

  // Режим 1: земля — сочная зелень, осенние пятна, скальные выходы, река, шоссе.
  if (u_type == 1) {
    float n1 = noise(v_worldPos.xz * 0.45);
    float n2 = noise(v_worldPos.xz * 2.3);
    float patch = fbm(v_worldPos.xz * 0.11);

    vec3 drySoil = mix(vec3(0.24, 0.20, 0.14), vec3(0.34, 0.28, 0.17), n1);
    vec3 lushGrass = mix(vec3(0.20, 0.34, 0.14), vec3(0.34, 0.44, 0.18), n2);
    vec3 surface = mix(drySoil, lushGrass, smoothstep(0.32, 0.58, patch));

    // Осенние пятна — ржаво-оранжевые проплешины в зелени
    float autumn = fbm(v_worldPos.xz * 0.06 + vec2(40.0, -25.0));
    vec3 autumnCol = mix(vec3(0.50, 0.27, 0.10), vec3(0.64, 0.40, 0.14), n2);
    surface = mix(surface, autumnCol, smoothstep(0.58, 0.78, autumn) * 0.75);

    // Скальные выходы серого камня
    float rockN = fbm(v_worldPos.xz * 0.09 + vec2(-70.0, 15.0));
    surface = mix(surface, vec3(0.40, 0.40, 0.38) + vec3(0.06) * n2, smoothstep(0.66, 0.82, rockN) * 0.8);

    float cracks = smoothstep(0.46, 0.50, abs(n1 - n2));
    surface = mix(surface * 0.72, surface, cracks);
    surface += vec3(0.04) * smoothstep(0.72, 0.95, n2);
    // Вытоптанная земля у построек и спавна (рваный край через шум)
    vec2 pp = v_worldPos.xz;
    float dirt = 0.0;
    dirt = max(dirt, 1.0 - smoothstep(4.5, 7.5, length(pp - vec2(0.0, 8.0)) + (n1 - 0.5) * 2.5));
    dirt = max(dirt, 1.0 - smoothstep(6.0, 10.0, length(pp - vec2(16.0, -13.0)) + (n1 - 0.5) * 3.0));
    dirt = max(dirt, 1.0 - smoothstep(6.0, 10.0, length(pp - vec2(-17.0, 13.0)) + (n1 - 0.5) * 3.0));
    dirt = max(dirt, 1.0 - smoothstep(4.0, 7.0, length(pp - vec2(14.0, 18.0)) + (n1 - 0.5) * 2.5));
    dirt = max(dirt, 1.0 - smoothstep(4.5, 7.5, length(pp - vec2(11.0, 33.0)) + (n1 - 0.5) * 2.5));
    dirt = max(dirt, 1.0 - smoothstep(4.5, 7.5, length(pp - vec2(-20.0, -22.0)) + (n1 - 0.5) * 2.5));
    surface = mix(surface, vec3(0.37, 0.30, 0.20) + vec3(0.04) * n2, dirt * 0.8);

    // Река на западе: песчаные берега и вода с бликами (та же кривая — в Pip-Boy карте)
    float riverX = -34.0 + sin(v_worldPos.z * 0.055) * 3.0;
    float riverDist = abs(v_worldPos.x - riverX);
    float bank = 1.0 - smoothstep(2.4, 3.6, riverDist);
    surface = mix(surface, vec3(0.56, 0.49, 0.35), bank * 0.85);
    float water = 1.0 - smoothstep(1.7, 2.4, riverDist);
    float sparkle = noise(v_worldPos.xz * vec2(3.0, 0.8) + vec2(u_time * 0.7, u_time * 0.25));
    vec3 waterCol = vec3(0.16, 0.36, 0.40) + vec3(0.20) * smoothstep(0.55, 0.9, sparkle);
    surface = mix(surface, waterCol, water);

    // Шоссе север-юг вдоль оси X=0: рваные края, трещины, выцветшая разметка.
    float edgeNoise = noise(vec2(v_worldPos.z * 0.7, 3.7));
    float roadHalf = 3.0 + (edgeNoise - 0.5) * 0.55;
    float roadMask = 1.0 - smoothstep(roadHalf - 0.25, roadHalf + 0.35, abs(v_worldPos.x));
    vec3 asphalt = vec3(0.16, 0.16, 0.16) + vec3(0.045) * n2;
    asphalt = mix(asphalt * 0.6, asphalt, smoothstep(0.35, 0.5, abs(n1 - n2)));
    surface = mix(surface, asphalt, roadMask);

    float dash = step(0.45, fract(v_worldPos.z * 0.085))
      * (1.0 - smoothstep(0.10, 0.20, abs(v_worldPos.x))) * roadMask;
    surface = mix(surface, vec3(0.62, 0.47, 0.17), dash * 0.8);

    float edgeLine = (1.0 - smoothstep(0.06, 0.16, abs(abs(v_worldPos.x) - roadHalf + 0.3))) * roadMask;
    surface = mix(surface, vec3(0.58, 0.56, 0.48), edgeLine * 0.35);
    // Гравийные обочины: светлая полоса между асфальтом и травой
    float ax = abs(v_worldPos.x);
    float shoulder = smoothstep(roadHalf - 0.15, roadHalf + 0.35, ax) * (1.0 - smoothstep(roadHalf + 1.1, roadHalf + 2.1, ax));
    surface = mix(surface, vec3(0.44, 0.40, 0.31) + vec3(0.05) * n2, shoulder * 0.75);

    // Мелкое зерно поверх крупных пятен — земля не выглядит камуфляжной тканью.
    float grain = hash(floor(v_worldPos.xz * 6.0));
    float grain2 = hash(floor(v_worldPos.xz * 23.0) + 17.0);
    surface *= 0.90 + grain * 0.14 + grain2 * 0.07;
    surface *= mix(0.56, 1.0, dayFactor);
    float fog = exp(-camDist * u_fogScale * 0.013);
    gl_FragColor = vec4(mix(fogColor, surface, clamp(fog, 0.30, 1.0)), 1.0);
    return;
  }

  // Режим 2: ЭЛТ-экран терминала с лёгким мерцанием.
  if (u_type == 2) {
    float scanline = 0.75 + 0.25 * sin(v_worldPos.y * 45.0 - u_time * 8.0);
    float flicker = 0.94 + 0.06 * sin(u_time * 31.0 + v_worldPos.y * 24.0);
    gl_FragColor = vec4(u_color * scanline * flicker * 1.35, 1.0);
    return;
  }

  // Режим 3: Объёмный гексагональный щит.
  if (u_type == 3) {
    vec3 lp = normalize(v_localPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);
    vec2 sphUV = vec2(atan(lp.z, lp.x), acos(clamp(lp.y, -1.0, 1.0)));
    float hex = hexGrid(sphUV * vec2(7.0, 5.5) + vec2(u_time * 0.35, 0.0));
    float pulse = 0.6 + 0.4 * sin(lp.y * 8.0 - u_time * 5.0);

    vec3 baseCyan = vec3(0.05, 0.55, 0.95);
    vec3 rimWhite = vec3(0.75, 0.96, 1.0);
    vec3 col = mix(baseCyan, rimWhite, clamp(fresnel + hex * 0.55, 0.0, 1.0));
    float alpha = clamp(0.14 + fresnel * 0.72 + hex * 0.65 * pulse, 0.0, 0.92);

    gl_FragColor = vec4(col * 1.35, alpha);
    return;
  }

  // Режим 0: Стандартный рендер объектов + голубая дымка по расстоянию (слои гор).
  vec3 L = normalize(vec3(sunDir.x, max(sunDir.y, 0.25), sunDir.z));
  float diff = max(dot(N, L), 0.30);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 28.0);
  vec3 lit = u_color * diff * vec3(1.06, 1.02, 0.94) + vec3(0.18) * spec * dayFactor;
  lit *= mix(0.58, 1.0, dayFactor) * mix(vec3(0.65, 0.78, 1.10), vec3(1.0), dayFactor);

  float fogFactor = clamp(1.0 - exp(-camDist * u_fogScale * 0.009), 0.0, 0.66);
  gl_FragColor = vec4(mix(lit, fogColor, fogFactor), 1.0);
}
