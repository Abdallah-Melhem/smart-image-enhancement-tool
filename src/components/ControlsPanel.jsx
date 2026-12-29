function ControlsPanel({
  selectedFile,
  imageInfo,
  adjustments,
  rendererStatus,
  onAdjustmentChange,
  onReset,
}) {
  const hasImage = Boolean(selectedFile && imageInfo);
  const isModified =
    adjustments.brightness !== 0 ||
    adjustments.contrast !== 0 ||
    adjustments.grayscale ||
    adjustments.blur !== 0 ||
    adjustments.sharpen !== 0;

  return (
    <aside className="controls-panel" aria-label="Image adjustments">
      <div className="panel-section">
        <h2 className="panel-heading">Adjustments</h2>

        <div className="control-group">
          <div className="control-header">
            <label htmlFor="brightness-slider" className="control-label">
              Brightness
            </label>
            <span className="control-value">{adjustments.brightness}</span>
          </div>
          <input
            id="brightness-slider"
            type="range"
            className="slider"
            min="-100"
            max="100"
            step="1"
            value={adjustments.brightness}
            disabled={!hasImage}
            onChange={(e) =>
              onAdjustmentChange('brightness', Number(e.target.value))
            }
          />
        </div>

        <div className="control-group">
          <div className="control-header">
            <label htmlFor="contrast-slider" className="control-label">
              Contrast
            </label>
            <span className="control-value">{adjustments.contrast}</span>
          </div>
          <input
            id="contrast-slider"
            type="range"
            className="slider"
            min="-100"
            max="100"
            step="1"
            value={adjustments.contrast}
            disabled={!hasImage}
            onChange={(e) =>
              onAdjustmentChange('contrast', Number(e.target.value))
            }
          />
        </div>

        <div className="control-group">
          <div className="control-header">
            <label htmlFor="blur-slider" className="control-label">
              Gaussian Blur
            </label>
            <span className="control-value">{adjustments.blur}</span>
          </div>
          <input
            id="blur-slider"
            type="range"
            className="slider"
            min="0"
            max="10"
            step="1"
            value={adjustments.blur}
            disabled={!hasImage}
            onChange={(e) =>
              onAdjustmentChange('blur', Number(e.target.value))
            }
          />
        </div>

        <div className="control-group">
          <div className="control-header">
            <label htmlFor="sharpen-slider" className="control-label">
              Sharpening
            </label>
            <span className="control-value">{adjustments.sharpen}</span>
          </div>
          <input
            id="sharpen-slider"
            type="range"
            className="slider"
            min="0"
            max="10"
            step="1"
            value={adjustments.sharpen}
            disabled={!hasImage}
            onChange={(e) =>
              onAdjustmentChange('sharpen', Number(e.target.value))
            }
          />
        </div>

        <div className="control-group toggle-group">
          <label htmlFor="grayscale-toggle" className="control-label">
            Grayscale
          </label>
          <div className="toggle-control">
            <span className="control-value">
              {adjustments.grayscale ? 'On' : 'Off'}
            </span>
            <input
              id="grayscale-toggle"
              type="checkbox"
              className="toggle-input"
              checked={adjustments.grayscale}
              disabled={!hasImage}
              onChange={(e) =>
                onAdjustmentChange('grayscale', e.target.checked)
              }
            />
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary"
          disabled={!hasImage || !isModified}
          onClick={onReset}
        >
          Reset
        </button>
      </div>

      {selectedFile && (
        <div className="panel-section">
          <h3 className="panel-subheading">Selected File</h3>
          <p className="file-meta">{selectedFile.name}</p>
          <p className="file-meta">
            {(selectedFile.size / 1024).toFixed(1)} KB
            {imageInfo ? ` • ${imageInfo.width} × ${imageInfo.height} px` : ''}
          </p>
        </div>
      )}

      {rendererStatus && (
        <div className="panel-section">
          <h3 className="panel-subheading">Renderer</h3>
          <p className="file-meta status-text">
            {rendererStatus.version}
            {rendererStatus.programLinked ? ' • Shader Ready' : ''}
          </p>
        </div>
      )}
    </aside>
  );
}

export default ControlsPanel;
