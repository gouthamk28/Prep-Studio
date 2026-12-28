function studioStore(url,options={}){
 const key='prepStudio.v1.'+url.split('/').pop()
 const rows=JSON.parse(localStorage.getItem(key)||'[]')
 if(!options.body)return Response.json(rows)
 const row=JSON.parse(options.body)
 if(key.endsWith('progress')){
 row.done=Number(!!row.done)
 const index=rows.findIndex(x=>x.dayId===row.dayId&&x.taskId===row.taskId)
 if(index>=0)rows.splice(index,1)
 }
 row.id=Date.now()
 row.createdAt=new Date().toISOString()
 rows.unshift(row)
 localStorage.setItem(key,JSON.stringify(rows))
 return Response.json(row)
}
