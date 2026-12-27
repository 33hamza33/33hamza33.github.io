/* Registers cases. Each file in /cases calls FS.add(). */
window.FS={cases:[],add(build){
  let s=7+this.cases.length*13;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const c=build({int:(a,b)=>a+Math.floor(r()*(b-a+1)),pick:a=>a[Math.floor(r()*a.length)]});
  c.events.sort((a,b)=>a.t-b.t).forEach((e,i)=>e.n=i);this.cases.push(c);
}};
