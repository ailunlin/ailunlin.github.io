/* Option Lab · European options, continuous compounding and no dividends.
   The worker keeps the same sample across input changes. No server or data feed. */
'use strict';
const Pricing = (() => {
  // Integrate the normal density using its convergent central series.
  function cdf(x) {
    if (Math.abs(x) >= 8) return x > 0 ? 1 : 0;
    let term = x, sum = x;
    for (let k = 3; k < 400; k += 2) {
      term *= x * x / k;
      if (sum + term === sum) break;
      sum += term;
    }
    return Math.max(0, Math.min(1, .5 + sum * Math.exp(-x*x/2) / Math.sqrt(2*Math.PI)));
  }
  function analytical({spot, strike, rate, vol, years}) {
    const width = vol * Math.sqrt(years);
    const d1 = (Math.log(spot / strike) + (rate + vol*vol/2)*years) / width;
    const d2 = d1 - width, pv = strike * Math.exp(-rate*years);
    return {call: Math.max(0, spot*cdf(d1) - pv*cdf(d2)),
            put: Math.max(0, pv*cdf(-d2) - spot*cdf(-d1))};
  }

  // Reproduce default_rng(42).standard_normal with a PCG64 stream and
  // 256 equal-area normal strips. Initial state and increment from NumPy.
  const edge = 3.654152885361009, area = 0.004928673233974658;
  const widths = [0], heights = [1];
  const density = x => Math.exp(-x*x/2);
  widths[255] = edge;
  widths[0] = area / density(edge);
  for (let i=255; i>0; i--) {
    heights[i] = density(widths[i]);
    if (i>1) widths[i-1] = Math.sqrt(-2 * Math.log(heights[i] + area/widths[i]));
  }
  function normalSource() {
    let state = 0xcea44f6798798f2aacbc7c9d68860ac8n;
    function draw() {
      state = BigInt.asUintN(128, state * 0x2360ed051fc65da44385df649fccf645n + 0xfa505436c9a8416e66caf2e28d25abffn);
      const word = BigInt.asUintN(64, state ^ (state >> 64n));
      const rotation = state >> 122n;
      return BigInt.asUintN(64, (word >> rotation) | (word << (64n - rotation)));
    }
    const uniform = () => Number(draw() >> 11n) / 9007199254740992;
    return () => {
      for (;;) {
        const word = draw();
        const i = Number(word & 255n);
        const fraction = Number((word >> 9n) & 0xfffffffffffffn) / 4503599627370496;
        const x = fraction * widths[i];
        const signed = word & 256n ? -x : x;
        if (!i) {
          if (x < edge) return signed;
          let excess;
          do { excess = -Math.log1p(-uniform()) / edge; }
          while (-2*Math.log1p(-uniform()) <= excess*excess);
          return word & 131072n ? -(edge + excess) : edge + excess;
        }
        if (x < (i===1 ? 0 : widths[i-1])) return signed;
        if (heights[i] + uniform()*(heights[i-1]-heights[i]) < density(x)) return signed;
      }
    };
  }

  function sampleSource() {
    const draw = normalSource();
    let count = 0, samples = new Float64Array(0);
    return length => {
      if (length > samples.length) {
        const next = new Float64Array(length);
        next.set(samples);
        samples = next;
      }
      while (count < length) samples[count++] = draw();
      return samples;
    };
  }
  const normals = sampleSource();
  function simulate(p, timeline) {
    const {spot, strike, rate, vol, years, runs} = p;
    const z = normals(runs);
    const drift = (rate - .5*vol*vol)*years, sd = vol*Math.sqrt(years);
    const discount = Math.exp(-rate*years);
    let calls=0, puts=0, next=100, checkpoint=100;
    const series=[];
    for (let j=1; j<=runs; j++) {
      const move = spot*Math.exp(drift + sd*z[j-1]) - strike;
      if (move>0) calls += move;
      else puts -= move;
      if (timeline && j===checkpoint) {
        timeline.push({n:j,call:discount*calls/j,put:discount*puts/j});
        checkpoint=Math.round(100*Math.pow(runs/100,timeline.length/180));
      }
      if (j===next) {
        series.push({n:j,call:discount*calls/j,put:discount*puts/j});
        next *= 10;
      }
    }
    return series;
  }

  // As in the Python app, the chart is a separate set of illustrative paths.
  function paths({spot,rate,vol,years},count) {
    const dt=years/252, mean=(rate-.5*vol*vol)*dt, sd=vol*Math.sqrt(dt);
    const z=normals(252*count);
    return Array.from({length:count},(_,i)=>{
      let logReturn=0;
      return Array.from({length:253},(_,j)=>{
        if (j) logReturn += mean + sd*z[(j-1)*count+i];
        return spot*Math.exp(logReturn);
      });
    });
  }
  return {analytical,simulate,paths,normalSource,cdf};
})();
if (typeof module !== 'undefined') module.exports = Pricing;
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = ({data:{id,p}}) => {
    const timeline=[];
    self.postMessage({id,series:Pricing.simulate(p,timeline),timeline});
  };
}
