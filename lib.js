/*
 * Impulse: the change of momentum a hit gives, the average force over the contact time,
 * the force that stops something in a distance, and the area under a force-time graph.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Impulse = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function finite(value, message) {
    var v = Number(value);
    if (!isFinite(v)) fail(message);
    return v;
  }

  /* J = m (v - u), and the average force is that impulse over the contact time. */
  function hit(massKg, beforeMs, afterMs, contactMs) {
    var m = positive(massKg, 'الكتلة لازم تكون أكبر من صفر');
    var u = finite(beforeMs, 'السرعة قبل لازم تكون رقم');
    var v = finite(afterMs, 'السرعة بعد لازم تكون رقم');
    var t = positive(contactMs, 'زمن التلامس لازم يكون أكبر من صفر') / 1000;
    var impulse = m * (v - u);
    return {
      impulseNs: impulse,
      changeInMomentum: impulse,
      averageForceN: Math.abs(impulse / t),
      signedForceN: impulse / t,
      contactS: t,
      before: m * u,
      after: m * v
    };
  }

  /* Stopping from a speed in a distance: the deceleration, the time, and the force needed. */
  function stop(massKg, speedMs, distanceM) {
    var m = positive(massKg, 'الكتلة لازم تكون أكبر من صفر');
    var v = positive(speedMs, 'السرعة لازم تكون أكبر من صفر');
    var s = positive(distanceM, 'المسافة لازم تكون أكبر من صفر');
    var acceleration = -(v * v) / (2 * s);
    var time = -v / acceleration;
    return {
      acceleration: acceleration,
      timeS: time,
      forceN: Math.abs(m * acceleration),
      impulseNs: m * v,
      distanceM: s
    };
  }

  /* A triangular force pulse: the area is half the peak times the duration. */
  function triangularPulse(peakForceN, durationMs) {
    var f = positive(peakForceN, 'أقصى قوة لازم تكون أكبر من صفر');
    var t = positive(durationMs, 'مدة النبضة لازم تكون أكبر من صفر') / 1000;
    var impulse = 0.5 * f * t;
    return { impulseNs: impulse, durationS: t, meanForceN: impulse / t, peakForceN: f };
  }

  /* Two hits with the same change of momentum: the longer contact time gives the smaller force. */
  function compare(hitMassKg, beforeMs, afterMs, shortContactMs, longContactMs) {
    var short = hit(hitMassKg, beforeMs, afterMs, shortContactMs);
    var long = hit(hitMassKg, beforeMs, afterMs, longContactMs);
    return {
      shortForce: short.averageForceN,
      longForce: long.averageForceN,
      ratio: short.averageForceN / long.averageForceN,
      impulse: short.impulseNs
    };
  }

  return { hit: hit, stop: stop, triangularPulse: triangularPulse, compare: compare };
});
