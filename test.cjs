const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
const storage = new Map();
function boot(){
  let nodes = new Map(), blobs=[];
  class Node {
    constructor(){this.textContent='';this.children=[];this.value='';this.attrs={}}
    append(...children){this.children.push(...children)}
    replaceChildren(...children){this.children=children}
    reset(){}
    setAttribute(k,v){this.attrs[k]=v}
    click(){this.onclick?.()}
    remove(){}
  }
  const $ = id => { if (!nodes.has(id)) nodes.set(id,new Node());return nodes.get(id) };
  vm.runInNewContext(source,{document:{getElementById:$,createElement:()=>new Node(),body:new Node()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},Blob,URL:{createObjectURL:blob=>{blobs.push(blob);return 'blob:test'},revokeObjectURL:()=>{}},setTimeout:()=>{}});
  return {$,blobs};
}
(async()=>{
  let {$,blobs}=boot();
  const states=[];
  const snap=(title,caption)=>states.push({title,caption,now:$('clock').textContent,total:$('total').textContent,waiting:$('waiting').textContent,overdue:$('overdue').textContent,feedback:$('feedback').textContent,records:$('rows').children.map(tr=>tr.children.slice(0,4).map(td=>td.textContent)),alerts:$('alerts').children.map(a=>a.children[0]?.textContent??a.textContent)});
  assert.equal($('total').textContent,3);
  assert.equal($('clock').textContent,'09:40');
  snap('One place to see what’s due','Every delivery has a reference, an ETA and an actual arrival time.');
  $('advance').click();
  assert.equal($('overdue').textContent,1);
  assert.equal($('alerts').children.length,1);
  snap('A missed ETA creates one alert','Advance the demo clock. DL-101 becomes overdue and dispatch is notified in the local inbox.');
  $('duplicate').click();
  assert.match($('feedback').textContent,/Duplicate blocked: DL-101/);
  assert.equal($('total').textContent,3);
  snap('Duplicates don’t create extra work','Submit the same reference again. The register keeps only one delivery.');
  $('rows').children[0].children[4].children[0].click();
  assert.equal($('overdue').textContent,0);
  assert.equal($('rows').children[0].children[2].textContent,'Arrived late');
  assert.equal($('rows').children[0].children[3].textContent,'10:10');
  $('export').click();
  assert.match(await blobs[0].text(),/"Arrived late","10:10"/);
  snap('Record the arrival and keep the trail','The actual time is saved. The alert stays in the inbox and the register can be exported to CSV.');
  ({$,blobs}=boot());
  assert.equal($('alerts').children.length,1);
  assert.equal($('rows').children[0].children[2].textContent,'Arrived late');
  $('advance').click();
  assert.equal($('clock').textContent,'10:40');
  assert.equal($('overdue').textContent,0);
  $('advance').click();
  assert.equal($('alerts').children.length,2);
  $('advance').click();
  assert.equal($('alerts').children.length,2);
  $('ref').value='  TEST-9 '; $('cargo').value='=8+1'; $('eta').value='13:00';
  $('form').onsubmit({preventDefault(){}});
  assert.equal($('feedback').textContent,'Registered TEST-9.');
  $('export').click();
  assert.match(await blobs[0].text(),/"'=8\+1"/);
  $('reset').click();
  assert.equal($('total').textContent,3);
  assert.equal($('clock').textContent,'09:40');
  assert.equal($('overdue').textContent,0);
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(states));
  console.log('PASS: register, missed ETA, ETA boundary, duplicate reference, actual arrival, one alert per reference, storage replay, CSV and reset.');
})().catch(err=>{console.error(err);process.exit(1)})
