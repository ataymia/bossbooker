document.documentElement.classList.add('js');
const theme=document.querySelector('#theme');
if(theme){theme.value=document.documentElement.dataset.theme||'system';theme.addEventListener('change',()=>{if(theme.value==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=theme.value;try{localStorage.setItem('b4-theme',theme.value)}catch(e){}})}
const menu=document.querySelector('.menu'),nav=document.querySelector('#navlinks');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}})}
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
const REVIEW_ENDPOINT='https://us-west2-bossbookerportal.cloudfunctions.net/b4PublicReviews';
const list=document.querySelector('#review-list'),statusEl=document.querySelector('#review-status'),form=document.querySelector('#review-form');
function node(tag,text,cls){const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el}
function reviewMeta(review){const meta=node('p','');if(review.business)meta.append(document.createTextNode(review.business+(review.service?' · ':'')));if(review.service){const colors={BOOK:'p0',BUILD:'p2',BRAND:'p1',BETTER:'p3'};meta.append(node('span',review.service,colors[review.service]?'inline-pillar '+colors[review.service]:''))}return meta}
async function loadReviews(){if(!list)return;try{const response=await fetch(REVIEW_ENDPOINT,{headers:{Accept:'application/json'}});if(!response.ok)throw Error();const data=await response.json();if(!Array.isArray(data.reviews))throw Error();list.replaceChildren();statusEl.textContent=data.reviews.length?'':'No client reviews have been published yet.';for(const review of data.reviews){const item=node('article','','review-card');item.append(node('p',review.rating+' / 5','rating'),node('h3',review.name),reviewMeta(review),node('p',review.review,'review-body'));list.append(item)}}catch(e){statusEl.textContent='Published reviews are unavailable right now.'}}
if(form)loadReviews();
const inquiry=document.querySelector('#inquiry-form');
const BASE='https://us-west2-bossbookerportal.cloudfunctions.net/';
let verification;
async function appCheck(){
 if(!verification)verification=(async()=>{
 const response=await fetch(BASE+'b4PublicWebsiteConfig',{cache:'no-store'});if(!response.ok)throw Error('Verification unavailable');
 const cfg=await response.json();if(cfg.firebase?.projectId!=='bossbookerportal'||!cfg.firebase.appId||!cfg.firebase.apiKey||!cfg.siteKey)throw Error('Invalid configuration');
 const [{initializeApp},{initializeAppCheck,ReCaptchaEnterpriseProvider,getToken}]=await Promise.all([import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-check.js')]);
 const app=initializeApp(cfg.firebase,'b4-public-website'),check=initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(cfg.siteKey),isTokenAutoRefreshEnabled:false});return ()=>getToken(check,false);
 })();
 try{return await verification;}catch(e){verification=undefined;throw e;}
}
function wire(form,status,endpoint,expected){
 if(!form)return;let lastPayload='',requestId,busy=false;
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!form.reportValidity())return;const button=form.querySelector('button[type=submit]'),fields=Object.fromEntries(new FormData(form));fields.consent=fields.consent==='on';const payload=JSON.stringify(fields);if(payload!==lastPayload){requestId=crypto.randomUUID();lastPayload=payload;}fields.requestId=requestId;
 busy=true;button.disabled=true;status.textContent='Sending…';
 try{const token=await (await appCheck())();const response=await fetch(BASE+endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json','X-Firebase-AppCheck':token.token},body:JSON.stringify(fields)});const data=await response.json();if(response.status!==201||data.status!==expected||data.id!=='web_'+requestId)throw Error(response.status===429?'Please wait before submitting again.':'Submission not confirmed');status.textContent=(expected==='pending'?'Review received. It is awaiting verification.':'Inquiry received. Our team can now review your message.')+' Reference: '+data.id;form.reset();lastPayload='';requestId=undefined;}
 catch(e){status.textContent='Your submission was not confirmed. Your information has been kept in the form. '+(e.message==='Please wait before submitting again.'?e.message:'Please try again or use our email address.');}
 finally{busy=false;button.disabled=false;}
 });
}
wire(form,document.querySelector('#submit-status'),'b4PublicReviews','pending');
wire(inquiry,document.querySelector('#inquiry-status'),'b4PublicInquiry','received');
