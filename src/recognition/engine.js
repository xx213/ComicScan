
import templates from './beano-profile.js';

const W = 48;
const H = 12;
const THRESHOLD = 0.34;

export function correlation(a, b) {
    if (!a || !b || a.length !== b.length || !a.length)
        return -1;

    let ma = 0, mb = 0;

    for (let i = 0; i < a.length; i++) {
        ma += a[i];
        mb += b[i];
    }

    ma /= a.length;
    mb /= b.length;

    let ab = 0, aa = 0, bb = 0;

    for (let i = 0; i < a.length; i++) {
        const x = a[i] - ma;
        const y = b[i] - mb;

        ab += x * y;
        aa += x * x;
        bb += y * y;
    }

    return aa > 1e-8 && bb > 1e-8
        ? ab / Math.sqrt(aa * bb)
        : -1;
}

export function edgeFeatures(gray) {
    const out = new Float32Array(W * H);

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const l = gray[y * W + Math.max(0, x - 1)];
            const r = gray[y * W + Math.min(W - 1, x + 1)];

            const u = gray[Math.max(0, y - 1) * W + x];
            const d = gray[Math.min(H - 1, y + 1) * W + x];

            out[y * W + x] = Math.hypot(r - l, d - u);
        }
    }

    let mean = 0;
    for (const v of out) mean += v;
    mean /= out.length;

    let variance = 0;
    for (const v of out)
        variance += (v - mean) ** 2;

    const sd = Math.sqrt(variance / out.length) || 1;

    for (let i = 0; i < out.length; i++)
        out[i] = (out[i] - mean) / sd;

    return out;
}

export function analysePixels(sampleFn, opts = {}) {
    const candidates = [];

    const xs = opts.xSteps ?? 24;
    const ys = opts.ySteps ?? 16;

    const scales = opts.scales ??
        [0.62, 0.76, 0.9, 1, 1.12, 1.28, 1.42];

    for (const template of templates) {
        const templateEdges = edgeFeatures(template.pixels);

        const [, , tw, th] = template.box;

        for (const scale of scales) {
            const w = Math.min(0.98, tw * scale);
            const h = th * scale;

            if (h <= 0 || h > 0.42) continue;

            for (let yi = 0; yi <= ys; yi++) {
                const y = 0.015 + (0.42 - h - 0.015) * yi / ys;

                for (let xi = 0; xi <= xs; xi++) {
                    const x = (1 - w) * xi / xs;
                    const box = [x, y, w, h];

                    const gray = sampleFn(box);
                    const edges = edgeFeatures(gray);

                    const edgeScore =
                        correlation(edges, templateEdges);

                    const toneScore =
                        correlation(gray, template.pixels);

                    const score =
                        0.78 * edgeScore + 0.22 * toneScore;

                    candidates.push({
                        layout: template.layout,
                        box,
                        score,
                        edgeScore,
                        toneScore
                    });
                }
            }
        }
    }

    candidates.sort((a, b) => b.score - a.score);

    const best = candidates[0] || null;
    const confirmed = !!best && best.score >= THRESHOLD;

    return {
        title: confirmed ? 'The Beano' : null,
        layout: confirmed ? best.layout : null,
        issueNumber: null,
        publicationDate: null,
        status: 'review_required',

        evidence: {
            masthead: best,
            candidateLayout: best?.layout ?? null,
            confirmed,
            threshold: THRESHOLD,

            scoring: 'multi-scale gradient correlation + luminance correlation',

            issueRecognition: 'not implemented',
            dateRecognition: 'not implemented',

            note: confirmed
                ? 'Candidate passed experimental threshold; human review required.'
                : 'Best candidate retained for inspection; no automatic identification made.'
        }
    };
}

export function analyseCanvas(canvas) {
    const c = document.createElement('canvas');

    c.width = W;
    c.height = H;

    const ctx = c.getContext('2d', {
        willReadFrequently: true
    });

    return analysePixels(([x, y, w, h]) => {
        ctx.clearRect(0, 0, W, H);

        ctx.drawImage(
            canvas,
            x * canvas.width,
            y * canvas.height,
            w * canvas.width,
            h * canvas.height,
            0, 0, W, H
        );

        const d = ctx.getImageData(0, 0, W, H).data;
        const gray = new Array(W * H);

        for (let i = 0; i < gray.length; i++) {
            gray[i] =
                0.299 * d[i * 4] +
                0.587 * d[i * 4 + 1] +
                0.114 * d[i * 4 + 2];
        }

        return gray;
    });
}
