/* A compact, dependency-free A4 research note. Only numeric model outputs are
   interpolated. All content and PDF offsets use single-byte ASCII. */
'use strict';
function analystPDF(p,prices,simulation){
  const model=typeof module!=='undefined'?require('./finance.js'):Finance;
  const ink='0.14 0.14 0.14',sub='0.33 0.33 0.31',bronze='0.48 0.34 0.2',rule='0.82 0.8 0.76';
  const n=(x,d=4)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
  const val=(x,d=4)=>Math.abs(x)>0&&Math.abs(x)<.00005?x.toExponential(2):n(x,d);
  const usd=x=>'$'+val(x);
  const esc=s=>String(s).replace(/[()\\]/g,'\\$&');
  const ops=[];
  const txt=(x,y,s,size=10,font=1,color=ink)=>ops.push('BT /F'+font+' '+size+' Tf '+color+' rg '+x+' '+(842-y)+' Td ('+esc(s)+') Tj ET');
  const line=(y,color=rule)=>ops.push(color+' RG 0.65 w 44 '+(842-y)+' m 551 '+(842-y)+' l S');
  const h=(y,s)=>txt(44,y,s,18,2);
  const sentence=(y,s)=>txt(44,y,s,10.5,1,sub);
  function row(y,a,header=false){
    const cols=a.length===4?[44,185,316,447]:[44,296,436];
    a.forEach((s,i)=>txt(cols[i],y,s,header?9:10,header||i===0?1:4,header?bronze:ink));
    line(y+7);
  }
  const gap=k=>Math.abs(prices[k]-simulation[k]);
  const c=model.greeks(p,'call'),v=model.greeks(p,'put');
  txt(44,48,'Option',30,2);txt(131,48,'Lab',30,3,bronze);
  txt(373,44,'ELLEN LIN     /     ANALYST REPORT',10,1,bronze);
  line(65,bronze);
  txt(44,102,'European option valuation',28,2);
  txt(44,125,'ILLUSTRATIVE EQUITY     /     USD PER UNIT     /     SEED 42',9,1,bronze);
  h(161,'Executive summary');
  sentence(182,'At '+n(simulation.n,0)+' draws, the simulated call differs from Black-Scholes by '+usd(gap('call'))+'.');
  sentence(198,'The put differs by '+usd(gap('put'))+'. These gaps measure one sample against the analytical model.');
  h(237,'Market assumptions');
  sentence(259,'Stock $'+n(p.spot,2)+'      /      Strike $'+n(p.strike,2)+'      /      Time to expiry '+n(p.years,2)+' years');
  sentence(276,'Annual volatility '+n(p.vol*100,2)+'%      /      Continuously compounded rate '+n(p.rate*100,2)+'%      /      No dividends');
  h(314,'Valuation results');
  row(337,['Instrument','Black-Scholes','Monte Carlo','Absolute gap'],true);
  row(361,['Call',usd(prices.call),usd(simulation.call),usd(gap('call'))]);
  row(385,['Put',usd(prices.put),usd(simulation.put),usd(gap('put'))]);
  h(427,'Sensitivity analysis');
  row(449,['Local measure','Call','Put'],true);
  ['Delta','Gamma','Theta','Vega','Rho'].forEach((k,i)=>{
    row(472+i*23,[k+'  /  '+['per $1 in stock','delta change per $1','per calendar day','per volatility point','per rate point'][i],val(c[k],5),val(v[k],5)]);
  });
  sentence(592,'One point is one percentage point. Sensitivities describe small changes with other inputs held fixed.');
  h(632,'Risk considerations');
  sentence(654,'A different volatility assumption changes both option prices. Prices can also move together as time passes.');
  sentence(670,'Sampling error can rise at an individual step even when more draws improve precision on average.');
  h(710,'Methodology and limitations');
  sentence(731,'Risk-neutral terminal payoffs are discounted to today. Both models assume constant rates and volatility.');
  sentence(747,'These hypothetical values exclude market frictions and cannot establish a traded price or forecast returns.');
  line(783,bronze);txt(44,805,'ailunlin.github.io/option-lab/     /     Pricing Lab',9,1,sub);txt(500,805,'01  /  01',9,1,bronze);
  const stream=ops.join('\n')+'\n';
  const bodies=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>',
    ...['Helvetica','Times-Roman','Times-Italic','Courier'].map(name=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+name+' >>'),
    '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'
  ];
  let body='%PDF-1.4\n',xref='xref\n0 '+(bodies.length+1)+'\n0000000000 65535 f \n';
  bodies.forEach((obj,i)=>{
    xref+=String(body.length).padStart(10,'0')+' 00000 n \n';
    body+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';
  });
  return body+xref+'trailer\n<< /Size '+(bodies.length+1)+' /Root 1 0 R >>\nstartxref\n'+body.length+'\n%%EOF\n';
}
if(typeof module!=='undefined')module.exports=analystPDF;

