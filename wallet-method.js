/* HYPER TOPUP - طريقة "الدفع بالرصيد" لأي صفحة: <script src="wallet-method.js" data-game="اسم اللعبة"></script> */
(()=>{
const game=document.currentScript.dataset.game;
const API='https://script.google.com/macros/s/AKfycbz6-muHZxcCTw5BYZXIQEu-4zNUnRU3YdLpS0D3CqanZyfG-7XWKT3NF9zSe7lZyG2u2w/exec';
const $=id=>document.getElementById(id);
const last=[...document.querySelectorAll('#orderModal .pay')].pop(), go=document.querySelector('#orderModal .go');
const v2=!!$('goBtn'), pkg=$('pkName')||$('selName');
if(!last||!go)return;
const label=go.textContent;
const box=document.createElement('div');
box.className=v2?'pay paid':'pay';
box.setAttribute('role','button');
box.innerHTML='<img class="pl" src="images/image_da681481.jpg" alt="" onerror="this.style.display=\'none\'"><span class="pn"><span>الدفع بالرصيد</span></span><b id="wmBal" style="margin-right:auto">...</b>';
box.onclick=()=>{document.querySelectorAll('#orderModal .pay').forEach(x=>x.classList.remove('selected'));box.classList.add('selected');if(typeof payMethod!=='undefined')payMethod='Wallet';paint()};
const note=document.createElement('div');note.style.cssText='font-size:12px;margin:0 4px 10px';
last.after(box,note);
let userIn=$('playerIdInput')||$('playerId');
if(!userIn){ // تطبيقات من غير Player ID: نطلب اليوزر مع الدفع بالرصيد بس
  userIn=document.createElement('input');userIn.type='text';userIn.placeholder='يوزر حسابك في '+game;userIn.style.display='none';
  note.after(userIn);
}
const extra=!($('playerIdInput')||$('playerId'));
const free=()=>!!document.querySelector('#orderModal .sheet.free'); // الهدايا المجانية زي ما هي
let balance=null;
const amount=()=>Number($('total').textContent.replace(/[^\d.]/g,''))||0;
function paint(){
  if(free())return;
  const on=box.classList.contains('selected');
  go.textContent=on?'ادفع بالرصيد':label;
  if(extra)userIn.style.display=on?'block':'none';
  const short=balance===null?0:amount()-balance;
  note.textContent=on&&short>0.001?'رصيدك لا يكفي، ينقصك '+short.toFixed(2)+' جنيه':'';
  note.style.color='#ef4444';
}
document.querySelectorAll('#orderModal .pay').forEach(p=>p.addEventListener('click',paint));
new MutationObserver(paint).observe($('total'),{childList:true,characterData:true,subtree:true});
document.addEventListener('click',e=>{
  if(!go.contains(e.target)||!box.classList.contains('selected')||free())return;
  e.preventDefault();e.stopPropagation();
  const id=userIn.value.trim();
  if(id.length<(extra?2:5)){alert(extra?'اكتب يوزر حسابك أولاً':'اكتب Player ID صحيح أولاً');userIn.focus();return}
  if(balance!==null&&amount()>balance+0.001){paint();return}
  const res=$('resultText'),box2=$('playerResultBox');
  location.href='wallet-pay.html?'+new URLSearchParams({game,package:pkg.textContent.trim(),amount:amount(),id,
    pname:box2&&box2.style.display!=='none'&&res.style.color==='rgb(46, 204, 113)'?res.textContent:'',
    order:'#HYP'+Date.now().toString().slice(-8),coupon:(typeof state!=='undefined'?state.coupon:appliedCoupon)||'',
    back:location.pathname.split('/').pop(),idlabel:extra?'يوزر الحساب':'Player ID'});
},true);
(async()=>{
  const v='https://www.gstatic.com/firebasejs/10.8.0/';
  try{
    const [A,F]=await Promise.all([import(v+'firebase-app.js'),import(v+'firebase-auth.js')]);
    const app=A.getApps().length?A.getApp():A.initializeApp({apiKey:'AIzaSyAQnlfsncuDN2iK3VV_rEQvg4GIisWr7oc',authDomain:'hyper-topup-59844.firebaseapp.com',projectId:'hyper-topup-59844',appId:'1:683467344388:web:5b32652c913051d4790351'});
    F.onAuthStateChanged(F.getAuth(app),async u=>{
      balance=null;
      if(!u){$('wmBal').textContent='سجّل الدخول';return paint()}
      try{
        const r=await (await fetch(API,{method:'POST',body:JSON.stringify({action:'me',token:await u.getIdToken()})})).json();
        if(!r.ok||r.data.balance===undefined)throw 0;
        balance=Number(r.data.balance);$('wmBal').textContent=balance.toFixed(2)+' جنيه';
      }catch(e){$('wmBal').textContent='غير متاح'}
      paint();
    });
  }catch(e){$('wmBal').textContent='غير متاح'}
})();
})();
