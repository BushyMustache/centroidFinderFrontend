import { useRef, useState } from 'react';

export default function UploadVideo({ onUploadSuccess }) {
    const fileInputRef = useRef(null);

    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    async function handleFileChange(event) {
        const file = event.target.files[0];

        if (!file || uploading) return;

        setUploading(true);
        setError(null);

        try {
            const formData = new FormData();

            formData.append('video', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            onUploadSuccess(data.filename);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
            fileInputRef.current.value = '';
        }
    }

    return (
        <div className="upload-section">
            <input
                ref={fileInputRef}
                type="file"
                accept=".mp4,.mov,.avi,.mkv,.webm"
                onChange={handleFileChange}
                hidden
            />

            <button
                type="button"
                className="upload-button"
                disabled={uploading}
                onClick={() => fileInputRef.current.click()}
            >
                {uploading ? 'Uploading...' : 'Upload Video'}
            </button>

            {error && (
                <p className="process-error">{error}</p>
            )}
        </div>
    );
}
