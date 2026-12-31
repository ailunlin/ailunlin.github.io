'use strict';
const $ = id => document.getElementById(id);
const number = (n,d=2) => n.toLocaleString('en-US',{minimumFractionDigits:d, maximumFractionDigits:d});
const usd = (n,d=4) => '$' + number(n,d);
const compact = n => n>=1e6 ? +(n/1e6).toFixed(2)+'m' : n>=1000 ? +(n/1000).toFixed(2)+'k' : String(+n.toFixed(3));
const presets = {normal:[100,20], bull:[120,20], bear:[80,20], high:[100,50]};
const fields = [
  ['spot','Stock price','$',.01,100000,1,200,1],
  ['strike','Strike price','$',.01,100000,1,200,1],
  ['vol','Volatility','%',1,100,1,100,1],
  ['rate','Risk-free rate','%',0,15,0,15,.1],
  ['years','Time to expiry','yr',.1,5,.1,5,.1]
];
let p, exact, series=[], plot='paths', requested=0, timer, worker, focusAt;
let timeline=[];
function calculateHere(id){
  const points=[];
  finish({id,series:Pricing.simulate(p,points),timeline:points});
}
const fmtInput = (id,x) => id==='spot'||id==='strike' ? x.toFixed(2) : String(+x.toFixed(2));
const shortMoney = x => '$'+compact(x);
const kinds=['call','put'];
function setThumb(slider,x) {
  slider.value=Number.isFinite(+x)?x:slider.min;
  const pos = (slider.value - slider.min)/(slider.max - slider.min);
  slider.style.setProperty('--pct', pos*100+'%');
}
for (const [id,label,unit,min,max,lo,hi,step] of fields) {
  const group=document.createElement('div');
  group.className='field';
  group.innerHTML='<div class="pair"><label for="'+id+'">'+label+'</label><div class="numeric">'+
    (unit==='$'?'<span>$</span>':'')+
    '<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" id="'+id+'" aria-label="'+label+' ('+unit+')" aria-describedby="error">'+
    (unit==='$'?'':'<span>'+unit+'</span>')+'</div></div>'+
    '<input type="range" id="s-'+id+'" min="'+lo+'" max="'+hi+'" step="'+step+'" aria-label="'+label+' slider ('+unit+')">';
  $('controls').append(group);
  const slider=$('s-'+id), input=$(id);
  slider.oninput=()=>{
    input.value=fmtInput(id,Number(slider.value));
    setThumb(slider,input.value);
    update();
  };
  input.oninput=()=>{setThumb(slider,Number(input.value));update()};
  input.onfocus=()=>input.select();
  input.onkeydown=e=>{
    if (e.key==='Enter') input.blur();
    if (e.key==='Escape') {
      const value=p[id]*(unit==='%'?100:1);
      input.value=fmtInput(id,value);
      setThumb(slider,value);
      update();
      input.blur();
    }
  };
  input.onblur=()=>{
    if (input.getAttribute('aria-invalid')!=='true') input.value=fmtInput(id,+input.value);
  };
}
function inputLabels(){
  for (const [id,name,unit] of fields) {
    const title=word(name),suffix=word(unit),control=$(id);
    document.querySelector('label[for="'+id+'"]').textContent=title;
    control.setAttribute('aria-label',title+' ('+suffix+')');
    $('s-'+id).setAttribute('aria-label',title+local(' slider','滑桿')+' ('+suffix+')');
    if(unit==='yr')control.nextElementSibling.textContent=suffix;
  }
}
function problem(name,min,max){
  return local('Enter '+name.toLowerCase()+' from '+min+' to '+max+' with up to two decimals. Showing the last valid prices.',
    word(name)+'請輸入 '+min+' 到 '+max+' 之間的數字，最多兩位小數。目前顯示上一次有效的估值。');
}
function describeInputs(q){
  return [local('Spot ','股價 ')+usd(q.spot,2),local('Strike ','履約價 ')+usd(q.strike,2),
    local('Vol ','波動率 ')+Number((q.vol*100).toFixed(2))+'%',local('Rate ','利率 ')+Number((q.rate*100).toFixed(2))+'%',q.years+local('y',' 年')].join(' · ');
}
function statusText(last){
  return last?local('Black–Scholes call '+usd(exact.call)+', put '+usd(exact.put)+'. Monte Carlo call '+usd(last.call)+', put '+usd(last.put)+'.',
    'Black–Scholes 買權 '+usd(exact.call)+'，賣權 '+usd(exact.put)+'。蒙地卡羅買權 '+usd(last.call)+'，賣權 '+usd(last.put)+'。'):local('Calculating','計算中');
}
window.addEventListener('locale-change',()=>{
  inputLabels();
  const bad=fields.find(([id])=>$(id).getAttribute('aria-invalid')==='true');
  if(bad)$('error').textContent=problem(bad[1],bad[3],bad[4]);
  $('summary').textContent=describeInputs(p);
  $('status').textContent=statusText(series.at(-1));
  draw();
});
inputLabels();
function applyPreset(name) {
  const [spot,vol]=presets[name];
  const values={spot,strike:100,rate:5,vol,years:1};
  for(const id of Object.keys(values)){
    $(id).value=fmtInput(id,values[id]);
    setThumb($('s-'+id),values[id]);
  }
  update();
}
function toggle(group,key,value) {
  for (const b of $(group).querySelectorAll('button'))
    b.setAttribute('aria-pressed',String(b.dataset[key]===value));
}
function update() {
  const q={runs:+$('runs').value};
  let issue='';
  for (const [id,label,unit,min,max] of fields) {
    const raw=$(id).value.trim(),num=Number(raw);
    const valid=/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(raw)&&num>=min&&num<=max;
    $(id).setAttribute('aria-invalid',String(!valid));
    if(!valid&&!issue)issue=problem(label,min,max);
    q[id]=unit==='%' ? num/100 : num;
  }
  $('error').textContent=issue;
  $('export').disabled=true;
  window.dispatchEvent(new Event('pricing-start'));
  if (issue) return;
  p=q;
  $('summary').textContent=describeInputs(p);
  const preset=Object.keys(presets).find(key=>p.spot===presets[key][0]&&p.vol===presets[key][1]/100&&p.strike===100&&p.rate===.05&&p.years===1);
  toggle('cases','case',preset);
  exact=Pricing.analytical(p);
  $('valuation').classList.toggle('large-values',Math.max(exact.call,exact.put)>=999.9);
  series=[];
  for (const side of kinds) {
    $(side).textContent=usd(exact[side]);
    if(requested) $('mc-'+side).textContent=$('gap-'+side).textContent='…';
  }
  $('status').textContent=statusText();
  draw();
  const id=++requested;
  clearTimeout(timer);
  timer=setTimeout(()=>{
    if (worker) worker.postMessage({id,p});
    else calculateHere(id);
  },45);
}
function finish(result){
  if(result.id!==requested)return;
  series=result.series;
  timeline=result.timeline;
  const last=series[series.length-1];
  for(const side of kinds){
    $('mc-'+side).textContent=usd(last[side]);
    $('gap-'+side).textContent=usd(Math.abs(last[side]-exact[side]));
  }
  $('status').textContent=statusText(last);
  $('export').disabled=!!$('error').textContent;
  if(plot==='convergence')draw();
  window.dispatchEvent(new Event('pricing-finish'));
}
function startWorker() {
  if(location.protocol==='file:'||!window.Worker)return;
  try{
    worker=new Worker('model.js?v=2');
    worker.onmessage=e=>finish(e.data);
    worker.onerror=()=>{
      worker.terminate();
      worker=null;
      clearTimeout(timer);
      calculateHere(requested);
    };
  }catch { worker=null; }
}
$('cases').onclick=e=>{if(e.target.dataset.case)applyPreset(e.target.dataset.case)};
$('runs').onchange=update;
$('restore').onclick=()=>{
  $('runs').value='100000';
  $('count').value='30';
  $('kind').value='call';
  applyPreset('normal');
};
$('export').onclick=()=>{
  if(!series.length||$('export').disabled)return;
  const rows=[isZH?['股價（美元）','履約價（美元）','年利率','年波動率','期限（年）','亂數種子','模擬次數','類型','Black–Scholes（美元）','蒙地卡羅（美元）','絕對價差（美元）']:['spot_usd','strike_usd','annual_rate','annual_volatility','years','seed','simulations','option','black_scholes_usd','monte_carlo_usd','absolute_gap_usd']];
  for(const row of series)for(const s of kinds)rows.push([p.spot,p.strike,p.rate,p.vol,p.years,42,row.n,word(s),exact[s],row[s],Math.abs(row[s]-exact[s])]);
  const href=URL.createObjectURL(new Blob([local('','\uFEFF'),rows.map(row=>row.join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=href;a.download='option-lab-'+p.runs+local('.csv','-zh-TW.csv');document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(href),1500);
};

const graph=$('graph'), chart=$('chart');
const ink='#242424', gold='#916a43', grid='#dcd9d2';
const fixed=x=>+x.toFixed(2);
const line=(x1,y1,x2,y2,stroke=grid,other='')=>'<line x1="'+fixed(x1)+'" y1="'+fixed(y1)+'" x2="'+fixed(x2)+'" y2="'+fixed(y2)+'" stroke="'+stroke+'" '+other+'/>';
const label=(x,y,t,anchor='middle')=>'<text x="'+fixed(x)+'" y="'+fixed(y)+'" text-anchor="'+anchor+'">'+t+'</text>';
const point=(x,y,col)=>'<circle cx="'+fixed(x)+'" cy="'+fixed(y)+'" r="4" fill="'+col+'" stroke="#f8f7f4" stroke-width="1.5"/>';
const poly=(pts,colour,weight=1,opacity=1)=>'<polyline fill="none" stroke="'+colour+'" stroke-width="'+weight+'" opacity="'+opacity+'" stroke-linejoin="round" points="'+pts.map(([x,y])=>fixed(x)+','+fixed(y)).join(' ')+'"/>';
const legend=(cls,t)=>'<span class="legend"><i class="swatch '+cls+'"></i>'+t+'</span>';
function bounds(min,max,n) {
  const size=Math.max((max-min)/n,.000001);
  const scale=Math.pow(10,Math.floor(Math.log10(size)));
  const spacing=scale*([1,1.5,2,2.5,3,4,5,6,8,10].find(k=>k>=size/scale) || 10);
  return [Math.max(0,Math.floor(min/spacing)*spacing),Math.ceil(max/spacing)*spacing,spacing];
}
function draw(){
  if(!p||!chart.clientWidth)return;
  hideTip();
  $('detail').hidden=true;
  const side=$('kind').value, n=+$('count').value;
  const w=chart.clientWidth, h=chart.clientHeight, top=14, bottom=h-32;
  const mobile=w<510;
  let svg='',desc='',getTip,lo,hi,tick,paths,range;
  if(plot==='paths'){
    paths=Pricing.paths(p,n);
    const all=paths.flat();
    const low=Math.min(...all),high=Math.max(...all);
    [lo,hi,tick]=bounds(low,high,5);
    desc=legend('ink',local('Simulated stock price','模擬股價'))+(p.strike>=lo&&p.strike<=hi?legend('dash',local('Strike ','履約價 ')+usd(p.strike,2)):'')+'<span>'+local('Risk-neutral paths over '+p.years+(p.years===1?' year':' years')+'.','風險中立模型下的 '+p.years+' 年期股價路徑。')+'</span>';
    chart.setAttribute('aria-label',local(n+' simulated stock price paths, starting at '+usd(p.spot,2)+'. Values span '+usd(low,2)+' to '+usd(high,2)+'.',n+' 條模擬股價路徑，起始股價為 '+usd(p.spot,2)+'，介於 '+usd(low,2)+' 和 '+usd(high,2)+' 之間。'));
  }else if(plot==='convergence'){
    if (!series.length) {graph.innerHTML='';$('plot-note').textContent=local('Calculating…','計算中…');chart.setAttribute('aria-label',local('Calculating','計算中'));focusAt=null;return}
    const a=series.map(row=>row[side]).concat(exact[side]);
    const low=Math.min(...a),high=Math.max(...a);
    const pad=Math.max(.001,(high-low)*.06);
    [lo,hi,tick]=bounds(low-pad,high+pad,5);
    if(hi-lo<.005) [lo,hi,tick]=bounds(low-.005,high+.005,4);
    desc=legend('ink',word('Monte Carlo'))+legend('dash','Black–Scholes')+'<span>'+local('Simulation count on a log scale.','橫軸為模擬次數，採對數刻度。')+'</span>';
    chart.setAttribute('aria-label',local('Estimated '+side+' price as the simulation count rises. Values in the following table.',word(side)+'估值隨模擬次數增加而變化，數值詳見下表。'));
    $('detail').innerHTML='<table><caption class="sr">'+local('Convergence for the selected '+side,word(side)+'估值收斂過程')+'</caption><thead><tr><th>'+local('Draws','次數')+'</th><th>'+word('Monte Carlo')+'</th><th>'+local('Benchmark','理論價')+'</th><th>'+local('Abs. gap','絕對價差')+'</th></tr></thead><tbody>'+series.map(row=>'<tr><th scope="row">'+number(row.n,0)+'</th><td>'+usd(row[side])+'</td><td>'+usd(exact[side])+'</td><td>'+usd(Math.abs(row[side]-exact[side]))+'</td></tr>').join('')+'</tbody></table>';
    $('detail').hidden=false;
  }else{
    range=Math.min(p.strike,Math.max(.4*p.strike,Math.abs(p.spot-p.strike)*1.35));
    [lo,hi,tick]=bounds(0,range,5);
    desc=legend('ink',local('Gross '+side+' payoff',word(side)+'到期給付'))+legend('dash',local('Strike ','履約價 ')+usd(p.strike,2))+'<span>'+local('Stock price at expiry on the horizontal axis. Excludes premium.','橫軸為到期股價，給付未扣除權利金。')+'</span>';
    chart.setAttribute('aria-label',local('Gross '+side+' payoff at expiry for strike '+usd(p.strike,2)+'. The payoff increases dollar for dollar '+(side==='put'?'below':'above')+' the strike.',word(side)+'到期給付。股價每'+(side==='put'?'低於':'高於')+'履約價 '+usd(p.strike,2)+' 一美元，給付增加一美元。'));
  }
  const money=x=>tick<.01?usd(x,5):tick<1?usd(x,2):x>=10000?shortMoney(x):usd(x,Number.isInteger(tick)?0:1);
  const left=money(hi).length*7.6+10, right=w-(mobile?14:22);
  const X=f=>left+f*(right-left),Y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top);
  for(let i=0; i<=Math.round((hi-lo)/tick);i++){
    const value=lo+i*tick;
    svg+=line(left,Y(value),right,Y(value))+label(left-9,Y(value)+4,money(value),'end');
  }
  function xLabels(steps,fn) {
    for(let i=0;i<=steps;i++){
      const f=i/steps;
      svg+=label(X(f),bottom+22,fn(f,i),i===0?'start':i===steps?'end':'middle');
    }
  }
  const ref='stroke-width="1.4" stroke-dasharray="5 4"';
  if(plot==='paths'){
    const duration=f=>p.years<=2?compact(p.years*f*12)+local(' mo',' 個月'):compact(p.years*f)+local('y',' 年');
    xLabels(mobile?2:4,f=>f===0?local('Today','今天'):duration(f));
    for(const [j,row] of paths.entries()){
      const tone=j%3===1?'#966d43':'#3f4646';
      svg+=poly(row.map((val,k)=>[X(k/252),Y(val)]),tone,j%6===0?1.2:.95,Math.min(.83,(j%6===0?.78:.43)*Math.sqrt(30/n)));
    }
    if(p.strike>=lo&&p.strike<=hi) svg+=line(left,Y(p.strike),right,Y(p.strike),gold,ref);
    getTip=f=>{
      const k=Math.round(f*252),vs=paths.map(r=>r[k]);
      return [k/252,local('Step '+k+' of 252','第 '+k+' 步 / 252'),local('High ','最高 ')+usd(Math.max(...vs),2),local('Mean ','平均 ')+usd(vs.reduce((s,x)=>s+x,0)/n,2),local('Low ','最低 ')+usd(Math.min(...vs),2)];
    };
  }else if(plot==='convergence'){
    const m=series.length-1;
    xLabels(m,(f,i)=>compact(series[i].n));
    const coords=series.map((row,i)=>[X(i/m),Y(row[side])]);
    svg+=line(left,Y(exact[side]),right,Y(exact[side]),gold,ref)+poly(coords,ink,1.8);
    coords.forEach(([x,y])=>svg+=point(x,y,ink));
    getTip=f=>{
      const i=Math.round(f*m),row=series[i];
      return [i/m,number(row.n,0)+local(' draws',' 次模擬'),usd(row[side]),local('Gap ','價差 ')+usd(Math.abs(row[side]-exact[side]))];
    };
  }else{
    const stock=f=>p.strike+(f*2-1)*range;
    const payoff=f=>Math.max(0,(stock(f)-p.strike)*(side==='put'?-1:1));
    xLabels(mobile?2:4,f=>p.strike<2?usd(stock(f),3):shortMoney(stock(f)));
    svg+=line(X(.5),top,X(.5),bottom,gold,ref)+poly([0,.5,1].map(f=>[X(f),Y(payoff(f))]),ink,2)+point(X(.5),bottom,ink);
    getTip=f=>[f,local('At expiry','到期時'),local('Stock ','股價 ')+usd(stock(f),2),local('Payoff ','給付 ')+usd(payoff(f),2)];
  }
  graph.setAttribute('viewBox','0 0 '+w+' '+h);
  graph.innerHTML=svg;
  window.dispatchEvent(new Event('chart-ready'));
  $('plot-note').innerHTML=desc;
  focusAt=(value,relative=false)=>{
    const f=Math.max(0,Math.min(1,relative?value:(value-left)/(right-left)));
    const [position,heading,...rows]=getTip(f);
    const x=X(position);
    $('marker').style.left=x+'px';
    $('tip').innerHTML='<strong>'+heading+'</strong>'+rows.join('<br>');
    $('tip').hidden=$('marker').hidden=false;
    const box=$('tip').offsetWidth;
    $('tip').style.left=Math.max(0,Math.min(w-box,x>left+(right-left)/2?x-box-10:x+10))+'px';
    chart.dataset.at=position;
  };
}
function hideTip(){$('tip').hidden=$('marker').hidden=true;delete chart.dataset.at}
chart.onpointermove=e=>focusAt?.(e.clientX-chart.getBoundingClientRect().left);
chart.onpointerdown=chart.onpointermove;
chart.onpointerleave=hideTip;
chart.onblur=hideTip;
chart.onkeydown=e=>{
  if(e.key==='Escape')hideTip();
  if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
    e.preventDefault();
    const step=plot==='convergence'?1/(series.length-1):plot==='payoff'?.05:1/252;
    focusAt?.(e.key==='Home'?0:e.key==='End'?1:(Number(chart.dataset.at)||0)+(e.key==='ArrowRight'?step:-step),true);
  }
};
$('plots').onclick=e=>{
  if (!e.target.dataset.plot)return;
  plot=e.target.dataset.plot;
  toggle('plots','plot',plot);
  $('path-wrap').hidden=plot!=='paths';
  $('kind-wrap').hidden=plot==='paths';
  draw();
};
$('count').onchange=$('kind').onchange=draw;
function method(){if(location.hash==='#method')$('method').open=true}
window.addEventListener('hashchange',method);
document.querySelector('a[href="#method"]').onclick=()=>$('method').open=true;
method();
startWorker();
applyPreset('normal');
new ResizeObserver(draw).observe(chart);
