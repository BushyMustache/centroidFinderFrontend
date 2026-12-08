export default function ColorReplacement({sourceColor, replacementColor, onReplacementColorChange, replacementThreshold, onReplacementThresholdChange}) {
    return (
        <div className="color-replacement">
            <h3>Color Replacement</h3>

            <div className="replacement-colors">
                <div className="color-option">
                    <label>Selected Original Color</label>

                    <div
                        className="color-swatch"
                        style={{
                            backgroundColor: sourceColor || '#ffffff'
                        }}
                    />

                    <span>
                        {sourceColor || 'Click the image to select a color'}
                    </span>
                </div>

                <div className="color-option">
                    <label>Replacement Color</label>

                    <input
                        type="color"
                        value={replacementColor}
                        disabled={!sourceColor}
                        onChange={(event) =>
                            onReplacementColorChange(event.target.value)
                        }
                    />

                    <span>{replacementColor}</span>
                </div>
            </div>

            {/* Replacement threshold outside replacement-colors */}
            <div className="replacement-threshold">
                <label>
                    Replacement Threshold: {replacementThreshold}
                </label>

                <input
                    type="range"
                    min={0}
                    max={442}
                    step={1}
                    value={replacementThreshold}
                    onChange={(event) =>
                        onReplacementThresholdChange(Number(event.target.value))
                    }
                />
            </div>
        </div>
    );
}