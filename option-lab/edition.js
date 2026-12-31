'use strict';
(()=>{
  const fmt=x=>number(x,2);
  const money=x=>Number.isFinite(x)?(x<-.004999?'−':'')+'$'+fmt(Math.abs(x)):word('Unlimited');
  const signed=(x,d=4)=>(x>0?'+':'')+number(x,d);
  const snapshot=q=>isZH?describeInputs(q):['Spot '+usd(q.spot,2),'strike '+usd(q.strike,2),+(q.vol*100).toFixed(2)+'% volatility',+(q.rate*100).toFixed(2)+'% rate',q.years+'y'].join(' · ');
  const tr=(name,...cells)=>'<tr><th scope="row">'+word(name)+'</th>'+cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
  const head=(...a)=>'<thead><tr>'+a.map(x=>'<th scope="col">'+word(x)+'</th>').join('')+'</tr></thead>';
  const options=(el,list)=>el.replaceChildren(...list.map(k=>new Option(word(k),k)));
  const text=(id,t)=>$(id).textContent=word(t);
  let page='', baseline={spot:100,strike:100,vol:.2,years:1,rate:.05};
  const current=()=>!$('error').textContent&&series.length>0;
  const resize=new ResizeObserver(()=>refresh());
  // Cartesian charts with shared zero and reference lines. Readouts use unrounded values.
  function plotLines(id,curves,{xLabel=x=>compact(x),yLabel=x=>compact(x),cursor,zero=false,last,domain,notes,xticks,yExtent}={}){
    const host=$(id),w=host.clientWidth,h=host.clientHeight-31;
    if(!w)return;
    const a=curves.flatMap(c=>c.points),ys=a.map(v=>v[1]),xs=a.map(v=>v[0]);
    if(zero)ys.push(0);
    if(yExtent)ys.push(...yExtent);
    const lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.11||.01;
    const [min,max]=domain||[Math.min(...xs),Math.max(...xs)];
    const minY=lo-pad,maxY=hi+pad;
    const ticks=Array.from({length:5},(_,i)=>minY+i*(maxY-minY)/4);
    const left=Math.max(38,...ticks.map(x=>yLabel(x).length*7+10)),right=w-9;
    const X=x=>left+(right-left)*(x-min)/(max-min||1);
    const Y=y=>h-29-(y-minY)*(h-43)/(maxY-minY);
    let svg='';
    ticks.forEach(t=>{svg+=line(left,Y(t),right,Y(t))+label(left-7,Y(t)+4,yLabel(t),'end')});
    const n=w<460?2:4;
    let xt=xticks||Array.from({length:n+1},(_,i)=>min+(max-min)*i/n);
    xt.forEach((t,i)=>{svg+=label(X(t),h-7,xLabel(t),!i?'start':i===xt.length-1?'end':'middle')});
    if(zero)svg+=line(left,Y(0),right,Y(0),'#847e75');
    if(cursor!==undefined)svg+=line(X(cursor),14,X(cursor),h-29,gold,'stroke-dasharray="3 3"');
    curves.forEach(({points,name},i)=>{
      const pts=last===undefined?points:points.slice(0,last+1),color=i?gold:ink;
      const path=poly(pts.map(([x,y])=>[X(x),Y(y)]),color,2);
      svg+=i?path.replace('<polyline','<polyline stroke-dasharray="6 4"'):path;
      const pin=pts.find(pt=>pt[0]===cursor)||pts.at(-1);
      if(pin)svg+=point(X(pin[0]),Y(pin[1]),color);
    });
    host.innerHTML='<svg role="img" aria-label="'+notes+'" viewBox="0 0 '+w+' '+h+'">'+svg+'</svg><div class="fine">'+curves.map((c,i)=>legend(i?'dash':'ink',word(c.name))).join('')+'</div>';
  }
  // Play the 181 cumulative estimates obtained from the actual valuation sample.
  let customBaseline=false,pos=0,liveTimer,rpTimer;
  function stopLive(){
    clearInterval(liveTimer);liveTimer=null;
    text('live-play',pos>=180?'Replay':'Play simulation');
  }
  function reveal(){
    graph.querySelectorAll('polyline').forEach(path=>{
      if(plot==='paths'&&page==='pricing'&&(liveTimer||pos>0&&pos<180)){
        path.style.clipPath='inset(0 '+(100-pos/1.8)+'% 0 0)';
      }else path.style.clipPath='';
    });
  }
  window.addEventListener('chart-ready',reveal);
  function live(){
    if(!timeline.length||page!=='pricing')return;
    const side=$('live-kind').value,now=timeline[pos],gap=Math.abs(now[side]-exact[side]);
    const count=number(now.n,0);
    setThumb($('live-time'),pos);
    $('live-time').setAttribute('aria-valuetext',count+local(' simulations',' 次模擬'));
    text('draws',count+' / '+number(p.runs,0));
    text('live-copy',local('At '+count+' draws the '+side+' estimate is '+usd(now[side])+', a gap of '+usd(gap)+' from the '+usd(exact[side])+' benchmark. The gap can grow between steps.',
      '模擬 '+count+' 次後，'+word(side)+'估值為 '+usd(now[side])+'，與理論價 '+usd(exact[side])+' 相差 '+usd(gap)+'。模擬次數增加時，價差有時也會擴大。'));
    const data=timeline.map((r,i)=>[i,r[side]]);
    plotLines('live-chart',[{name:'Monte Carlo',points:data.slice(0,pos+1)},{name:'Black–Scholes',points:[[0,exact[side]],[180,exact[side]]]}],{cursor:pos,xLabel:i=>compact(timeline[Math.round(i)].n),notes:local('Simulation estimate and Black–Scholes price by draw count','模擬次數增加時，蒙地卡羅估值與 Black–Scholes 理論價的變化'),yExtent:data.map(pt=>pt[1]),domain:[0,180]});
    reveal();
  }
  function startLive(){
    if(!current()||timeline.length<181)return;
    if(pos===180)pos=0;
    if(plot!=='paths')document.querySelector('[data-plot="paths"]').click();
    text('live-play','Pause');
    liveTimer=setInterval(()=>{
      pos=Math.min(180,pos+1);live();
      if(pos===180)stopLive();
    },60/+$('live-speed').value);
    live();
  }
  $('live-play').onclick=()=>liveTimer?stopLive():startLive();
  $('live-time').oninput=e=>{pos=+e.target.value;stopLive();live()};
  $('live-speed').onchange=()=>{if(liveTimer){stopLive();startLive()}};
  $('live-kind').onchange=live;
  function note(){
    const before=Pricing.analytical(baseline);
    text('changes',local('Compared with '+snapshot(baseline)+', the call moved '+signed(exact.call-before.call)+' USD and the put '+signed(exact.put-before.put)+' USD.',
      '與基準情境（'+snapshot(baseline)+'）相比，買權價格變動 '+signed(exact.call-before.call)+' 美元，賣權價格變動 '+signed(exact.put-before.put)+' 美元。'));
    const last=series.at(-1);
    if(last)text('diffs',local('At '+number(last.n,0)+' draws the absolute gaps are '+usd(Math.abs(last.call-exact.call))+' for the call and '+usd(Math.abs(last.put-exact.put))+' for the put. These are differences from the formula on one sample.',
      '本次模擬共 '+number(last.n,0)+' 次，買權與理論價相差 '+usd(Math.abs(last.call-exact.call))+'，賣權相差 '+usd(Math.abs(last.put-exact.put))+'。價差僅反映這一組樣本的結果。'));
  }
  $('pin').onclick=()=>{customBaseline=true;baseline={...p};note();text('pin','Baseline saved · Update')};
  // Multi-leg expiry diagram. A pinned position keeps its original premiums.
  let legs=[],saved=null,book=null,terminal=null,range=200;
  const templates=Object.keys(Finance.templates);
  options($('template'),templates.concat('Custom'));
  function choose(){
    const preset=Finance.templates[$('template').value];
    if(preset)legs=preset.map(([units,type,m=1])=>({units,type,strike:Math.max(.01,Math.round(p.strike*m*100)/100)}));
    build();
  }
  function build(){
    text('studio-error','');
    $('compare').disabled=false;
    $('legs').innerHTML=legs.map(({units,type,strike},i)=>{
      const tag=' leg '+(i+1);
      return '<div class="leg"><input aria-label="Units'+tag+'" type="number" min="-100" max="100" step="1" value="'+units+'">'+
        '<select aria-label="Type'+tag+'">'+['stock','call','put'].map(k=>'<option '+(type===k?'selected':'')+' value="'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</option>').join('')+'</select>'+
        '<input aria-label="Strike'+tag+'" type="number" min=".01" max="200000" step=".01" value="'+strike+'" '+(type==='stock'?'disabled':'')+'>'+
        '<button aria-label="Remove'+tag+'" '+(legs.length===1?'disabled':'')+'>×</button><span class="fine"></span></div>';
    }).join('');
    legLabels();
    $('add').disabled=legs.length>=8;
    studio();
  }
  function legLabels(){
    Array.from($('legs').children).forEach((row,i)=>{
      const tag=' leg '+(i+1);
      ['Units','Type','Strike','Remove'].forEach((label,j)=>{
        const zh=['數量','商品類型','履約價','移除'][j];
        row.children[j].setAttribute('aria-label',local(label+tag,(j===3?'移除':'')+'第 '+(i+1)+' 筆部位'+(j===3?'':'的'+zh)));
      });
      for(const opt of row.children[1].options){
        const k=opt.value;
        opt.textContent=local(k[0].toUpperCase()+k.slice(1),word(k));
      }
    });
  }
  function invalidPosition(){
    return local('Last valid result shown. Use whole units from −100 to 100 excluding zero, and strikes from $0.01 to $200,000.',
      '目前顯示上一次有效的結果。數量須為 −100 到 100 之間的非零整數，履約價須介於 $0.01 和 $200,000 之間。');
  }
  function edit(){
    const rows=Array.from($('legs').children);
    rows.forEach(row=>{row.children[2].disabled=row.children[1].value==='stock'});
    const inputs=rows.flatMap(row=>[row.children[0],row.children[2]]);
    let invalid=false;
    inputs.forEach(el=>{
      const bad=!el.disabled&&(!el.value||!el.validity.valid||el.valueAsNumber===0);
      el.setAttribute('aria-invalid',String(bad));if(bad)invalid=true;
    });
    $('template').value='Custom';
    $('compare').disabled=invalid;
    $('add').disabled=invalid||rows.length>=8;
    text('studio-error',invalid?invalidPosition():'');
    if(invalid)return;
    legs=rows.map(row=>({units:+row.children[0].value,type:row.children[1].value,strike:+row.children[2].value||p.strike}));
    studio();
  }
  $('legs').oninput=edit;
  $('legs').onclick=e=>{
    if(!e.target.matches('button')||legs.length===1)return;
    legs.splice([...$('legs').children].indexOf(e.target.parentElement),1);
    $('template').value='Custom';build();
  };
  $('add').onclick=()=>{
    legs.push({type:'call',units:1,strike:p.strike});
    $('template').value='Custom';build();
  };
  $('compare').onclick=()=>{saved=book;studio()};
  $('unpin').onclick=()=>{saved=null;studio()};
  $('template').onchange=choose;
  $('terminal').oninput=e=>{terminal=range*(+e.target.value)/2000;studio()};
  function describe(book){
    return book.marked.map(x=>signed(x.units,0)+' '+word(x.type)+(x.type==='stock'?'':local(' K ',' 履約價 ')+usd(x.strike,2))+' @ '+usd(x.price,3)).join(' · ');
  }
  function studio(){
    if(!legs.length)return;
    book=Finance.strategy(p,legs);
    book.marked.forEach((x,i)=>$('legs').children[i].lastChild.textContent=local('Entry '+usd(x.price)+' per unit','每單位建倉價格 '+usd(x.price)));
    text('basis',snapshot(p)+local(' · Each leg keeps its own strike.',' · 各部位沿用各自的履約價。'));
    $('unpin').hidden=!saved;
    text('compare',saved?'Replace comparison':'Pin for comparison');
    const views=saved?[book,saved]:[book];
    range=Math.max(p.spot*1.65,...views.flatMap(b=>b.knots.concat(b.zeros.flat().filter(Number.isFinite))).map(k=>k*1.25));
    terminal=Math.min(range,terminal??p.spot);
    setThumb($('terminal'),terminal/range*2000);
    text('terminal-value',usd(terminal,2));
    $('terminal').setAttribute('aria-valuetext',usd(terminal,2));
    const curves=views.map((b,i)=>({name:i?'Pinned':'Current',points:[...new Set([...b.knots,terminal,range])].sort((a,b)=>a-b).map(s=>[s,b.pnl(s)])}));
    plotLines('pnl',curves,{xLabel:shortMoney,cursor:terminal,zero:true,notes:local('Net profit or loss in dollars against stock price at expiry','不同到期股價下的淨損益（美元）')});
    const breaks=b=>b.zeros.map(([a,z])=>usd(a,2)+(z===a?'':z===Infinity?local(' and above',' 以上'):local(' to ',' 至 ')+usd(z,2))).join(local(', ','、'))||local('None','無');
    const row=(n,fn)=>tr(n,...views.map(fn));
    $('compare-table').innerHTML='<table>'+head('USD',...curves.map(c=>c.name))+'<tbody>'+row('Net P&L',b=>money(b.pnl(terminal)))+row('Entry cost¹',b=>money(b.net))+row('Max loss',b=>money(b.loss))+row('Max profit',b=>money(b.gain))+row('Break-even',breaks)+'</tbody></table><p class="fine">'+local('¹ A negative entry cost is a credit. The horizontal axis shows the stock price at expiry.','¹ 建倉成本為負代表淨收款。橫軸為到期股價。')+'</p>';
    text('pinned-legs',saved?local('Pinned · ','比較基準 · ')+describe(saved):'');
  }
  // Sensitivities are analytical. Curves fully reprice after the selected shock.
  const gs={
    Delta:['spot','Stock price','Price change per $1 move','How much does the option move?'],
    Gamma:['spot','Stock price','Delta change per $1 move','How quickly does delta change?'],
    Theta:['years','Time left','USD per calendar day','What does one more day cost?'],
    Vega:['vol','Volatility','USD per volatility point','What if volatility changes?'],
    Rho:['rate','Rate','USD per rate point','What if interest rates change?']
  };
  let greek='Delta';
  $('greek-menu').innerHTML=Object.keys(gs).map(k=>'<button data-g="'+k+'">'+k+'</button>').join('');
  $('greek-menu').onclick=e=>{if(e.target.dataset.g){greek=e.target.dataset.g;$('shock').value=100;greeks()}};
  $('g-kind').onchange=greeks;$('shock').oninput=greeks;
  $('zero').onclick=()=>{$('shock').value=100;greeks()};
  function greeks(){
    toggle('greek-menu','g',greek);
    const [key,label,unit,question]=gs[greek].map(word);
    const side=$('g-kind').value,u=+$('shock').value;
    const [lo,hi]=({spot:[p.spot*.5,p.spot*1.5],years:[1/365,p.years*1.5],vol:[.001,p.vol+.3],rate:[p.rate-.03,p.rate+.03]})[key];
    const value=x=>key==='years'?number(x*365,1)+local(' days',' 天'):key==='spot'?usd(x,2):number(x*100,2)+'%';
    const steps=Array.from({length:201},(_,i)=>p[key]+(i-100)/100*(i<100?p[key]-lo:hi-p[key]));
    const result=steps.map(x=>Finance.greeks({...p,[key]:x},side));
    const q={...p,[key]:steps[u]},newPrice=Pricing.analytical(q)[side];
    text('g-unit',greek+' · '+unit);
    text('g-title',question);text('driver',label);
    text('magnitude',value(q[key]));setThumb($('shock'),u);$('shock').setAttribute('aria-valuetext',value(q[key]));
    text('g-base',local('Baseline · '+snapshot(p)+'. One point is one percentage point. Theta uses a 365-day year.',
      '基準情境 · '+snapshot(p)+'。利率與波動率每一點代表一個百分點，Theta 以一年 365 天計算。'));
    text('g-caption',local(greek+' by '+label.toLowerCase(),
      label+'與 '+greek+' 的關係'));
    const change=newPrice-exact[side];
    const detail=greek==='Gamma'?' Delta moves from '+number(result[100].Delta,4)+' to '+number(result[u].Delta,4)+'.':'';
    text('g-read',local('At '+value(q[key])+', '+greek.toLowerCase()+' is '+number(result[u][greek],5)+'. The '+side+' is worth '+usd(newPrice)+', a change of '+signed(change)+' USD from the starting price.'+detail,
      label+'為 '+value(q[key])+' 時，'+greek+' 為 '+number(result[u][greek],5)+'。'+word(side)+'價值為 '+usd(newPrice)+'，較基準變動 '+signed(change)+' 美元。'+(greek==='Gamma'?'Delta 從 '+number(result[100].Delta,4)+' 變為 '+number(result[u].Delta,4)+'。':'')));
    plotLines('g-chart',[{name:greek+' · '+word(side),points:steps.map((x,i)=>[x,result[i][greek]])}],{cursor:q[key],xLabel:x=>key==='years'?compact(x*365)+local('d','天'):key==='spot'?shortMoney(x):compact(x*100)+'%',yLabel:x=>Math.abs(x)<.001&&x!==0?x.toExponential(1):compact(x),notes:local(greek+' sensitivity as '+label.toLowerCase()+' varies',greek+' 隨'+label+'變動的情形')});
    $('sensitivity').innerHTML=head('Measure','Base','Adjusted')+'<tbody>'+tr('Price',usd(exact[side]),usd(newPrice))+Object.keys(gs).map(k=>tr(k,number(result[100][k],5),number(result[u][k],5))).join('')+'</tbody>';
  }

  // Each record contains a date, observed upper policy bound (percent),
  // fictional stock price, assumed volatility (percent) and teaching note.
  const events={
    '2008 · Financial crisis':[
      ['2008-03-18',2.25,100,22,'An uneasy spring','Use this example as a reference before market stress builds.',
        '動盪的春天','先記下這次的估值，接著觀察市場壓力升高時，價格如何變化。'],
      ['2008-04-30',2,103,24,'A smaller cut','The policy rate falls a quarter point. Our sample share recovers slightly.',
        '降息幅度縮小','政策利率調降 0.25 個百分點。情境中的股價略有回升。'],
      ['2008-10-08',1.5,78,55,'A coordinated cut','An assumed stock drawdown and a volatility jump lift the value of the put.',
        '聯手降息','在這個情境中，股價下跌、波動率急升，兩者都推高了賣權價值。'],
      ['2008-10-29',1,69,72,'Demand for protection','The illustrative put moves further into the money.',
        '避險需求升溫','股價進一步跌破履約價，賣權的價內程度加深。'],
      ['2008-12-16',.25,73,49,'Close to zero','The target becomes a range. Less time remains for a recovery before expiry.',
        '利率逼近零','政策利率改以區間表示。距到期日越近，留給股價回升的時間也越短。']
    ],
    '2020 · Pandemic shock':[
      ['2020-02-19',1.75,100,16,'Before the sell-off','Start with a hypothetical share at its strike.',
        '賣壓出現前','從一檔假設的股票開始，此時股價等於履約價。'],
      ['2020-03-04',1.25,89,39,'An emergency cut','Our hypothetical share falls while volatility more than doubles.',
        '緊急降息','模擬股價下跌，波動率升至原來的兩倍以上。'],
      ['2020-03-16',.25,68,78,'Market stress','The model now assigns much more value to protection.',
        '市場承壓','模型估算的賣權價格大幅上升，買進保護的成本也隨之提高。'],
      ['2020-04-29',.25,85,43,'A partial rebound','The policy range holds. A rebound and lower volatility both reduce the put price.',
        '股價部分回升','政策利率區間維持不變。股價反彈與波動率回落都讓賣權價格下降。'],
      ['2020-06-10',.25,97,28,'A different starting point','The share nears $100 again, with different volatility and less time remaining.',
        '相近的股價，不同的條件','股價再次接近 100 美元，但波動率已改變，距到期日也更近。']
    ],
    '2022 · Rising rates':[
      ['2022-03-17',.5,100,21,'The first increase','Follow the same contract as the policy rate changes.',
        '首次升息','追蹤同一份合約，觀察政策利率變動時的價格。'],
      ['2022-05-05',1,96,25,'A half-point move','Here a falling stock offsets some of the effect of higher rates on the call.',
        '升息半個百分點','在這個情境中，股價下跌抵銷了部分升息對買權價格的影響。'],
      ['2022-06-16',1.75,87,34,'A faster pace','There is less time left and the put now has intrinsic value.',
        '升息步調加快','到期日逐漸接近，賣權已有內含價值。'],
      ['2022-07-28',2.5,92,28,'A midyear recovery','The stock rebounds in the model as the target rises again.',
        '年中反彈','政策利率目標再度上調，模型中的股價也出現反彈。'],
      ['2022-09-22',3.25,85,32,'Rates pass three percent','A higher rate reduces the present value of the strike. Stock and volatility also change.',
        '利率突破 3%','利率越高，履約價的現值越低。這段期間股價與波動率也在變化。'],
      ['2022-11-03',4,88,27,'A shorter horizon','The model stock remains below the strike.',
        '到期日接近','模擬股價仍低於履約價。'],
      ['2022-12-15',4.5,91,23,'The year closes','Use Rho in Greeks to isolate the effect of rates alone.',
        '年末回顧','到「敏感度分析」選擇 Rho，看看只改變利率會如何影響估值。']
    ],
    'Fictional · Tech earnings':[
      ['Day 1',4,100,20,'The calendar fills','A fictional software company is about to report earnings.',
        '財報季將至','一家虛構的軟體公司即將公布財報。'],
      ['Day 5',4,101,32,'Expectations build','The assumed volatility rises while the share barely moves.',
        '市場期待升溫','股價幾乎沒變，假設的波動率卻持續上升。'],
      ['Day 7',4,102,48,'Before the release','The same strike now carries a larger time premium.',
        '公布前夕','履約價相同，權利金中的時間價值卻更高。'],
      ['Day 8',4,106,19,'Good news, cheaper call','The stock rises, yet the fall in volatility more than offsets the gain for the call.',
        '消息利多，買權反而變便宜','雖然股價上漲，波動率下滑對買權的影響更大，買權價格因此走低。'],
      ['Day 12',4,104,21,'After the news','Compare the premium now with its level before the release.',
        '消息公布後','比較現在和財報公布前的權利金。']
    ]
  };
  options($('event'),Object.keys(events));
  let frames=[],step=0,fictitious=false;
  function eventData(){
    stopReplay();step=0;
    const data=events[$('event').value];
    fictitious=$('event').selectedIndex===3;
    const days=s=>fictitious?+s.slice(4):Date.parse(s)/86400000;
    frames=data.map(([date,rate,spot,vol,title,story,titleZh,storyZh])=>{
      const years=1-(days(date)-days(data[0][0]))/365;
      return {date,rate,spot,vol,title,story,titleZh,storyZh,years,...Pricing.analytical({spot,strike:100,vol:vol/100,rate:rate/100,years})};
    });
    $('rp-time').max=frames.length-1;
    replay();
  }
  const eventDate=date=>fictitious&&isZH?'第 '+date.slice(4)+' 天':date;
  function replay(){
    if(!frames.length)return;
    const f=frames[step],field=$('track').value;
    setThumb($('rp-time'),step);
    $('rp-time').setAttribute('aria-valuetext',eventDate(f.date));
    $('prev').disabled=!step;$('next').disabled=step===frames.length-1;
    text('when',eventDate(f.date)+local('  /  '+(step+1)+' of '+frames.length,'   ·   第 '+(step+1)+' 步，共 '+frames.length+' 步'));
    text('headline',local(f.title,f.titleZh));text('story',local(f.story,f.storyZh));
    let url='https://www.federalreserve.gov/monetarypolicy/openmarket.htm';
    if(['2020-04-29','2020-06-10','2020-02-19'].includes(f.date)){
      const code=f.date==='2020-02-19'?'20200129':f.date.replaceAll('-','');
      url='https://www.federalreserve.gov/newsevents/pressreleases/monetary'+code+'a.htm';
    }
    $('historical').innerHTML=fictitious?local('Entirely hypothetical, including the 4% rate.','此情境完全虛構，包括 4% 的利率假設。'):
      '<a href="'+url+'">'+local('Fed target ↗','聯準會利率目標 ↗')+'</a> · '+number(f.rate,2)+
      local('%. The upper bound (or point target) is a historical observation used as a simplified rate proxy.','%。以當時目標區間的上限或單一目標值，作為模型利率的近似值。');
    const cols=field==='call'?['call','put']:[field];
    const labels={spot:'Stock ($)',vol:'Volatility (%)',call:'Call ($)',put:'Put ($)'};
    const curves=cols.map(k=>({name:labels[k],points:frames.map((f,i)=>[i,f[k]])}));
    plotLines('history',curves,{cursor:step,last:step,notes:local('Illustrative pricing by event, from '+frames[0].date+' to '+f.date,'從'+eventDate(frames[0].date)+'到'+eventDate(f.date)+'的情境試算'),xticks:frames.map((f,i)=>i),xLabel:i=>'#'+(i+1)});
    const data=[['Stock','spot'],['Volatility','vol'],['Model rate','rate'],['Call','call'],['Put','put']];
    $('tape').innerHTML=head('Illustration','First','Now')+'<tbody>'+data.map(([name,k])=>{
      const format=x=>k==='vol'||k==='rate'?number(x,2)+'%':usd(x,2);
      return tr(name,format(frames[0][k]),format(f[k]));
    }).join('')+tr('Days left','365',Math.round(f.years*365))+'</tbody>';
  }
  function stopReplay(){
    clearInterval(rpTimer);rpTimer=null;text('rp-play',step===frames.length-1?'Replay':'Play');
  }
  function advance(i){
    step=Math.max(0,Math.min(i,frames.length-1));stopReplay();replay();
  }
  function play(){
    if(step===frames.length-1)step=0;
    replay();text('rp-play','Pause');
    rpTimer=setInterval(()=>{step++;replay();if(step===frames.length-1)stopReplay()},2600/+$('rp-speed').value);
  }
  $('prev').onclick=()=>advance(step-1);$('next').onclick=()=>advance(step+1);
  $('rp-play').onclick=()=>rpTimer?stopReplay():play();
  $('rp-speed').onchange=()=>{if(rpTimer){stopReplay();play()}};
  $('rp-time').oninput=e=>advance(+e.target.value);
  $('event').onchange=eventData;$('track').onchange=replay;
  function research(){
    text('r-inputs',snapshot(p));
    if(!current()){
      text('pdf-msg',$('error').textContent?local('Correct the highlighted inputs in Pricing Lab to update the report.','請先到「選擇權估值」修正標示的參數，再更新報告。'):local('Running the simulation…','模擬進行中…'));
      text('synopsis',local('The report follows the current pricing inputs.','報告依目前的估值參數產生。'));
      text('r-prices','');return;
    }
    const last=series.at(-1);
    text('synopsis',isZH?'比較 '+number(last.n,0)+' 次模擬的結果與 Black–Scholes 理論價。買權相差 '+usd(Math.abs(last.call-exact.call))+'，賣權相差 '+usd(Math.abs(last.put-exact.put))+'。':'Compare '+number(last.n,0)+' simulated outcomes with Black–Scholes. The call differs by '+usd(Math.abs(last.call-exact.call))+' and the put by '+usd(Math.abs(last.put-exact.put))+'.');
    $('r-prices').innerHTML='<table>'+head('USD','Formula','Simulation')+'<tbody>'+tr('Call',usd(exact.call),usd(last.call))+tr('Put',usd(exact.put),usd(last.put))+'</tbody></table>';
    text('pdf-msg',local('One page · English · Generated in your browser','單頁 · 繁體中文 · 由瀏覽器直接產生'));
  }
  // Keep the embedded Traditional Chinese font off the initial load.
  let zhReport,preparing=false;
  function loadReport(){
    if(!zhReport)zhReport=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='report-zh.js?v=3';
      script.onload=()=>typeof analystPDFzh==='function'?resolve(analystPDFzh):script.onerror();
      script.onerror=()=>{zhReport=null;script.remove();reject(new Error('PDF'))};
      document.head.append(script);
    });
    return zhReport;
  }
  $('pdf').onclick=async()=>{
    if(!current()||preparing)return;
    const zh=isZH,inputs=p,prices=exact,last=series.at(-1);
    preparing=true;
    $('pdf').disabled=true;
    let file;
    try{
      text('pdf-msg',local('Preparing PDF…','正在製作 PDF…'));
      const report=zh?await loadReport():analystPDF;
      file=new Blob([report(inputs,prices,last)],{type:'application/pdf'});
    }catch{
      text('pdf-msg',local('Could not prepare the PDF. Please try again.','無法製作 PDF，請再試一次。'));
      return;
    }finally{
      preparing=false;
      $('pdf').disabled=!current();
    }
    const anchor=document.createElement('a');anchor.href=URL.createObjectURL(file);
    anchor.download='Option-Lab-Valuation-'+inputs.runs+(zh?'-zh-TW':'')+'.pdf';
    document.body.append(anchor);anchor.click();anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(anchor.href),60000);
    if(inputs===p&&current()&&zh===isZH)text('pdf-msg',local('PDF prepared for '+number(inputs.runs,0)+' simulations.','已產生 '+number(inputs.runs,0)+' 次模擬的 PDF 報告。'));
  };
  function refresh(){
    if(page==='pricing'&&current()){live();note()}
    if(page==='strategy')studio();
    if(page==='replay')replay();
    if(page==='greeks')greeks();
    if(page==='research')research();
  }
  function ready(){
    for(const id of ['live-play','live-time','pdf','pin'])$(id).disabled=!current();
    if(preparing)$('pdf').disabled=true;
    refresh();
  }
  function relabel(){
    for(const id of ['template','event'])for(const option of $(id).options)option.textContent=word(option.value);
    legLabels();
    if($('studio-error').textContent)text('studio-error',invalidPosition());
    text('live-play',liveTimer?'Pause':pos>=180?'Replay':'Play simulation');
    text('rp-play',rpTimer?'Pause':step===frames.length-1?'Replay':'Play');
    text('pin',customBaseline?'Baseline saved · Update':'Pin current inputs');
    if(!current())text('live-copy','Waiting for valid pricing results.');
    refresh();
  }
  window.addEventListener('locale-change',relabel);
  window.addEventListener('pricing-start',()=>{
    pos=0;stopLive();timeline=[];reveal();
    for(const id of ['live-play','live-time','pdf','pin'])$(id).disabled=true;
    text('live-copy','Waiting for valid pricing results.');
    text('live-chart','');text('draws','');text('changes','');text('diffs','');
  });
  window.addEventListener('pricing-finish',ready);
  const pages=[...document.querySelectorAll('[data-page]')];
  const links=[...document.querySelectorAll('.ed-nav a')];
  function route(){
    const key=location.hash.slice(1);
    let dest=pages.find(x=>x.dataset.page===key)?.dataset.page;
    if(['valuation','inputs','live'].includes(key))dest='pricing';
    if(key==='predict')dest='explore';
    if(!dest&&key&&page)return;
    page=dest||'explore';
    stopLive();stopReplay();
    pages.forEach(el=>el.hidden=el.dataset.page!==page);
    links.forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    if(page==='strategy'&&!legs.length)choose();
    if(page==='replay'&&!frames.length)eventData();
    if(page==='pricing')draw();
    ready();
    if(key==='live')document.querySelector('.live').scrollIntoView();
    else if(['predict','inputs','valuation','method'].includes(key))$(key).scrollIntoView();
    else if(key)window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopLive();stopReplay()}});
  resize.observe(document.querySelector('.ed-nav'));
  relabel();
  route();
})();

