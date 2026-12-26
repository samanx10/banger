const { chromium }=require('playwright')
const {readFileSync}=require('node:fs')
const tasks=JSON.parse(process.argv[2]||'[]')
const width=Number(process.argv[3]||375)
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
try{
for (const label of ['A','B']){
 const page=await browser.newPage({viewport:{width,height:812},locale:'en-US',timezoneId:'UTC',reducedMotion:'reduce'})
 page.on('pageerror',err=>console.log('ERROR',err.message))
 page.on('dialog',dialog=>dialog.dismiss())
 page.setDefaultTimeout(1200)
 const arm=JSON.parse(readFileSync('mapping.json','utf8')).order[label==='A'?0:1]
 const html=readFileSync(arm+'/outputs/index.html','utf8')
 await page.route('**/*',route=>route.request().url()==='http://localhost/'?route.fulfill({status:200,contentType:'text/html',body:html,headers:{'content-security-policy':"default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;font-src data:;connect-src 'none';form-action 'none'"}}):route.abort())
 await page.goto('http://localhost/')
 console.log(label)
 const print=async()=>console.log((await page.locator('body').innerText()).slice(0,1200), (await page.locator('button,input,textarea,select,a,[role=button]').evaluateAll(els=>els.filter(x=>x.getBoundingClientRect().width).slice(0,24).map(x=>[x.tagName,x.innerText||x.placeholder||x.getAttribute('aria-label')||x.value]))))
 await print()
 for(const [action,selector,value] of Array.isArray(tasks)?tasks:tasks[label]||[]){
 try{
 const item=page.locator(selector).first()
 if(action==='click')await item.click()
 else if(action==='upload')await item.setInputFiles('sample.pdf')
 else if(action==='fill')await item.fill(value)
 else if(action==='select')await item.selectOption(value)
 else if(action==='key')await page.keyboard.press(selector)
 else if(action==='wait')await page.waitForTimeout(Math.min(3000,Number(selector)))
 else if(action==='screen')await page.screenshot({path:label+'-replay.png'})
 else if(action==='print')await print()
 else throw Error('Unknown action')
 }catch(e){console.log(action,selector,e.message.slice(0,150));break}
 }
 if(tasks.length||tasks[label])await print()
 await page.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
