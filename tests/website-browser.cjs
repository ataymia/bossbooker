'use strict';
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg'};
async function main(){
 const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;const file=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch();
 try{for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:900}}),errors=[],submissions=[];let fail=true;page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:r.request().url().endsWith('firebase-app.js')?'export const initializeApp=()=>({});':'export const initializeAppCheck=()=>({}); export class ReCaptchaEnterpriseProvider{}; export const getToken=async()=>({token:"fixture-token"});'}));
 await page.route('https://us-west2-bossbookerportal.cloudfunctions.net/**',async r=>{const req=r.request(),name=req.url().split('/').pop(),headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,x-firebase-appcheck,accept','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});const send=(status,data)=>r.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(data)});
 if(name==='b4PublicWebsiteConfig')return send(200,{firebase:{projectId:'bossbookerportal',appId:'fixture',apiKey:'fixture'},siteKey:'fixture'});
 if(req.method()==='GET'&&name==='b4PublicReviews')return send(200,{reviews:[{name:'Published fixture',business:'Example',service:'BOOK',rating:4,review:'Approved public feedback.'}]});
 if(req.method()==='POST'){const data=req.postDataJSON();a.equal(req.headers()['x-firebase-appcheck'],'fixture-token');submissions.push({name,data});return fail?send(503,{error:'unavailable'}):send(201,{status:name==='b4PublicReviews'?'pending':'received',id:'web_'+data.requestId});}
 return send(404,{});
 });
 await page.goto(origin+'/contact.html');const form=page.locator('#inquiry-form');
 for(const [name,value] of Object.entries({name:'Example Client',email:'client@example.test',company:'Example Company',phone:'555-0100',subject:'Service question',message:'Please tell me about your services.'}))await form.locator('[name='+name+']').fill(value);
 await form.locator('[name=service]').selectOption('BUILD');await form.locator('[name=consent]').check();await form.getByRole('button',{name:/Send inquiry/}).click();await page.getByText('Your submission was not confirmed.',{exact:false}).waitFor();a.equal(await form.locator('[name=email]').inputValue(),'client@example.test');
 fail=false;await form.getByRole('button',{name:/Send inquiry/}).click();await page.getByText('Inquiry received.',{exact:false}).waitFor();a.equal(submissions[0].data.requestId,submissions[1].data.requestId);a.equal(await form.locator('[name=email]').inputValue(),'');
 a.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
 await page.goto(origin+'/reviews.html');await page.getByText('Published fixture',{exact:true}).waitFor();const review=page.locator('#review-form');
 await review.locator('[name=name]').fill('Example Client');await review.locator('[name=email]').fill('client@example.test');await review.locator('[name=business]').fill('Example Company');await review.locator('[name=service]').selectOption('BOOK');await review.locator('[name=rating]').selectOption('1');await review.locator('[name=review]').fill('Actual feedback for this browser fixture.');await review.locator('[name=consent]').check();await review.getByRole('button',{name:/Submit review/}).click();await page.getByText('Review received.',{exact:false}).waitFor();a.equal(submissions.at(-1).data.rating,'1');a.equal(await page.getByText('Actual feedback for this browser fixture.',{exact:true}).count(),0);a.deepEqual(errors,[]);a.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);await page.close();console.log('Website fixtures passed at '+width+'px: inquiry failure/retry, stable submission reference, confirmed receipt, public review display and pending review submission.');
 }}finally{await browser.close();await new Promise(r=>server.close(r));}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
