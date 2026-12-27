const http = require('node:http');
const {readFile} = require('node:fs/promises');
const path = require('node:path');
const {summarizeText} = require('./summarize.js');
const files = new Map([['/', ['index.html','text/html']], ['/script.js',['script.js','text/javascript']], ['/stylesheet.css',['stylesheet.css','text/css']]]);
function createServer(summarizer=summarizeText) {
  return http.createServer(async (req,res) => {
    const json=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj));};
    const route=new URL(req.url,'http://localhost').pathname;
    if (req.method==='GET' && files.has(route)) {
      const [name,type]=files.get(route);
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff'});
      res.end(await readFile(path.join(__dirname,name))); return;
    }
    if (req.method!=='POST' || route!=='/summarize') return json(404,{error:'Not found'});
    try {
      let chunks=[], length=0;
      for await (const chunk of req) {
        length+=chunk.length;
        if(length>650000) {json(413,{error:'Request too large'});return;}
        chunks.push(chunk);
      }
      let body;
      try {body=JSON.parse(Buffer.concat(chunks).toString());} catch {return json(400,{error:'Invalid JSON'});}
      const input=body?.text_to_summarize;
      if(typeof input!=='string'|| input.trim().length<200 || input.length>100000) return json(400,{error:'Text must be 200–100,000 characters.'});
      try {json(200,await summarizer(input.trim()));}
      catch {json(502,{error:'Summarization service unavailable. Check server configuration and retry.'});}
    } catch {if(!res.headersSent)json(500,{error:'Request failed'});}
  });
}
if(require.main===module)createServer().listen(Number(process.env.PORT)||3000,'127.0.0.1',()=>console.log('Summarizer ready at http://127.0.0.1:'+ (process.env.PORT||3000)));
module.exports={createServer};
