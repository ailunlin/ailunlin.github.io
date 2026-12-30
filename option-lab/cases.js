'use strict';
/* Each case uses a fixed, disclosed quote. No data or activity leaves this page. */
(()=>{
  const cases=[
    {
      name:['The Milan Order','米蘭採購單'],paper:['Purchase order','採購單'],route:['Milan to Taipei','米蘭至台北'],
      lot:['Leather bags · 200 × €500','皮件包款 · 200 件 × €500'],sum:'€100,000',due:['Payment due in 90 days','90 天後付款'],
      start:['Today · Buying season','今日 · 採購決策'],end:['Day 90 · Settlement','90 天後 · 付款日'],
      title:['Can you keep the Milan order on budget?','米蘭這批訂單，能守住預算嗎？'],
      lead:['You manage a Taipei boutique. You have NT$3.6 million to pay your supplier. How will you buy the euros?','你負責台北一家精品店的採購，付款預算是新台幣 360 萬元。你會怎麼買這筆歐元？'],
      choices:[
        [['Wait until payment day','等到付款日再換匯'],['Pay the exchange rate that day','按付款日的即期匯率買入']],
        [['Lock in a forward rate','簽遠期外匯合約'],['Fix the rate at NT$35.40 per euro','每歐元固定支付新台幣 35.40 元']],
        [['Buy a euro call option','買入歐元買權'],['Cap the rate at NT$35.00 plus a premium of NT$0.60 per euro','每歐元最高換匯價 35 元，另付 0.60 元權利金']]
      ],
      lessons:[
        ['Every NT$1 move changes the bill by NT$100,000. A rate above 36 puts you over budget.','每歐元匯率變動 1 元，總成本就會變動 10 萬元。匯率超過 36 元就會超支。'],
        ['The cost stays at NT$3.54 million even if the euro falls below the contracted rate of 35.40.','總成本固定在 354 萬元。即使歐元跌破 35.40 元，仍須按約定匯率買入。'],
        ['Including the NT$60,000 premium, the bill cannot exceed NT$3.56 million.','含 6 萬元權利金，總成本最高為 356 萬元。']
      ], names:[['Spot','即期換匯'],['Forward','遠期合約'],['Call incl. premium','歐元買權（含權利金）']],
      range:[3100,4000,10,3800],driver:['Settlement rate','付款日每歐元匯率'],budget:3600000
    },
    {
      name:['Earnings Surprise','財報揭曉'],paper:['Earnings watch','財報觀察'],route:['Software company','軟體公司'],
      lot:['1 share · Current price','1 股 · 今日股價'],sum:'$100',due:['Options expire on Friday','選擇權本週五到期'],
      start:['Monday · Before earnings','週一 · 公布財報前'],end:['Friday · At expiry','週五 · 到期日'],
      title:['How big a move would cover the premium?','股價要變動多少，才夠付權利金？'],
      lead:['A software company reports on Thursday. You expect a big move but the direction is unclear. Choose a position and compare the dollar outcome per share.','軟體公司週四公布財報。你預期股價將大幅波動，方向未知。選一個部位，比較每股損益。'],
      choices:[
        [['Buy one share','買入一股'],['Pay $100 today','今天支付 100 美元']],
        [['Buy a call','買入買權'],['$100 strike · $6 premium','履約價 100 美元，權利金 6 美元']],
        [['Buy a straddle','買入跨式組合'],['$100 call and put · $11 total premium','同時買入履約價 100 美元的買權和賣權，共付 11 美元']]
      ],
      lessons:[
        ['The share gains or loses a dollar for every dollar the stock moves. The three positions require different amounts of cash.','股價每變動 1 美元，每股損益也變動 1 美元。三個部位的初始成本不同。'],
        ['The call breaks even at $106. A small rally can still leave a loss after the $6 premium.','買權損益兩平點為 106 美元。股價小幅上漲仍可能無法抵銷 6 美元權利金。'],
        ['The combined premium is $11. The two break-even prices are $89 and $111.','合計權利金為 11 美元。兩個損益兩平點分別為 89 與 111 美元。']
      ], names:[['Share','股票'],['Call','買權'],['Straddle','跨式組合']],
      range:[6000,14000,100,8500],driver:['Stock at expiry','到期股價']
    },
    {
      name:['Portfolio Protection','投資組合保護'],paper:['Risk review','風險檢視'],route:['Equity portfolio','股票投資組合'],lot:['100 shares × $100','100 股 × 100 美元'],sum:'$10,000',due:['Protection budget · $300','避險預算 300 美元'],
      start:['Today · Risk meeting','今日 · 風險會議'],end:['Three months later · Expiry','三個月後 · 到期日'],
      title:['Can you keep the loss below $1,000?','能把損失控制在 1,000 美元以下嗎？'],
      lead:['Your desk holds 100 shares for three months. You can spend up to $300 on puts covering all 100 shares. What level of protection would you choose?','你持有 100 股，預計持有三個月。可以花最多 300 美元買進賣權，保障全部 100 股。你會選哪種方案？'],
      choices:[
        [['Keep the shares alone','只持有股票'],['No premium · No floor','免付權利金，沒有價格保護']],
        [['Set a $95 floor','設定 95 美元底價'],['$95 puts · $300 total premium','履約價 95 美元的賣權，權利金合計 300 美元']],
        [['Set a $90 floor','設定 90 美元底價'],['$90 puts · $100 total premium','履約價 90 美元的賣權，權利金合計 100 美元']]
      ],
      lessons:[
        ['Below $90 a share, the portfolio loses more than $1,000. There is no premium to recover if shares rise.','每股跌破 90 美元時，總損失將超過 1,000 美元。上漲時不用扣除權利金。'],
        ['The first $5 fall per share costs $500. Including the premium, maximum loss is $800.','每股最初 5 美元的跌幅造成 500 美元損失。含權利金的最大損失為 800 美元。'],
        ['This saves $200 in premium compared with the $95 put, but maximum loss rises to $1,100.','相較 95 美元賣權，省下 200 美元權利金，最大損失則增至 1,100 美元。']
      ],names:[['Shares only','只持有股票'],['With $95 puts','加買 95 美元賣權'],['With $90 puts','加買 90 美元賣權']],range:[5000,14000,100,8000],driver:['Stock at expiry','到期股價']
    },
    {
      name:['Airline Fuel','航空燃油'],paper:['Fuel contract','燃油合約'],route:['Long-haul fleet','長程機隊'],lot:['US gallons · One delivery','美制加侖 · 一次交貨'],sum:'100,000',due:['Delivery in six months','六個月後交貨'],
      start:['Today · Fuel purchasing','今日 · 燃油採購'],end:['Six months later · Delivery','六個月後 · 交貨日'],
      title:['How much is a fuel price cap worth?','燃油價格上限，值得付多少錢？'],
      lead:['An airline has $270,000 for one fuel delivery. Prices could move either way. Choose how to cover the entire order.','航空公司採購這批燃油的預算為 27 萬美元。燃油價格可能漲跌，你要如何安排整筆採購？'],
      choices:[
        [['Buy on delivery','到貨時購買'],['Pay the spot price per gallon','依交貨日每加侖現貨價付款']],
        [['Fix the price','鎖定價格'],['Pay $2.60 per gallon','每加侖固定 2.60 美元']],
        [['Buy a fuel call','買入燃油買權'],['$2.50 strike plus $0.14 premium per gallon','每加侖履約價 2.50 美元，另付權利金 0.14 美元']]
      ],
      lessons:[
        ['Each $0.10 increase costs another $10,000. The budget holds up to $2.70 per gallon.','每加侖上漲 0.10 美元，成本就增加 1 萬美元。每加侖最高可負擔 2.70 美元。'],
        ['The bill is fixed at $260,000. A price decline below $2.60 no longer reduces the cost.','總成本固定為 26 萬美元。即使每加侖跌破 2.60 美元，成本仍不變。'],
        ['With the $14,000 premium, the bill is capped at $264,000. The example assumes an exact fuel match.','含 14,000 美元權利金，成本上限為 264,000 美元。假設合約燃油與實際採購完全相符。']
      ],names:[['Spot','現貨'],['Fixed price','固定價'],['Call incl. premium','買權（含權利金）']],range:[150,400,1,320],driver:['Price per US gallon','每加侖價格'],budget:270000
    }
  ];
  const sketches=[
    '',
    '<path d="M40 38H220V165H40Z M49 48H211V155H49Z M109 165L100 181H160L151 165 M84 182H176 M61 62H116 M61 70H94 M65 130L95 102 111 118 147 80 160 93 194 62 M183 62H194V74"/><path class="etch" d="M65 138H196M65 98H196M65 118H196M105 80V138M145 80V138M185 80V138"/>',
    '<path d="M46 61L152 28 175 55 199 50 225 148 98 178Z M67 67L191 36 216 135 92 166Z M82 77L177 53 M85 86L165 66 M89 97L137 85 M100 144L120 113 133 120 148 95 161 100 181 76"/><path fill="var(--paper)" d="M190 96Q210 111 233 111Q235 160 190 183Q149 161 147 111Q170 110 190 96Z"/><path d="M190 104Q210 118 226 117Q225 152 190 175Q158 154 154 117Q175 115 190 104Z M173 136L186 150 209 124"/>',
    '<path d="M39 143L74 153 202 54Q222 39 232 40Q234 51 216 67L94 164 88 187 80 191 77 166 34 150Z M115 121L43 90 60 82 146 98 M143 126L161 191 172 181 174 101 M95 113L105 104 M99 115L110 106 M168 143L181 132 M171 147L184 135 M219 43L226 51"/><path class="etch" d="M18 115L77 68 M90 74L162 18 M196 153L253 108 M178 176L222 140 M72 163L214 51"/>'
  ];
  const prompts=[
    [['The stock rose 8%. Did the call make money?','股票上漲 8%，買權有賺錢嗎？'],['Stock $100 → $108 at expiry. Strike $100. You paid $10.45.','股價從 100 漲到到期時的 108 美元。履約價 100 美元，權利金 10.45 美元。'],[['Profit','獲利'],['Break-even','損益兩平'],['Loss','虧損']],2,['$8.00 payoff − $10.45 premium = a $2.45 loss. The call breaks even at $110.45.','到期給付 8 美元扣除 10.45 美元權利金，淨損 2.45 美元。損益兩平股價為 110.45 美元。']],
    [['Volatility rises. Which price goes up?','波動率上升，哪個選擇權會漲價？'],['Annual volatility moves from 20% to 50%. Spot and strike are $100, with one year left and a 5% rate.','年波動率從 20% 變成 50%。股價和履約價均為 100 美元，期限一年，利率 5%。'],[['Call only','只有買權'],['Put only','只有賣權'],['Both','兩者皆是']],2,['In this model the call rises from $10.45 to $21.79 and the put from $5.57 to $16.92. Both have positive vega.','模型中買權由 10.45 升至 21.79 美元，賣權由 5.57 升至 16.92 美元。兩者的 Vega 皆為正。']],
    [['Does a larger sample always get closer?','增加模擬次數，誤差一定會縮小嗎？'],['You increase a Monte Carlo run from 10,000 to 100,000 draws.','將蒙地卡羅模擬次數從 1 萬次增加至 10 萬次。'],[['Always','一定會'],['Not every time','不一定'],['Never','一定不會']],1,['More draws reduce typical sampling error, but the gap can widen on a single run. Try the playback in Pricing Lab.','增加抽樣次數可降低典型抽樣誤差，但單次結果的差距仍可能擴大。可以到 Pricing Lab 觀察播放過程。']]
  ];
  let lang=0,idx=0,choice=null,quiz=0,answer=null;
  const t=pair=>pair[lang];
  const set=(id,v)=>$(id).textContent=v;
  const title=(id,pair)=>set(id,t(pair));
  const cash=v=>(idx===0?'NT$':'$')+number(Math.abs(v),0);
  const label=(v,pair)=>lang?t(pair)+cash(v):cash(v)+' '+t(pair);
  function settle(){
    const c=cases[idx],value=+$('settle').value,cost=Finance.settlement(idx,value);
    setThumb($('settle'),value);
    const out=(idx===0?'NT$':'$')+number(value/100)+(idx===0?' / €':'');
    set('settle-value',out);
    $('settle').setAttribute('aria-valuetext',out);
    const d=c.budget?c.budget-cost[choice]:cost[choice];
    const under=c.budget?['under budget','預算剩餘 ']:['profit','獲利 '];
    const over=c.budget?['over budget','超出預算 ']:['loss','虧損 '];
    set('question',!d?t(c.budget?['Right on budget','剛好用完預算']:['Break-even','損益兩平']):label(d,d>0?under:over));
    let lesson=t(c.lessons[choice]);
    if(idx===2){
      const meets=[false,true,false][choice];
      lesson+=' '+t(meets?['The $1,000 loss limit holds at every expiry price.','所有到期股價情境都能將損失控制在 1,000 美元以下。']:['The $1,000 loss limit is not guaranteed.','這個方案無法保證損失低於 1,000 美元。']);
    }
    if(choice===2&&c.budget){
      const diff=cost[2]-cost[1];
      lesson+=' '+(diff===0?t(['The two hedges cost the same.','兩種避險成本相同。']):t(['You pay '+cash(diff)+(diff>0?' more':' less')+' than the fixed price.','比鎖定價格方案'+(diff>0?'多付 ':'少付 ')+cash(diff)+'。']));
    }
    set('lead',lesson);
    const head=c.budget?['Total cost','總成本']:['Net P&L','淨損益'];
    $('costs').innerHTML='<thead><tr><th>'+t(['Your choice ✓','你的選擇 ✓'])+'</th><th>'+t(head)+'</th></tr></thead><tbody>'+cost.map((v,i)=>'<tr class="'+(i===choice?'selected':'')+'"><th>'+t(c.names[i])+(i===choice?' ✓':'')+'</th><td>'+(v<0?'−':'')+cash(v)+'</td></tr>').join('')+'</tbody>';
  }
  function render(){
    const c=cases[idx];
    const resolved=choice!==null;
    $('brief').closest('section').lang=lang?'zh-Hant':'en';
    set('language',lang?'English':'繁中');
    $('orders').innerHTML=cases.map((x,i)=>'<button data-at="'+i+'" aria-pressed="'+(i===idx)+'">'+t(x.name)+'</button>').join('');
    title('paper-kind',c.paper);set('issue','№ 00'+(idx+1));
    $('bag').hidden=!!idx;
    $('sketch').innerHTML=idx?'<svg viewBox="0 0 276 202" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round" aria-hidden="true">'+sketches[idx]+'</svg>':'';
    for(const key of ['route','lot','due'])title(key,c[key]);
    set('sum',c.sum);
    title('day',resolved?c.end:c.start);
    title('disclosure',['Fictional quotes · No fees or financing costs','虛構報價 · 未計手續費與資金成本']);
    $('offers').hidden=resolved;
    $('outcome').hidden=!resolved;
    if(resolved){
      title('settle-label',c.driver);
      title('again',['← Try a different decision','← 回到原點，換個決定']);
      settle();
    }else{
      title('question',c.title);title('lead',c.lead);
      $('offers').innerHTML=c.choices.map(([a,b],i)=>'<button data-offer="'+i+'"><span>'+t(a)+'<span>'+t(b)+'</span></span><i aria-hidden="true">↗</i></button>').join('');
    }
  }
  function start(i){
    idx=i;choice=null;
    const [min,max,step,value]=cases[i].range;
    Object.assign($('settle'),{min,max,step,value});
    render();
  }
  function challenge(){
    const [prompt,facts,options,correct,explanation]=prompts[quiz];
    set('quiz-index',t(['Predict before you calculate','先猜，再驗證'])+'   /   0'+(quiz+1)+' of 03');
    title('quiz-prompt',prompt);title('facts',facts);
    $('answers').innerHTML=options.map((x,i)=>'<button data-ans="'+i+'" aria-pressed="'+(i===answer)+'">'+t(x)+'</button>').join('');
    $('another').hidden=answer===null;
    title('another',['Next question →','下一題 →']);
    $('solution').innerHTML=answer===null?'':'<strong>'+t(answer===correct?['Correct. ','答對了。']:['The answer is '+options[correct][0].toLowerCase()+'. ','答案是「'+options[correct][1]+'」。'])+'</strong>'+t(explanation);
  }
  $('orders').onclick=e=>{
    if(e.target.dataset.at===undefined)return;
    start(+e.target.dataset.at);
    $('orders').children[idx].focus({preventScroll:true});
  };
  $('language').onclick=()=>{lang=1-lang;render();challenge()};
  $('offers').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    choice=+b.dataset.offer;render();$('settle').focus({preventScroll:true});
  };
  $('again').onclick=()=>{const prev=choice;choice=null;render();$('offers').children[prev].focus({preventScroll:true})};
  $('settle').oninput=settle;
  $('answers').onclick=e=>{
    if(e.target.dataset.ans===undefined)return;
    answer=+e.target.dataset.ans;
    challenge();$('answers').children[answer].focus({preventScroll:true});
  };
  $('another').onclick=()=>{quiz=(quiz+1)%prompts.length;answer=null;challenge();$('answers').firstElementChild.focus({preventScroll:true})};
  start(0);challenge();
})();

