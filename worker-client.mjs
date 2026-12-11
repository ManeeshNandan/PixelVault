let current=null;
export function busy(){return current!==null}
export function cancel(){if(current){const job=current;current=null;clearTimeout(job.timer);job.worker.terminate();job.reject(new DOMException('Operation cancelled','AbortError'))}}
export async function execute(op,args,progress){
 if(typeof Worker!=='function')return {fallback:true};
 if(current)throw Error('Another vault operation is running');
 return new Promise((resolve,reject)=>{
 let worker;try{worker=new Worker(new URL('./vault-worker.mjs',import.meta.url),{type:'module'})}catch{resolve({fallback:true});return}
 const job={worker,reject,timer:null};current=job;let started=false;
 const finish=(fn,value)=>{if(current!==job)return;current=null;clearTimeout(job.timer);worker.terminate();fn(value)};
 worker.onerror=()=>finish(started?reject:resolve,started?Error('Image worker failed; try smaller images'):{fallback:true});
 worker.onmessageerror=()=>finish(reject,Error('Worker message could not be read'));
 worker.onmessage=({data})=>{if(current!==job)return;if(data.type==='ready'){clearTimeout(job.timer);if(!data.supported&&op!=='zip'){finish(resolve,{fallback:true});return}started=true;try{worker.postMessage({op,args})}catch(e){finish(reject,e)}}else if(data.type==='progress')progress(data.message);else if(data.type==='result')finish(resolve,{result:data.result});else if(data.type==='error'){const e=Error(data.message);e.name=data.name;finish(reject,e)}};
 job.timer=setTimeout(()=>finish(resolve,{fallback:true}),5000);try{worker.postMessage({op:'probe'})}catch{finish(resolve,{fallback:true})}
 })
}
