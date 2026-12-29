import { useState } from 'react';
import Header from './components/Header.jsx';
import ImageCanvas from './components/ImageCanvas.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';

const SUPPORTED_TYPES = ['image/jpeg', 'image/png'];
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png)$/i;
const DEFAULT_ADJUSTMENTS = { brightness: 0, contrast: 0, grayscale: false };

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
  const [rendererStatus, setRendererStatus] = useState(null);
  const [error, setError] = useState('');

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

  return (
    <div className="app">
      <Header onImageSelect={handleImageSelect} />
      <main className="workspace">
        <ImageCanvas
          selectedFile={selectedFile}
          adjustments={adjustments}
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
