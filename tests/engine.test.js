
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    correlation,
    edgeFeatures,
    analysePixels
} from '../src/recognition/engine.js';

import templates from '../src/recognition/beano-profile.js';

test('correlation handles brightness offsets', () => {
    assert.ok(
        correlation([1, 2, 3], [5, 6, 7]) > 0.999
    );
});

test('constant vectors are not treated as a match', () => {
    assert.equal(
        correlation([1, 1, 1], [2, 2, 2]),
        -1
    );
});

test('edge features have finite values', () => {
    const f = edgeFeatures(templates[0].pixels);

    assert.equal(f.length, 576);

    assert.ok(
        [...f].every(Number.isFinite)
    );
});

test('low confidence candidate is retained', () => {
    const r = analysePixels(
        () => Array(576).fill(100),
        { xSteps: 2, ySteps: 2, scales: [1] }
    );

    assert.equal(r.title, null);
    assert.ok(r.evidence.masthead);
    assert.equal(r.evidence.confirmed, false);
});

test('reference template yields a candidate', () => {
    const r = analysePixels(
        () => templates[0].pixels,
        { xSteps: 2, ySteps: 2, scales: [1] }
    );

    assert.ok(r.evidence.masthead);

    assert.equal(
        r.evidence.candidateLayout,
        templates[0].layout
    );
});
