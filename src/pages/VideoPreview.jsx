import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { processImage, imageDataToBinaryArray, findConnectedGroups, } from '../utils/imageProcessing';
import { replaceColor } from '../utils/colorReplacement';
import ColorPicker from '../components/ColorPicker';
import ThresholdSlider from '../components/ThresholdSlider';
import DetectionInfo from '../components/DetectionInfo';
import ProcessButton from '../components/ProcessButton';
import JobStatus from '../components/JobStatus';
import TimestampSelector from '../components/TimestampSelector';
import ColorReplacement from '../components/ColorReplacement';

export default function VideoPreview() {
    const { filename } = useParams();
    return <VideoPreviewContent key={filename} filename={filename} />;
}

function VideoPreviewContent({ filename }) {
    const [targetColor, setTargetColor] = useState("#ff0000");
    const [threshold, setThreshold] = useState(120);
    const [detectionInfo, setDetectionInfo] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [jobId, setJobId] = useState(null);
    const [processError, setProcessError] = useState(null);
    const [timestamp, setTimestamp] = useState(0);
    const [duration, setDuration] = useState(0);
    const [sourceColor, setSourceColor] = useState(null);
    const [replacementColor, setReplacementColor] = useState('#00ff00');
    const [replacementThreshold, setReplacementThreshold] = useState(30);
    const [replacementEnabled, setReplacementEnabled] = useState(false);
    const [modifiedThumbnailUrl, setModifiedThumbnailUrl] = useState(null);

    const imageRef = useRef(null);
    const canvasRef = useRef(null);
    const navigate = useNavigate();

    const thumbnailUrl = `/api/thumbnail/${encodeURIComponent(filename)}?time=${timestamp}`;

    const updatePreview = useCallback(() => {
        const image = imageRef.current;
        const canvas = canvasRef.current;

        if (!image || !canvas || !image.complete || !image.naturalWidth) return;

        const context = canvas.getContext('2d');

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        context.drawImage(image, 0, 0);

        const imageData = context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );
                
        const processedImage = processImage(imageData, targetColor, threshold);
        const binaryImage = imageDataToBinaryArray(processedImage);

        const groups = findConnectedGroups(binaryImage);
        setDetectionInfo({
            totalGroups: groups.length,
            largestGroup: groups.length > 0 ? groups[0] : null,
        });

        context.putImageData(processedImage, 0, 0);

        if (groups.length > 0) {
            const largestGroup = groups[0];
            const { x, y } = largestGroup.centroid;

            context.beginPath();
            context.arc(x, y, 6, 0, 2 * Math.PI);
            context.fillStyle = '#ff0000';
            context.fill();

            context.lineWidth = 2;
            context.strokeStyle = '#ffffff';
            context.stroke();
        }

    }, [targetColor, threshold]);

    useEffect(() => {
        updatePreview();
    }, [updatePreview]);

    useEffect(() => {
        if (!replacementEnabled || !sourceColor || !thumbnailUrl) {
            return;
        }

        let cancelled = false;
        const originalImage = new Image();

        originalImage.onload = () => {
            if (cancelled) return;

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            canvas.width = originalImage.naturalWidth;
            canvas.height = originalImage.naturalHeight;

            context.drawImage(originalImage, 0, 0);

            const imageData = context.getImageData(
                0, 0, canvas.width, canvas.height
            );

            replaceColor(
                imageData,
                sourceColor,
                replacementColor,
                replacementThreshold
            );

            context.putImageData(imageData, 0, 0);
            setModifiedThumbnailUrl(
                canvas.toDataURL('image/png')
            );
        };

        originalImage.onerror = () => {
            if (!cancelled) {
                setModifiedThumbnailUrl(null);
            }
        };

        originalImage.src = thumbnailUrl;
        return () => {
            cancelled = true;
            originalImage.onload = null;
            originalImage.onerror = null;
        };

    }, [
        sourceColor,
        replacementColor,
        replacementThreshold,
        thumbnailUrl,
        replacementEnabled
    ]);

    async function handleProcessVideo() {
        if (processing || jobId) return;

        setProcessing(true);
        setProcessError(null);
        setJobId(null);

        try {
            const color = targetColor.replace('#', '');

            const params = new URLSearchParams({
                targetColor: color,
                threshold: String(threshold),
                replacementEnabled: String(replacementEnabled && !!sourceColor)
            });

            if (replacementEnabled && sourceColor) {
                params.set('sourceColor', sourceColor.replace('#', ''));
                params.set('replacementColor', replacementColor.replace('#', ''));
                params.set('replacementThreshold', String(replacementThreshold));
            }

            const url =
                `/api/process/${encodeURIComponent(filename)}?${params}`;

            const response = await fetch(url, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error(
                    `Failed to start processing (HTTP ${response.status})`
                );
            };

            const data = await response.json();

            if (!data.jobId) {
                throw new Error('Backend did not return a job ID');
            };

            setJobId(data.jobId);
        } catch (error) {
            setProcessError(error.message);
        } finally {
            setProcessing(false);
        }
    }

    function handleImageClick(event) {
        if (!replacementEnabled) return;
        const image = imageRef.current;

        if (!image || !image.complete || !image.naturalWidth) return;
        const rect = image.getBoundingClientRect();

        const x = Math.floor((event.clientX - rect.left) * (image.naturalWidth / rect.width));
        const y = Math.floor((event.clientY - rect.top) * (image.naturalHeight / rect.height));

        const canvas = document.createElement('canvas');

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext('2d');

        context.drawImage(image, 0, 0);

        const pixel = context.getImageData(x, y, 1, 1).data;

        const hexColor = '#' + [pixel[0], pixel[1], pixel[2]]
            .map(value => value.toString(16).padStart(2, '0'))
            .join('');

        setSourceColor(hexColor);
    }

    const handleReplacementColorChange = (color) => {
        if (typeof color !== 'string') return;
        setReplacementColor(color);
    };

    const handleReplacementEnabledChange = (enabled) => {
        setReplacementEnabled(enabled);
        if (!enabled) {
            setModifiedThumbnailUrl(null);
        }
    };

    const handleResetReplacement = () => {
        setReplacementEnabled(false);
        setSourceColor(null);
        setReplacementColor('#00ff00');
        setReplacementThreshold(30);
        setModifiedThumbnailUrl(null);
    };

    return (
        <div className="video-preview">

            <button
                type="button"
                className="back-button"
                onClick={() => navigate('/videos')}
            >
                Back to Videos
            </button>

            <video
                key={filename}
                src={`/video-files/${encodeURIComponent(filename)}`} controls
                preload="metadata"
                style={{ display: 'none' }}
                onLoadedMetadata={(event) => {
                    const videoDuration = event.currentTarget.duration;

                    if (Number.isFinite(videoDuration)) {
                        setDuration(videoDuration);
                    }
                }}
            />

            <TimestampSelector
                timestamp={timestamp}
                duration={duration}
                onTimestampChange={setTimestamp}
            />

            <div className="image-container">
                <div className="preview-panel">
                    <h3>Original Image</h3>

                    <img
                        ref={imageRef}
                        src={replacementEnabled && sourceColor && modifiedThumbnailUrl ? modifiedThumbnailUrl : thumbnailUrl}
                        onLoad={updatePreview}
                        onClick={handleImageClick}
                        className="selectable-thumbnail"
                        alt="Original video frame"
                    />
                </div>

                <div className="preview-panel">
                    <h3>Binarized Preview</h3>
                    <canvas ref={canvasRef} />
                </div>
            </div>

            <ColorReplacement
                sourceColor={sourceColor}
                replacementColor={replacementColor}
                onReplacementColorChange={handleReplacementColorChange}
                replacementThreshold={replacementThreshold}
                onReplacementThresholdChange={setReplacementThreshold}
                replacementEnabled={replacementEnabled}
                onReplacementEnabledChange={handleReplacementEnabledChange}
                onResetReplacement={handleResetReplacement}
            />

            <div className="processing-controls">
                <ColorPicker
                    color={targetColor}
                    onColorChange={setTargetColor}
                />

                <ThresholdSlider
                    threshold={threshold}
                    onThresholdChange={setThreshold}
                />
            </div>

            <DetectionInfo detectionInfo={detectionInfo} />

            <div className="process-section">
                {!processing && !jobId && (
                    <ProcessButton
                        onProcess={handleProcessVideo}
                        processing={processing}
                    />
                )}

                {processing && (
                    <p>Starting video processing...</p>
                )}

                {processError && (
                    <p className="process-error">
                        Error: {processError}
                    </p>
                )}

                <JobStatus key={jobId} jobId={jobId} />
            </div> 

        </div>
    );
}