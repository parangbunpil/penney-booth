const CFG = window.PENNEY;
// 부스가 여러 개일 때: 주소 뒤에 ?room=booth2 처럼 붙이면 그 방을 사용합니다 (없으면 config.js의 기본 방)
{ const r = new URLSearchParams(location.search).get('room'); if(r && /^[A-Za-z0-9_-]{1,32}$/.test(r)) CFG.room = r; }
const $ = id => document.getElementById(id);
const SEQS = ['RRR','RRB','RBR','RBB','BRR','BRB','BBR','BBB'];
const SIM  = {RRR:88,RRB:75,RBR:67,RBB:67,BRR:67,BRB:67,BBR:75,BBB:88};
const NAME = {R:'빨강',B:'검정'};
const seqName = s => [...s].map(x => NAME[x]).join('·');
const dots = s => [...s].map(x => '<span class="dot '+x+'"></span>').join('');
const counter = s => (s[1]==='R'?'B':'R') + s[0] + s[1];

// 서버 함수 호출 (8초 안에 응답이 없으면 실패 처리)
async function rpc(fn, args){
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try{
    const r = await fetch(CFG.url + '/rest/v1/rpc/' + fn, {
      method:'POST',
      headers:{apikey:CFG.key, 'Content-Type':'application/json'},
      body:JSON.stringify(args),
      signal:ctrl.signal
    });
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
function setConn(ok){
  const c = $('conn'); if(!c) return;
  c.classList.toggle('bad', !ok);
  c.querySelector('span').textContent = ok ? '연결됨' : '연결 끊김 · 다시 시도 중';
}
const HEADER_HTML =
  '<div class="suits" aria-hidden="true"><span>♠</span><span class="r">♥</span><span class="r">♦</span><span>♣</span></div>'
  + '<h1>페니 게임</h1><div class="bulbs" aria-hidden="true"></div>';
