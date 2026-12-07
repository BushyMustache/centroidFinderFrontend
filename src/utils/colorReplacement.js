/**
 * Replaces pixels that are close to a selected color
 * with a new replacement color.
 *
 * @param {ImageData} imageData - Image pixel data from a canvas
 * @param {{r: number, g: number, b: number}} targetColor - Color to find
 * @param {{r: number, g: number, b: number}} replacementColor - New color
 * @param {number} threshold - Maximum RGB distance for a match
 * @returns {ImageData} Modified image pixel data
 */
export function replaceColor(
  imageData,
  targetColor,
  replacementColor,
  threshold
) {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Calculate Euclidean RGB distance
    const distance = Math.sqrt(
      (r - targetColor.r) ** 2 +
      (g - targetColor.g) ** 2 +
      (b - targetColor.b) ** 2
    );

    // Replace the pixel if it is within the threshold
    if (distance <= threshold) {
      data[i] = replacementColor.r;
      data[i + 1] = replacementColor.g;
      data[i + 2] = replacementColor.b;
    }
  }

  return imageData;
}
