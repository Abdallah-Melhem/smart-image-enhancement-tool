#version 300 es
precision highp float;

in vec2 v_texCoord;

uniform sampler2D u_image;
uniform vec2 u_texelSize;
uniform float u_brightness;
uniform float u_contrast;
uniform bool u_grayscale;
uniform float u_blur;
uniform float u_sharpen;

out vec4 outColor;

void main() {
  vec4 center = texture(u_image, v_texCoord);
  vec3 rgb = center.rgb;

  if (u_blur > 0.0) {
    float blurKernel[9] = float[](
      1.0, 2.0, 1.0,
      2.0, 4.0, 2.0,
      1.0, 2.0, 1.0
    );

    vec2 stepSize = u_texelSize * u_blur;
    vec3 sum = vec3(0.0);
    int index = 0;

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offset = vec2(float(x), float(y)) * stepSize;
        sum += texture(u_image, v_texCoord + offset).rgb * blurKernel[index];
        index++;
      }
    }

    rgb = sum / 16.0;
  }

  if (u_sharpen > 0.0) {
    float sharpenKernel[9] = float[](
       0.0, -1.0,  0.0,
      -1.0,  5.0, -1.0,
       0.0, -1.0,  0.0
    );

    vec3 sharpened = vec3(0.0);
    int index = 0;

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offset = vec2(float(x), float(y)) * u_texelSize;
        sharpened += texture(u_image, v_texCoord + offset).rgb * sharpenKernel[index];
        index++;
      }
    }

    // Add edge detail proportionally so sharpening blends smoothly (0..1)
    rgb = rgb + (sharpened - center.rgb) * u_sharpen;
  }

  rgb = rgb + u_brightness;
  rgb = (rgb - 0.5) * u_contrast + 0.5;
  rgb = clamp(rgb, 0.0, 1.0);

  if (u_grayscale) {
    float gray = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = vec3(gray);
  }

  outColor = vec4(rgb, center.a);
}
