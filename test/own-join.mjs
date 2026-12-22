import assert from 'node:assert/strict';
import {Tracker} from '../src/tracker.mjs';

// Isolate acquisition from route geometry. A later occurrence of the same
// road must not inherit the waiting time of an earlier occurrence.
const route = {own: true, loop: false, lap: {length: 1000000}, leadin: null};
function tracker() {
    const t = new Tracker(route);
    t._candidates = (s, min) => s.matches.filter(c => c.u >= min);
    return t;
}
const sample = (...positions) => ({speed: 30, distance: 1000,
    matches: positions.map(u => ({u, how: 'road', err: 0}))});
const t = tracker();
assert.equal(t.update(sample(100000), 1000).u, undefined);
assert.equal(t.update(sample(60000, 100000), 61000).u, 100000);
const reset = tracker();
reset.update(sample(100000), 1000);
reset.update(sample(), 31000);
assert.equal(reset.update(sample(100000), 61000).u, undefined);
assert.equal(reset.update(sample(100000), 121000).u, 100000);
const start = tracker();
assert.equal(start.update(sample(1000, 100000), 1000).u, 1000);
console.log('Own-route acquisition tests passed.');
