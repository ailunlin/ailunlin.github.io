/* European equity model. Prices / P&L are per unit. */
'use strict';
const Finance = ((model)=>{
  function greeks({spot:S,strike:K,rate:r,vol:v,years:t},side){
    const sign=side==='call'?1:-1;
    const width=v*Math.sqrt(t), d1=(Math.log(S/K)+(r+v*v/2)*t)/width, d2=d1-width;
    const density=Math.exp(-d1*d1/2)/Math.sqrt(2*Math.PI);
    const discounted=sign*K*Math.exp(-r*t)*model.cdf(sign*d2);
    return {
      Delta:sign*model.cdf(sign*d1),
      Gamma:density/(S*width),
      Theta:(-S*density*v/(2*Math.sqrt(t))-r*discounted)/365,
      Vega:S*density*Math.sqrt(t)/100,
      Rho:t*discounted/100
    };
  }
  const templates={
    'Long Call':[[1,'call']],
    'Long Put':[[1,'put']],
    'Protective Put':[[1,'stock'],[1,'put']],
    'Covered Call':[[1,'stock'],[-1,'call']],
    'Long Straddle':[[1,'call'],[1,'put']],
    'Bull Call Spread':[[1,'call'],[-1,'call',1.1]]
  };
  function strategy(inputs,legs) {
    const marked=legs.map(({units,type,strike})=>({
      units,type,strike,price:type==='stock'?inputs.spot:model.analytical({...inputs,strike})[type]
    }));
    const net=marked.reduce((v,x)=>v+x.units*x.price,0);
    function pnl(stock){
      return marked.reduce((v,x)=>{
        const payoff=x.type==='stock'?stock:Math.max(0,(stock-x.strike)*(x.type==='call'?1:-1));
        return v+x.units*(payoff-x.price);
      },0);
    }
    // A continuous piecewise-linear payoff only has corners at strikes.
    const knots=[...new Set([0,...marked.filter(x=>x.type!=='stock').map(x=>x.strike)])].sort((a,b)=>a-b);
    const values=knots.map(pnl);
    const slope=marked.reduce((v,x)=>v+(x.type==='put'?0:x.units),0);
    const gain=slope>0?Infinity:Math.max(0,...values);
    const loss=slope<0?Infinity:Math.max(0,-Math.min(...values));
    const zeros=[];
    function add(a,b=a){
      const last=zeros.at(-1);
      if(last&&Math.abs(last[1]-a)<1e-8)last[1]=b;
      else zeros.push([a,b]);
    }
    const zero=x=>Math.abs(x)<1e-9;
    for(let i=0;i<knots.length;i++){
      const a=knots[i],b=knots[i+1],x=values[i],y=values[i+1];
      if(zero(x))add(a, (b===undefined?slope===0:zero(y))?(b??Infinity):a);
      else if(b!==undefined){
        if(!zero(y)&&x*y<0)add(a-x*(b-a)/(y-x));
      }else if(x*slope<0)add(a-x/slope);
    }
    return {marked,net,pnl,gain,loss,knots,zeros};
  }
  // Quotes and payment examples are fictional. Integer cents avoid rounding near limits.
  function settlement(caseId,cents) {
    const s=cents/100;
    switch(caseId){
      case 0:return [cents*1000,3540000,(Math.min(cents,3500)+60)*1000];
      case 1:return [s-100,Math.max(s-100,0)-6,Math.abs(s-100)-11];
      case 2:return [(s-100)*100,(Math.max(s,95)-103)*100,(Math.max(s,90)-101)*100];
      case 3:return [cents*1000,260000,(Math.min(cents,250)+14)*1000];
      default:throw RangeError('Unknown case');
    }
  }
  return {greeks,templates,strategy,settlement};
})(typeof module!=='undefined'?require('./model.js'):Pricing);
if(typeof module!=='undefined')module.exports=Finance;

