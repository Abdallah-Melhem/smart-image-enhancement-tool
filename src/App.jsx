import { useState } from 'react';
import Header from './components/Header.jsx';
import ImageCanvas from './components/ImageCanvas.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';

const SUPPORTED_TYPES = ['image/jpeg', 'image/png'];
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png)$/i;

function isSupportedImageFile(file) {
  if (SUPPORTED_TYPES.includes(file.type)) {
    return true;
  }
  return file.type === '' && SUPPORTED_EXTENSIONS.test(file.name);
}

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageInfo, setImageInfo] = useState(null);
  const [error, setError] = useState('');

  const handleImageSelect = (file) => {
    if (!isSupportedImageFile(file)) {
      setError('Unsupported file type. Please select a JPG, JPEG, or PNG image.');
      return;
    }
    setError('');
    setSelectedFile(file);
  };

  return (
    <div className="app">
      <Header onImageSelect={handleImageSelect} />
      <main className="workspace">
        <ImageCanvas
          selectedFile={selectedFile}
          error={error}
          onImageLoaded={setImageInfo}
          onError={setError}
        />
        <ControlsPanel selectedFile={selectedFile} imageInfo={imageInfo} />
      </main>
    </div>
  );
}

export default App;
