/* Digital with David K: one dark pop-up checkout for every product (Stripe custom checkout).
   Any link to a known Stripe payment link opens this pop-up instead of leaving the site.
   Server: dk-pay worker, POST /buy {product}. Add a product: add it to P and to buyCheckout in the worker. */
(function(){
if(window.DKCheckout)return;
var API='https://dk-pay.digitalwithdavidk.workers.dev';
var P={
 photo:{name:'The Aesthetic Blueprint',line:'15-page photo guide · instant download',price:'US$30',sub:'one-time',btn:'Complete my order',small:'US$30 · SECURE PAYMENT · STRIPE',mail:'Email for your download link'},
 desto:{name:'Digital Desto',line:'9 country guides · cancel anytime',price:'US$0',sub:'today',btn:'Start my free week',small:'7 DAYS FREE · THEN US$5/MO',mail:'Email for your guides',note:'Free for 7 days, then US$5/mo. Cancel anytime before your trial ends and you pay nothing.'},
 vault:{name:'The Vault',line:'All 14 guides · sent to your email',price:'US$149',sub:'one-time',btn:'Unlock the Vault',small:'US$149 · SECURE PAYMENT · STRIPE',mail:'Email for your guides'}
};
var LINK={'bJe3cvcoL5kv6k84KY0480b':'photo','6oU7sL4Wj28jaAocdq0480a':'desto','14A7sL88veV5eQE3GU0480l':'vault'};
var css='.dkc{position:fixed;inset:0;z-index:2147483000;background:rgba(3,5,4,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:18px;font-family:Montserrat,Helvetica,Arial,sans-serif;color:#E8DFD0;text-align:left}'+
'.dkc.on{display:flex}.dkc *{box-sizing:border-box}'+
'.dkc-box{position:relative;width:100%;max-width:460px;max-height:calc(100vh - 36px);overflow:auto;background:radial-gradient(120% 60% at 50% 0%,#123a2d 0%,#0b1411 45%,#0A0C0B 100%);border:1px solid rgba(226,201,143,.22);border-radius:22px;padding:26px 22px 20px;box-shadow:0 30px 80px rgba(0,0,0,.6)}'+
'.dkc-x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:1px solid rgba(226,201,143,.3);background:transparent;color:#E8DFD0;font-size:18px;line-height:1;cursor:pointer}'+
'.dkc-k{text-align:center;font-size:10px;letter-spacing:3px;color:#E2C98F;font-weight:600}'+
'.dkc-h{text-align:center;font-family:"Playfair Display",Georgia,serif;font-size:24px;font-weight:500;color:#fff;margin:10px 0 18px;line-height:1.2}.dkc-h i{display:block;color:#E2C98F}'+
'.dkc-item{display:flex;justify-content:space-between;align-items:center;gap:12px;background:rgba(21,28,25,.9);border:1px solid rgba(226,201,143,.16);border-radius:16px;padding:14px 16px}'+
'.dkc-item b{display:block;font-family:"Playfair Display",Georgia,serif;font-weight:500;font-size:16px;color:#fff}.dkc-item span{font-size:11.5px;color:rgba(232,223,208,.65)}'+
'.dkc-p{text-align:right;white-space:nowrap}.dkc-p b{font-family:Montserrat,sans-serif;font-weight:800;color:#E2C98F;font-size:18px}.dkc-p span{display:block;font-size:10px;letter-spacing:1px}'+
'.dkc-note{font-size:12px;line-height:1.5;color:rgba(232,223,208,.7);margin:10px 2px 0;text-align:center}'+
'.dkc-lbl{font-size:10px;letter-spacing:2.4px;color:rgba(232,223,208,.55);font-weight:700;margin:20px 0 8px}'+
'.dkc-in{display:block;width:100%;margin-top:10px;background:#101513;border:1px solid rgba(226,201,143,.18);border-radius:12px;padding:13px 14px;font:15px Montserrat,sans-serif;color:#E8DFD0;outline:none}.dkc-in:focus{border-color:#E2C98F}.dkc-in::placeholder{color:rgba(232,223,208,.42)}'+
'.dkc-pm{margin-top:12px;min-height:120px}.dkc-xm{margin-top:12px}.dkc-xm:empty{display:none}'+
'.dkc-ld{padding:40px 10px;text-align:center;font-size:11px;letter-spacing:1.6px;color:rgba(232,223,208,.55);text-transform:uppercase}'+
'.dkc-err{margin-top:8px;font-size:13px;color:#f0a8a0}'+
'.dkc-btn{display:block;width:100%;margin-top:16px;border:0;cursor:pointer;background:linear-gradient(135deg,#E2C98F,#C9A96A);color:#08201A;border-radius:16px;padding:16px;text-align:center;font:800 17px Montserrat,sans-serif;box-shadow:0 12px 28px rgba(0,0,0,.45)}.dkc-btn small{display:block;font-size:10px;letter-spacing:1.8px;font-weight:700;opacity:.7;margin-top:4px}.dkc-btn.busy{opacity:.6;pointer-events:none}'+
'.dkc-sec{text-align:center;font-size:11px;color:rgba(232,223,208,.5);margin-top:12px}';
var look={theme:'night',variables:{colorPrimary:'#E2C98F',colorBackground:'#101513',colorText:'#E8DFD0',colorTextSecondary:'rgba(232,223,208,.7)',colorDanger:'#f0a8a0',fontFamily:'Montserrat, Helvetica, Arial, sans-serif',borderRadius:'12px',spacingUnit:'4px'},rules:{'.Input':{border:'1px solid rgba(226,201,143,.18)',boxShadow:'none'},'.Input:focus':{border:'1px solid #E2C98F',boxShadow:'none'},'.Tab':{border:'1px solid rgba(226,201,143,.18)',backgroundColor:'#101513'},'.Tab--selected':{borderColor:'#E2C98F'},'.Label':{color:'rgba(232,223,208,.7)'}}};
var root,box,sP=null,actions=null,csId='',gen=0,pe=null,xe=null,cur=null;
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
function build(){
 if(root)return;
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 if(!document.querySelector('link[href*="Playfair+Display"]')){var f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;800&family=Playfair+Display:ital,wght@0,500;1,500&display=swap';document.head.appendChild(f)}
 root=el('<div class="dkc" role="dialog" aria-modal="true" aria-label="Secure checkout"><div class="dkc-box"><button class="dkc-x" type="button" aria-label="Close">&times;</button><div class="dkc-k">— SECURE CHECKOUT —</div><div class="dkc-h" id="dkcH"></div><div class="dkc-item"><div><b id="dkcN"></b><span id="dkcL"></span></div><div class="dkc-p"><b id="dkcP"></b><span id="dkcS"></span></div></div><div class="dkc-note" id="dkcNote"></div><div class="dkc-lbl">PAYMENT</div><input class="dkc-in" id="dkcName" type="text" autocomplete="name" placeholder="Full name"><input class="dkc-in" id="dkcEmail" type="email" autocomplete="email"><div class="dkc-xm" id="dkcX"></div><div class="dkc-pm" id="dkcPay"></div><div class="dkc-err" id="dkcErr" role="alert"></div><button class="dkc-btn" type="button" id="dkcBtn"><span id="dkcB"></span><small id="dkcSm"></small></button><div class="dkc-sec">Secure payment by Stripe. Card details never touch our site.</div></div></div>');
 document.body.appendChild(root);
 root.querySelector('.dkc-x').onclick=close;root.onclick=function(e){if(e.target===root)close()};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('on'))close()});
 document.getElementById('dkcBtn').onclick=pay;
}
function $(i){return document.getElementById(i)}
function stripeJs(){return sP||(sP=Promise.all([fetch(API+'/pk').then(function(r){return r.json()}),new Promise(function(ok,no){if(window.Stripe)return ok();var s=document.createElement('script');s.src='https://js.stripe.com/clover/stripe.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})]).then(function(a){return Stripe(a[0].pk)}))}
function start(){
 var my=++gen;actions=null;$('dkcErr').textContent='';$('dkcBtn').classList.add('busy');
 if(pe){try{pe.destroy()}catch(_){}pe=null}if(xe){try{xe.destroy()}catch(_){}xe=null}
 $('dkcPay').innerHTML='<div class="dkc-ld">Loading secure checkout…</div>';$('dkcX').innerHTML='';
 stripeJs().then(function(stripe){
  return fetch(API+'/buy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({product:cur})}).then(function(r){return r.json()}).then(function(j){
   if(!j.client_secret)throw Error('checkout');if(my!==gen)return;csId=j.client_secret.split('_secret_')[0];
   var co=stripe.initCheckout({clientSecret:j.client_secret,elementsOptions:{appearance:look,fonts:[{cssSrc:'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap'}]}});
   $('dkcPay').innerHTML='';pe=co.createPaymentElement({layout:'tabs',wallets:{link:'never',applePay:'never',googlePay:'never'}});pe.mount('#dkcPay');
   try{xe=co.createExpressCheckoutElement({buttonTheme:{applePay:'white-outline',googlePay:'white'},buttonHeight:48});xe.mount('#dkcX')}catch(_){}
   return co.loadActions().then(function(la){if(my!==gen)return;if(la.type!=='success')throw Error('load');actions=la.actions});
  });
 }).catch(function(){if(my===gen)$('dkcPay').innerHTML='<div class="dkc-ld">Checkout could not load. Please refresh and try again.</div>'})
 .then(function(){if(my===gen)$('dkcBtn').classList.remove('busy')});
}
function pay(){
 if(!actions)return;var err=$('dkcErr');err.textContent='';
 var who=$('dkcName').value.trim();if(who.length<2){err.textContent='Enter your name.';$('dkcName').focus();return}
 var mail=$('dkcEmail').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)){err.textContent='Enter your email so we can send it to you.';$('dkcEmail').focus();return}
 var b=$('dkcBtn');b.classList.add('busy');
 fetch(API+'/popup-name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:csId,name:who})}).catch(function(){})
 .then(function(){return actions.updateEmail(mail)}).then(function(u){if(u&&u.type==='error'){err.textContent=u.error.message;return}
  return actions.confirm().then(function(r){if(r&&r.type==='error')err.textContent=r.error.message})})
 .catch(function(){err.textContent='Payment could not be completed. Please try again.'}).then(function(){b.classList.remove('busy')});
}
function open(product){
 var p=P[product];if(!p)return false;build();
 $('dkcH').innerHTML=product==='desto'?'Start your free week of<i>Digital Desto</i>':'Get instant access to<i>'+p.name+'</i>';
 $('dkcN').textContent=p.name;$('dkcL').textContent=p.line;$('dkcP').textContent=p.price;$('dkcS').textContent=p.sub;
 $('dkcNote').textContent=p.note||'';$('dkcNote').style.display=p.note?'':'none';
 $('dkcEmail').placeholder=p.mail;$('dkcB').textContent=p.btn;$('dkcSm').textContent=p.small;
 root.classList.add('on');document.documentElement.style.overflow='hidden';
 if(cur!==product||!actions){cur=product;start()}
 return true;
}
function close(){root.classList.remove('on');document.documentElement.style.overflow=''}
window.DKCheckout={open:open,close:close};
document.addEventListener('click',function(e){
 var a=e.target.closest&&e.target.closest('a[href*="buy.stripe.com/"]');if(!a||a.hasAttribute('data-stripe-page'))return;
 var id=a.getAttribute('href').split('buy.stripe.com/')[1].split(/[?#]/)[0],what=LINK[id];
 if(what){e.preventDefault();e.stopPropagation();open(what)}
 else if(id==='eVqbJ14WjaEPgYM0uI0480h'&&a.id!=='palt'&&!a.classList.contains('open-sheet')){var sh=document.querySelector('.open-sheet');if(sh){e.preventDefault();e.stopPropagation();sh.click()}}
},true);
})();
