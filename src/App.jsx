import { useRef, useState } from 'react';
import Header from './components/Header.jsx';
import ImageCanvas from './components/ImageCanvas.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';

const SUPPORTED_TYPES = ['image/jpeg', 'image/png'];
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png)$/i;
const DEFAULT_ADJUSTMENTS = {
  brightness: 0,
  contrast: 0,
  grayscale: false,
  blur: 0,
  sharpen: 0,
};

function isSupportedImageFile(file) {
  if (SUPPORTED_TYPES.includes(file.type)) {
    return true;
  }
  return file.type === '' && SUPPORTED_EXTENSIONS.test(file.name);
}

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageInfo, setImageInfo] = useState(null);
  const [adjustments, setAdjustments] = useState(DEFAULT_ADJUSTMENTS);
  const [showOriginal, setShowOriginal] = useState(false);
  const [rendererStatus, setRendererStatus] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');
  const exportHandlerRef = useRef(null);

  const handleImageSelect = (file) => {
    if (!isSupportedImageFile(file)) {
      setError('Unsupported file type. Please select a JPG, JPEG, or PNG image.');
      return;
    }
    setError('');
    setSelectedFile(file);
  };

  const handleAdjustmentChange = (name, value) => {
    setAdjustments((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
  };

  const handleExport = async () => {
    if (!exportHandlerRef.current || !imageInfo) return;

    setError('');
    setIsExporting(true);
    try {
      const blob = await exportHandlerRef.current();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'enhanced-image.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Failed to export the enhanced image.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="app">
      <Header
        onImageSelect={handleImageSelect}
        onExport={handleExport}
        canExport={Boolean(selectedFile && imageInfo)}
        isExporting={isExporting}
      />
      <main className="workspace">
        <ImageCanvas
          selectedFile={selectedFile}
          adjustments={adjustments}
          showOriginal={showOriginal}
          onViewChange={setShowOriginal}
          exportHandlerRef={exportHandlerRef}
          error={error}
          onImageLoaded={setImageInfo}
          onRendererReady={setRendererStatus}
          onError={setError}
        />
        <ControlsPanel
          selectedFile={selectedFile}
          imageInfo={imageInfo}
          adjustments={adjustments}
          rendererStatus={rendererStatus}
          onAdjustmentChange={handleAdjustmentChange}
          onReset={handleReset}
        />
      </main>
    </div>
  );
}

export default App;
