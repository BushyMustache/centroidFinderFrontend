export function replaceColor(imageData, targetColor, replacementColor, threshold) {
    const data = imageData.data;

    const target = targetColor.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16));
    const replacement = replacementColor.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16));

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const distance = Math.sqrt(
            (r - target[0]) ** 2 +
            (g - target[1]) ** 2 +
            (b - target[2]) ** 2
        );

        if (distance <= threshold) {
            data[i] = replacement[0];
            data[i + 1] = replacement[1];
            data[i + 2] = replacement[2];
        }
    }

    return imageData;
}
