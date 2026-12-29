import vertexShaderSource from '../shaders/image.vert.glsl?raw';
import fragmentShaderSource from '../shaders/image.frag.glsl?raw';

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Failed to create WebGL shader.');
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed: ${info}`);
  }

  return shader;
}

function createProgram(gl, vertSource, fragSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    throw new Error('Failed to create WebGL program.');
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program linking failed: ${info}`);
  }

  return program;
}

export class WebGLRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', { antialias: true });

    if (!this.gl) {
      throw new Error('WebGL2 is not supported by this browser.');
    }

    const gl = this.gl;
    this.program = createProgram(gl, vertexShaderSource, fragmentShaderSource);

    this.uScaleLocation = gl.getUniformLocation(this.program, 'u_scale');
    this.uImageLocation = gl.getUniformLocation(this.program, 'u_image');
    this.uTexelSizeLocation = gl.getUniformLocation(this.program, 'u_texelSize');
    this.uBrightnessLocation = gl.getUniformLocation(this.program, 'u_brightness');
    this.uContrastLocation = gl.getUniformLocation(this.program, 'u_contrast');
    this.uGrayscaleLocation = gl.getUniformLocation(this.program, 'u_grayscale');
    this.uBlurLocation = gl.getUniformLocation(this.program, 'u_blur');
    this.uSharpenLocation = gl.getUniformLocation(this.program, 'u_sharpen');

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    // Two triangles covering clip space (-1 to 1)
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);

    const texCoords = new Float32Array([
      0, 0,
      1, 0,
      0, 1,
      0, 1,
      1, 0,
      1, 1,
    ]);

    this.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(this.program, 'a_position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    this.texCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texCoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);

    const texCoordLocation = gl.getAttribLocation(this.program, 'a_texCoord');
    gl.enableVertexAttribArray(texCoordLocation);
    gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);

    this.texture = null;
    this.imageWidth = 0;
    this.imageHeight = 0;
    this.brightness = 0;
    this.contrast = 0;
    this.grayscale = false;
    this.blur = 0;
    this.sharpen = 0;
    this.showOriginal = false;

    // Match the container's dark background color (#121215)
    gl.clearColor(0.071, 0.071, 0.082, 1.0);
    this.resize();
  }

  getStatus() {
    const gl = this.gl;
    if (!gl || !this.program || !gl.isProgram(this.program)) {
      return null;
    }
    return {
      version: gl.getParameter(gl.VERSION),
      programLinked: Boolean(gl.getProgramParameter(this.program, gl.LINK_STATUS)),
    };
  }

  setImage(image) {
    const gl = this.gl;

    if (!this.texture) {
      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
    }

    // Flip Y so top-left of the image maps to top-left of clip space
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

    this.imageWidth = image.naturalWidth || image.width;
    this.imageHeight = image.naturalHeight || image.height;

    this.render();
  }

  setAdjustments({ brightness, contrast, grayscale, blur, sharpen }) {
    this.brightness = brightness;
    this.contrast = contrast;
    this.grayscale = Boolean(grayscale);
    this.blur = blur;
    this.sharpen = sharpen;
    this.render();
  }

  setShowOriginal(showOriginal) {
    this.showOriginal = Boolean(showOriginal);
    this.render();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(this.canvas.clientHeight * dpr));

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.render();
  }

  render() {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (!this.texture || this.imageWidth === 0 || this.imageHeight === 0) {
      return;
    }

    const canvasAspect = this.canvas.width / this.canvas.height;
    const imageAspect = this.imageWidth / this.imageHeight;

    let scaleX = 1.0;
    let scaleY = 1.0;

    if (imageAspect > canvasAspect) {
      scaleY = canvasAspect / imageAspect;
    } else {
      scaleX = imageAspect / canvasAspect;
    }

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    const brightness = this.showOriginal ? 0 : this.brightness / 100;
    const contrast = this.showOriginal ? 1 : 1 + this.contrast / 100;
    const grayscale = this.showOriginal ? 0 : (this.grayscale ? 1 : 0);
    const blur = this.showOriginal ? 0 : this.blur;
    const sharpen = this.showOriginal ? 0 : this.sharpen / 10;

    gl.uniform1i(this.uImageLocation, 0);
    gl.uniform2f(this.uScaleLocation, scaleX, scaleY);
    gl.uniform2f(this.uTexelSizeLocation, 1 / this.imageWidth, 1 / this.imageHeight);
    gl.uniform1f(this.uBrightnessLocation, brightness);
    gl.uniform1f(this.uContrastLocation, contrast);
    gl.uniform1i(this.uGrayscaleLocation, grayscale);
    gl.uniform1f(this.uBlurLocation, blur);
    gl.uniform1f(this.uSharpenLocation, sharpen);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
  }

  exportImage() {
    if (!this.texture || this.imageWidth === 0 || this.imageHeight === 0) {
      return Promise.reject(new Error('No image loaded to export.'));
    }

    const gl = this.gl;
    const prevWidth = this.canvas.width;
    const prevHeight = this.canvas.height;
    const prevShowOriginal = this.showOriginal;

    this.canvas.width = this.imageWidth;
    this.canvas.height = this.imageHeight;
    gl.viewport(0, 0, this.imageWidth, this.imageHeight);
    this.showOriginal = false;
    this.render();

    return new Promise((resolve, reject) => {
      try {
        this.canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create PNG image from canvas.'));
          }
        }, 'image/png');
      } finally {
        this.canvas.width = prevWidth;
        this.canvas.height = prevHeight;
        gl.viewport(0, 0, prevWidth, prevHeight);
        this.showOriginal = prevShowOriginal;
        this.render();
      }
    });
  }

  dispose() {
    const gl = this.gl;
    if (this.texture) gl.deleteTexture(this.texture);
    if (this.positionBuffer) gl.deleteBuffer(this.positionBuffer);
    if (this.texCoordBuffer) gl.deleteBuffer(this.texCoordBuffer);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.program) gl.deleteProgram(this.program);
  }
}
