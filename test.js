const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('./index');
const {extractive,summarizeText}=require('./summarize');
test('local result uses original sentences',()=>{
  assert.equal(extractive('Cats sleep often. Cats nap in warm places. Rain falls.',1),'Cats nap in warm places.');
});
test('server serves UI, validates, summarizes and handles provider errors',async()=>{
  const server=createServer(async text=>{if(text.startsWith('FAIL')) throw Error('offline');return summarizeText(text,{token:''});});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try {
    const url='http://127.0.0.1:'+server.address().port;
    assert.equal((await fetch(url)).status,200);
    const post=text=>fetch(url+'/summarize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text_to_summarize:text})});
    assert.equal((await post('short')).status,400);
    const result=await post('A sentence about cats and birds. '.repeat(10));
    assert.equal(result.status,200);assert.equal((await result.json()).mode,'local-extractive');
    assert.equal((await post('FAIL '.repeat(100))).status,502);
  } finally{await new Promise(r=>server.close(r));}
});
