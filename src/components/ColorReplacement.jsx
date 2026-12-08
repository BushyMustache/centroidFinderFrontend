export default function ColorReplacement({
    sourceColor, 
    replacementColor, 
    onReplacementColorChange, 
    replacementThreshold, 
    onReplacementThresholdChange, 
    replacementEnabled, 
    onReplacementEnabledChange, 
    onResetReplacement
}) {
    return (
        <div className="color-replacement">
            <div className="replacement-toggle">
                <label>
                    <input
                        type="checkbox"
                        checked={replacementEnabled}
                        onChange={(event) =>
                            onReplacementEnabledChange(
                                event.target.checked
                            )
                        }
                    />

                    Enable Color Replacement
                </label>
            </div>

            {replacementEnabled && (
                <>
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
                                    onReplacementColorChange(
                                        event.target.value
                                    )
                                }
                            />

                            <span>{replacementColor}</span>
                        </div>
                    </div>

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
                            disabled={!sourceColor}
                            onChange={(event) =>
                                onReplacementThresholdChange(
                                    Number(event.target.value)
                                )
                            }
                        />
                    </div>

                    <button
                        type="button"
                        className="replacement-reset-button"
                        onClick={onResetReplacement}
                    >
                        Reset Color Replacement
                    </button>
                </>
            )}
        </div>
    );
}