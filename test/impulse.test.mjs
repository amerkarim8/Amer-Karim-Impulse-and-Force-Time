import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import I from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('a 0.2 kg ball that rebounds gives 3.6 N s of impulse', () => {
  const h = I.hit(0.2, 10, -8, 10);
  assert.ok(near(h.impulseNs, -3.6, 1e-12));
  assert.ok(near(h.averageForceN, 360, 1e-9));
});

test('stopping instead of rebounding gives a smaller impulse', () => {
  assert.ok(Math.abs(I.hit(0.2, 10, 0, 10).impulseNs) < Math.abs(I.hit(0.2, 10, -8, 10).impulseNs));
});

test('the same impulse over ten times the time is a tenth of the force', () => {
  const c = I.compare(0.2, 10, -8, 10, 100);
  assert.ok(near(c.ratio, 10, 1e-9));
  assert.ok(near(c.shortForce, 360, 1e-9));
  assert.ok(near(c.longForce, 36, 1e-9));
});

test('a 1200 kg car stopping from 15 m/s in 30 m needs 4500 N', () => {
  const s = I.stop(1200, 15, 30);
  assert.ok(near(s.acceleration, -3.75, 1e-12));
  assert.ok(near(s.timeS, 4, 1e-12));
  assert.ok(near(s.forceN, 4500, 1e-9));
  assert.ok(near(s.impulseNs, 18000, 1e-9));
});

test('a longer stopping distance means a smaller force', () => {
  assert.ok(I.stop(1200, 15, 60).forceN < I.stop(1200, 15, 30).forceN);
});

test('a triangular pulse of 500 N over 40 ms carries 10 N s', () => {
  const p = I.triangularPulse(500, 40);
  assert.ok(near(p.impulseNs, 10, 1e-12));
  assert.ok(near(p.meanForceN, 250, 1e-12));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => I.hit(0, 10, -8, 10), /الكتلة لازم تكون أكبر من صفر/);
  assert.throws(() => I.hit(0.2, 10, -8, 0), /زمن التلامس لازم يكون أكبر من صفر/);
  assert.throws(() => I.hit(0.2, NaN, -8, 10), /السرعة قبل لازم تكون رقم/);
  assert.throws(() => I.stop(1200, 0, 30), /السرعة لازم تكون أكبر من صفر/);
  assert.throws(() => I.stop(1200, 15, 0), /المسافة لازم تكون أكبر من صفر/);
  assert.throws(() => I.triangularPulse(0, 40), /أقصى قوة لازم تكون أكبر من صفر/);
  assert.throws(() => I.triangularPulse(500, 0), /مدة النبضة لازم تكون أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Impulse);
  assert.ok(near(sandbox.Impulse.hit(0.2, 10, -8, 10).averageForceN, 360, 1e-9));
});

test('the page loads the same library and does no arithmetic of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Impulse.hit', 'Impulse.stop', 'Impulse.triangularPulse', 'Impulse.compare'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/\/ 1000|\* 1000/.test(pageSource), 'the page must not convert milliseconds itself');
});
