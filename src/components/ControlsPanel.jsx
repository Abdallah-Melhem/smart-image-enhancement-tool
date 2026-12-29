function ControlsPanel({ selectedFile, imageInfo }) {
  return (
    <aside className="controls-panel" aria-label="Image adjustments">
      <div className="panel-section">
        <h2 className="panel-heading">Adjustments</h2>
        <p className="panel-note">
          Enhancement controls (brightness, contrast, grayscale, sharpening, and
          Gaussian blur) will be added here in upcoming phases.
        </p>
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
    </aside>
  );
}

export default ControlsPanel;
