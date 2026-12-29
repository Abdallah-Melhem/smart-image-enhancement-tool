import { useRef } from 'react';

function Header({ onImageSelect, onExport, canExport, isExporting }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
    event.target.value = '';
  };

  return (
    <header className="header">
      <h1 className="header-title">Smart Image Enhancement Tool</h1>
      <div className="header-actions">
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={handleFileChange}
          hidden
        />
        <button
          type="button"
          className="btn-header-secondary"
          disabled={!canExport || isExporting}
          onClick={onExport}
        >
          {isExporting ? 'Exporting...' : 'Export Image'}
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => fileInputRef.current?.click()}
        >
          Open Image
        </button>
      </div>
    </header>
  );
}

export default Header;
