import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Drag-and-drop upload zone with live SHA-256 preview.
 *
 * @param {{ onFileReady: (file: File, hash: string) => void, disabled: boolean }} props
 */
export default function UploadZone({ onFileReady, disabled = false }) {
    const [dragOver, setDragOver] = useState(false);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [hash, setHash] = useState('');
    const [hashing, setHashing] = useState(false);
    const inputRef = useRef(null);

    const computeHash = useCallback(async (f) => {
        setHashing(true);
        try {
            const buffer = await f.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hexHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
            setHash(hexHash);
            return hexHash;
        } catch {
            setHash('Error computing hash');
            return '';
        } finally {
            setHashing(false);
        }
    }, []);

    const handleFile = useCallback(
        async (f) => {
            if (!f) return;
            setFile(f);

            /* Image preview */
            if (f.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => setPreview(e.target.result);
                reader.readAsDataURL(f);
            } else {
                setPreview(null);
            }

            await computeHash(f);
        },
        [computeHash]
    );

    function handleDrop(e) {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (f) handleFile(f);
    }

    function handleDragOver(e) {
        e.preventDefault();
        setDragOver(true);
    }

    function handleDragLeave(e) {
        e.preventDefault();
        setDragOver(false);
    }

    function handleInputChange(e) {
        const f = e.target.files[0];
        if (f) handleFile(f);
    }

    function handleRemove() {
        setFile(null);
        setPreview(null);
        setHash('');
        if (inputRef.current) inputRef.current.value = '';
    }

    function handleSubmit() {
        if (file && hash && onFileReady) {
            onFileReady(file, hash);
        }
    }

    function formatSize(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    function getFileIcon(mime) {
        if (mime.startsWith('image/')) return '🖼';
        if (mime === 'application/pdf') return '📄';
        if (mime.includes('javascript') || mime.includes('html') || mime.includes('json')) return '💻';
        return '📁';
    }

    const zoneClasses = `upload-zone${dragOver ? ' drag-over' : ''}${file ? ' has-file' : ''}`;

    return (
        <div id="upload-zone">
            <div
                className={zoneClasses}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => !file && inputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload artwork"
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*,.pdf,.txt,.js,.html,.json"
                    style={{ display: 'none' }}
                    onChange={handleInputChange}
                    disabled={disabled}
                />

                {!file ? (
                    <>
                        <div className="upload-icon">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5">
                                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                        </div>
                        <p className="upload-text">Drag & drop your artwork here</p>
                        <p className="upload-subtext">or click to browse · PNG, JPG, PDF, up to 25 MB</p>
                    </>
                ) : (
                    <div className="file-preview animate-in">
                        {preview ? (
                            <img src={preview} alt="Preview" className="file-preview-image" />
                        ) : (
                            <div className="file-preview-icon">{getFileIcon(file.type)}</div>
                        )}
                        <div className="file-info">
                            <h4>{file.name}</h4>
                            <p className="file-meta">
                                {formatSize(file.size)} · {file.type || 'unknown'}
                            </p>
                            {hash && (
                                <div className="file-hash">
                                    <span style={{ opacity: 0.6 }}>SHA-256: </span>
                                    {hashing ? 'Computing…' : hash}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {file && (
                <div className="upload-actions animate-in">
                    <button className="btn btn-secondary btn-sm" onClick={handleRemove} disabled={disabled}>
                        Remove
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={disabled || !hash || hashing}
                        id="submit-btn"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                        Pay &amp; Analyze
                    </button>
                </div>
            )}
        </div>
    );
}
