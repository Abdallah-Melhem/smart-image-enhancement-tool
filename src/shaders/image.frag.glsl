#version 300 es
precision highp float;

in vec2 v_texCoord;

uniform sampler2D u_image;
uniform float u_brightness;
uniform float u_contrast;
uniform bool u_grayscale;

out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb + u_brightness;
  rgb = (rgb - 0.5) * u_contrast + 0.5;
  rgb = clamp(rgb, 0.0, 1.0);

  if (u_grayscale) {
    float gray = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = vec3(gray);
  }

  outColor = vec4(rgb, color.a);
}
