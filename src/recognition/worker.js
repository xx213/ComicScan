
import { analyseCanvas } from './engine.js';

self.onmessage = async ({ data: file }) => {
    let bitmap;

    try {
        bitmap = await createImageBitmap(file);

        const scale = Math.min(
            1,
            1400 / Math.max(bitmap.width, bitmap.height)
        );

        const canvas = new OffscreenCanvas(
            Math.max(1, Math.round(bitmap.width * scale)),
            Math.max(1, Math.round(bitmap.height * scale))
        );

        canvas.getContext('2d', {
            willReadFrequently: true
        }).drawImage(
            bitmap, 0, 0, canvas.width, canvas.height
        );

        self.postMessage({
            result: analyseCanvas(canvas)
        });

    } catch (error) {
        self.postMessage({
            error: String(error?.message || error)
        });

    } finally {
        bitmap?.close();
    }
};
