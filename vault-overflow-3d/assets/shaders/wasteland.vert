attribute vec3 a_pos;
attribute vec3 a_norm;

uniform mat4 u_proj;
uniform mat4 u_view;
uniform mat4 u_model;

varying vec3 v_norm;
varying vec3 v_worldPos;
varying vec3 v_localPos;

void main() {
  vec4 worldPos = u_model * vec4(a_pos, 1.0);
  v_worldPos = worldPos.xyz;
  v_localPos = a_pos;
  v_norm = mat3(u_model) * a_norm;
  gl_Position = u_proj * u_view * worldPos;
}
