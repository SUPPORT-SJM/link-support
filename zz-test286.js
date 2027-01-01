(async()=>{
const raw=await fetch('https://raw.githubusercontent.com/SUPPORT-SJM/link-support/f8f9edc3d48b333c71e0ba088340bd3b952729aa/BAM/lecture/minna.html',{cache:'no-store'}).then(r=>r.text());
const mock=`<script>(function(){
var K=['👍','💖','⭐','💪','👏','🔥','🙌'],W=Date.now(),L=window.LOG=[];window.DELAY=3000;window.FAIL='';
function R(o,me){return K.map(function(e){return{e:e,n:(o||{})[e]||0,me:me===e,names:[]}})}
function fb(a){return a.map(function(x,i){return '【質問'+(i+1)+'】見本の質問 '+(i+1)+' です。\\\\n【回答】'+x}).join('\\\\n\\\\n')}
var D=window.DATA=[];
for(var i=1;i<=24;i++)D.push({id:'old'+i+'|1',k:'old'+i,name:'見本 その'+i,kei:'HERO',d:1,at:'2027/01/01 0'+(i/10|0)+':'+('0'+(i%10)).slice(-2),only:false,mine:false,text:fb(['見本の答え '+i]),r:R()});
['はじめの一歩として、毎朝のあいさつを続けます。','二日目は、話を聞くことを意識しました。','三日目は、朝の時間に書き出しをしました。'].forEach(function(t,i){D.push({id:'h|'+(i+1),k:'h',name:'見本 はなこ',kei:'ルミナス',d:i+1,l:3,at:'2027/01/0'+(i+1)+' 08:30',only:false,mine:false,text:fb([t,'見本の二つ目の答えです。']),r:R(i?{}:{'💖':2})})});D.push({id:'z|1',k:'z',name:'見本 はなこ',kei:'ルミナス',d:1,l:1,at:'2027/01/01 08:10',only:false,mine:false,text:fb(['同じ名前の、べつの方の見本です。']),r:R()});D.push({id:'a|0',k:'a',name:'見本 たろう',kei:'HERO',d:0,at:'2027/01/01 10:00',only:false,mine:false});
D.push({id:'a|1',k:'a',name:'見本 たろう',kei:'HERO',d:1,at:'2027/01/01 10:30',only:false,mine:false,text:fb(['毎日1つ、だれかのよい所を見つけて伝えます。','はじめは緊張しましたが、書いてみると、自分のやりたいことがはっきりしてきました。続けていきます。','三つ目の答え']),r:R({'💖':5,'👍':12},'💖')});
D.push({id:'me|1',k:'me',name:'見本 じぶん',kei:'HERO',d:1,at:'2027/01/01 11:00',only:false,mine:true,text:fb(['今日から、朝にやることを3つだけ書き出してみます。']),r:R({'🙌':2})});
D.push({id:'r1',n:'r1',name:'見本 はなこ',kei:'ルミナス',d:0,at:'2027/01/01 11:20',only:false,mine:false,text:'この考え方、すごくいいですね！私もそうだと思います。\\\\n\\\\n明日も楽しんでいきましょう✨',to:{id:'me|1',name:'見本 じぶん',kei:'HERO',text:'今日から、朝にやることを3つだけ書き出してみます。'},r:R({'💖':1})});
D.push({id:'r2',n:'r2',name:'見本 じぶん',kei:'HERO',d:0,at:'2027/01/01 11:25',only:false,mine:true,text:'うれしいです！ありがとうございます😊',to:{id:'r1',name:'見本 はなこ',kei:'ルミナス',text:'この考え方、すごくいいですね！私もそうだと思います。 明日も楽しんでいきましょう✨'},r:R({'👏':1})});
D.push({id:'r3',n:'r3',name:'見本 その7',kei:'HERO',d:0,at:'2027/01/01 11:30',only:false,mine:false,text:'ずっと前の感想への返事の見本です。',to:{id:'old2|1',name:'見本 その2',kei:'HERO',text:'見本の答え 2'},r:R()});
D.push({id:'r4',n:'r4',name:'見本 その8',kei:'HERO',d:0,at:'2027/01/01 11:31',only:false,mine:false,text:'消された返事への返事の見本です。',to:{gone:true},r:R()});
function cp(x){return JSON.parse(JSON.stringify(x))}
BAMX.me=function(){return{id:'0',pin:'0',name:'見本 じぶん',keiretsu:'HERO'}};BAMX.admin=function(){return false};BAMX.boot=function(m,f){f()};
BAMX.call=function(q){L.push(q);return new Promise(function(ok,ng){setTimeout(function(){
 if(FAIL==='net')return ng(new Error('x'));
 if(q.action==='bamWall'){if(q.who!==undefined)return ok({ok:true,who:D.filter(function(x){return (x.d===1||x.w)&&x.name.indexOf(q.who)>=0&&x.id.indexOf('old')}).map(function(x){return{k:x.k,name:x.name,kei:x.kei,mine:x.mine,from:x.at,last:x.l||1}})});var p=D.filter(function(x){return(!q.kei||x.kei===q.kei)&&(!q.w||(x.text||'').indexOf(q.w)>=0)&&(!q.k||(x.k===q.k)||(x.n&&q.k==='h'&&x.name==='見本 はなこ'))});var T=p.length,o=+q.off||0,old=true,f=old?Math.max(0,T-o-20):o,t=old?Math.max(0,T-o):o+20;if(q.till){var i=p.findIndex(function(x){return x.id===q.till});if(i>=0){if(old)f=Math.min(f,Math.max(0,i-2));else t=Math.max(t,i+3)}}return ok(cp({ok:true,keis:['HERO','ルミナス'],posts:p.slice(f,t),total:T,off:o,can:true}))}
 if(FAIL==='ng')return ok({ok:false,error:'nopost'});
 if(q.action==='bamCheer'){var x=D.filter(function(x){return q.n?x.n===q.n:x.id===q.k+'|'+q.day})[0];x.r.forEach(function(c){if(c.me){c.me=false;c.n--}});if(q.on)x.r.forEach(function(c){if(c.e===q.e){c.me=true;c.n++}});return ok(cp({ok:true,r:x.r}))}
 if(q.del){DATA=D=D.filter(function(x){return x.n!==q.del});return ok({ok:true})}
 var x=D.filter(function(x){return q.n?x.n===q.n:x.id===q.k+'|'+q.day})[0],y={id:q.no,n:q.no,name:'見本 じぶん',kei:'HERO',d:0,at:'2027/01/01 15:10',only:false,mine:true,text:q.text,to:{id:x.id,name:x.name,kei:x.kei,text:x.d?'毎日1つ、だれかのよい所を見つけて伝えます。 はじめは緊張しましたが、書いてみると…':x.text},r:R()};D.push(y);ok(cp({ok:true,post:y}))
},q.action==='bamWall'?400:DELAY)})};})();<\/script>`.replace(/\\\\/g,'\\');
const html=raw.replace(/(<script src="bam-core[^>]*><\/script>)/,(m)=>m+mock).replace('<head>','<head><base href="https://support-sjm.github.io/link-support/BAM/lecture/">');
window.__mk=(w,h)=>{document.querySelectorAll('iframe.zz').forEach(x=>x.remove());const f=document.createElement('iframe');f.className='zz';f.style.cssText='position:fixed;left:0;top:0;z-index:99999;border:0;background:#fff;width:'+w+'px;height:'+h+'px';document.body.appendChild(f);const d=f.contentDocument;d.open();d.write(html);d.close();window.F=f.contentWindow;return new Promise(r=>setTimeout(r,2600))};
await __mk(393,740);
return [raw.length,F.document.querySelectorAll('.post').length,Object.keys(JSON.parse(localStorage.getItem('skyarc_member')||'{}')).join()].join(' / ');
})()
