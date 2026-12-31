'use strict';
// Keep values (select keys, strategy legs and numerical inputs) independent of labels.
let isZH = false;
const local = (en, zh) => isZH ? zh : en;
const word = (() => {
  const zh = {
    'Stock price':'股價','Strike price':'履約價','Volatility':'波動率','Risk-free rate':'無風險利率',
    'Time to expiry':'到期期間',yr:'年',call:'買權',put:'賣權',stock:'股票',Call:'買權',Put:'賣權',
    'Monte Carlo':'蒙地卡羅',Current:'目前策略',Pinned:'比較基準',Unlimited:'無上限',
    'Long Call':'買進買權','Long Put':'買進賣權','Protective Put':'保護性賣權','Covered Call':'掩護性買權',
    'Long Straddle':'買進跨式','Bull Call Spread':'多頭買權價差',Custom:'自訂策略',
    'Net P&L':'淨損益','Entry cost¹':'建倉成本¹','Max loss':'最大損失','Max profit':'最大獲利','Break-even':'損益兩平點',
    '2008 · Financial crisis':'2008 · 金融危機','2020 · Pandemic shock':'2020 · 疫情衝擊',
    '2022 · Rising rates':'2022 · 升息週期','Fictional · Tech earnings':'模擬 · 科技公司財報',
    'Stock ($)':'股價（美元）','Volatility (%)':'波動率（%）','Call ($)':'買權（美元）','Put ($)':'賣權（美元）',
    Stock:'股價','Model rate':'模型利率','Days left':'剩餘天數',Illustration:'試算項目',First:'起始值',Now:'目前值',
    Measure:'指標',Base:'基準值',Adjusted:'調整後',Price:'價格',Formula:'理論價格',Simulation:'模擬估值',
    'Time left':'剩餘期限',Rate:'利率','Price change per $1 move':'股價每變動 1 美元的選擇權價格變化',
    'Delta change per $1 move':'股價每變動 1 美元的 Delta 變化','USD per calendar day':'每過一天的價格變化（美元）',
    'USD per volatility point':'波動率每變動一個百分點的價格變化（美元）',
    'USD per rate point':'利率每變動一個百分點的價格變化（美元）',
    'How much does the option move?':'股價變動時，選擇權價格會變多少？',
    'How quickly does delta change?':'股價變動時，Delta 變化有多快？',
    'What does one more day cost?':'再過一天，選擇權價格會變多少？',
    'What if volatility changes?':'波動率改變會如何影響價格？',
    'What if interest rates change?':'利率變動會如何影響價格？',
    'Play simulation':'播放模擬',Play:'播放',Pause:'暫停',Replay:'重新播放',
    'Pin for comparison':'設為比較基準','Replace comparison':'更新比較基準',
    'Pin current inputs':'將目前參數設為基準','Baseline saved · Update':'已儲存基準 · 更新',
    'Waiting for valid pricing results.':'正在等候有效的估值結果。'
  };
  return key => isZH ? zh[key] ?? key : key;
})();
(()=>{
  const button=document.getElementById('language');
  const title=document.title, meta=document.querySelector('meta[name="description"]'),description=meta.content;
  const labels=Array.from(document.querySelectorAll('[data-label-zh]'),el=>[el,el.getAttribute('aria-label')]);
  const copy=Array.from(document.querySelectorAll('[data-zh]'),el=>[el,el.textContent]);
  const initial=()=>{
    let lang=new URL(location.href).searchParams.get('lang');
    if(!lang)try{lang=localStorage.getItem('option-lab.locale')}catch{}
    return /^zh(?:-tw|-hant)?$/i.test(lang||'');
  };
  function apply(zh){
    isZH=zh;
    document.documentElement.lang=local('en','zh-Hant');
    document.title=local(title,'Option Lab · 商業案例與歐式選擇權估值 | Ellen Lin');
    meta.content=local(description,'透過精品採購、企業財報、投資組合與燃油案例，探索避險策略、選擇權估值、敏感度分析與市場回放。');
    for(const [el,en] of copy)el.textContent=local(en,el.dataset.zh);
    for(const [el,en] of labels)el.setAttribute('aria-label',local(en,el.dataset.labelZh));
    button.hidden=false;
    button.textContent=local('繁中','English');
    button.lang=local('zh-Hant','en');
    button.setAttribute('aria-label',local('切換至繁體中文','Switch to English'));
  }
  apply(initial());
  button.addEventListener('click',()=>{
    apply(!isZH);
    const lang=local('en','zh-TW');
    try{localStorage.setItem('option-lab.locale',lang)}catch{}
    const url=new URL(location.href);
    url.searchParams.set('lang',lang);
    try{history.replaceState(history.state,'',url)}catch{}
    window.dispatchEvent(new Event('locale-change'));
  });
  // A history entry may predate a language switch. A shared URL always wins.
  window.addEventListener('popstate',()=>{
    const next=initial();
    if(next!==isZH){apply(next);window.dispatchEvent(new Event('locale-change'))}
  });
})();
