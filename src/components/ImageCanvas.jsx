import { useEffect, useRef, useState } from 'react';
import { WebGLRenderer } from '../graphics/WebGLRenderer.js';

function ImageCanvas({
  selectedFile,
  adjustments,
  error,
  onImageLoaded,
  onRendererReady,
  onError,
}) {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const [hasImage, setHasImage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [initError, setInitError] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new WebGLRenderer(canvas);
      rendererRef.current = renderer;
      onRendererReady(renderer.getStatus());
    } catch (err) {
      setInitError(err.message || 'Failed to initialize WebGL2.');
      return undefined;
    }

    const target = canvas.parentElement || canvas;
    let rafId = null;

    const observer = new ResizeObserver(() => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(() => {
        rafId = null;
        renderer.resize();
      });
    });
    observer.observe(target);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      observer.disconnect();
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [onRendererReady]);

  useEffect(() => {
    if (!selectedFile || !rendererRef.current) return undefined;

    let cancelled = false;
    const objectUrl = URL.createObjectURL(selectedFile);
    const img = new Image();

    setIsLoading(true);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      if (cancelled || !rendererRef.current) return;

      rendererRef.current.setImage(img);
      setHasImage(true);
      setIsLoading(false);
      onImageLoaded({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      if (cancelled) return;

      setIsLoading(false);
      onError('Failed to decode the selected image file.');
    };

    img.src = objectUrl;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile, onImageLoaded, onError]);

  useEffect(() => {
    if (!rendererRef.current) return;
    rendererRef.current.setAdjustments(adjustments);
  }, [adjustments]);

  const activeError = initError || error;

  return (
    <section className="preview-area" aria-label="Image preview workspace">
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          id="editor-canvas"
          className="editor-canvas"
          aria-label="Image rendering surface"
        />

        {activeError && hasImage && (
          <div className="error-banner" role="alert">
            {activeError}
          </div>
        )}

        {!hasImage && (
          <div className="preview-overlay">
            {activeError ? (
              <>
                <p className="overlay-title overlay-error">Unable to display image</p>
                <p className="overlay-subtitle">{activeError}</p>
              </>
            ) : isLoading ? (
              <p className="overlay-subtitle">Loading image...</p>
            ) : (
              <>
                <p className="overlay-title">No image loaded</p>
                <p className="overlay-subtitle">
                  Click &ldquo;Open Image&rdquo; to select a JPG or PNG file.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ImageCanvas;
