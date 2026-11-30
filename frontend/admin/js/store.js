/* OrderFlow API data adapter. All authenticated workspaces share server state. */
(function(){
 const listeners=new Set();let cache=[];let refreshTimer=null;const min=60000;
 const parseDate=x=>x?new Date(x).getTime():null;
 function norm(o){const raw=String(o.status||'').toLowerCase();let status=raw==='new'?'new':raw==='ready'?'ready':raw==='collected'?'collected':'preparing';return{id:String(o.orderNumber),uuid:o.id,items:(o.items||[]).map(i=>({q:i.quantity,n:i.name,instructions:i.instructions||''})),status,t:{placed:parseDate(o.createdAtUtc),accepted:parseDate(o.acceptedAtUtc),preparing:parseDate(o.preparingAtUtc),ready:parseDate(o.readyAtUtc),collected:parseDate(o.collectedAtUtc)},history:o.history||[]};}
 async function pull(){try{cache=(await OrderFlowAPI.request('/orders?activeOnly=false')).map(norm);listeners.forEach(f=>f(cache));}catch(e){console.warn('OrderFlow sync:',e.message);}}
 function all(){return cache.slice();}function byStatus(s){return cache.filter(o=>o.status===s);}function find(id){return cache.find(o=>String(o.id)===String(id))||null;}
 async function receive(order){const num=order.id||String(Date.now()).slice(-6);const payload={orderNumber:String(num),items:order.items.map(i=>({name:i.n||i.name,quantity:i.q||i.quantity,instructions:i.instructions||null}))};const created=await OrderFlowAPI.request('/orders',{method:'POST',body:JSON.stringify(payload)});await pull();return norm(created);}
 async function advance(id,to){const o=find(id);if(!o)throw Error('Order not found');let path;if(to==='preparing'&&o.status==='new')path='accept';else if(to==='ready'&&o.status==='preparing'){await OrderFlowAPI.request(`/orders/${o.uuid}/prepare`,{method:'PATCH'});path='ready';}else if(to==='collected'&&o.status==='ready')path='collect';else return null;if(path)await OrderFlowAPI.request(`/orders/${o.uuid}/${path}`,{method:'PATCH'});await pull();return find(id);}
 async function reset(){throw Error('Resetting live orders is disabled.');}
 function subscribe(fn){listeners.add(fn);if(!refreshTimer){pull();refreshTimer=setInterval(pull,4000);}return()=>listeners.delete(fn);}
 window.OrderStore={all,byStatus,find,receive,advance,reset,subscribe,addDemo(){throw Error('Demo orders are disabled in live mode.');}};
 window.OF={clock(ts){return ts?new Date(ts).toLocaleTimeString('en-ZA',{hour:'2-digit',minute:'2-digit',hour12:false}):'—';},ago(ts){if(!ts)return'—';const m=Math.floor((Date.now()-ts)/min);return m<1?'Just now':m+' min ago';},mins(ts){return ts?Math.max(0,Math.floor((Date.now()-ts)/min)):0;},esc:OrderFlowAPI.esc};
})();
