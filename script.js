const input=document.getElementById('text_to_summarize');
const button=document.getElementById('submit-button');
const summary=document.getElementById('summary');
const status=document.getElementById('status');
let busy=false;
const refresh=()=>button.disabled=busy||input.value.trim().length<200||input.value.length>100000;
input.addEventListener('input',refresh);
button.addEventListener('click',async()=>{
  busy=true; refresh(); status.textContent='Summarizing…'; summary.value='';
  try {
    const response=await fetch('/summarize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text_to_summarize:input.value})});
    const data=await response.json();
    if(!response.ok)throw Error(data.error);
    summary.value=data.summary;status.textContent='Done • '+data.mode;
  } catch(error){status.textContent=error.message;} finally{busy=false;refresh();}
});
