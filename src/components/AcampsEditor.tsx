import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
type Adjust = { exposure:number; contrast:number; highlights:number; shadows:number; whites:number; blacks:number; saturation:number; warmth:number; tint:number; hue:number; vibrance:number; curve:number };
const neutral:Adjust={exposure:0,contrast:0,highlights:0,shadows:0,whites:0,blacks:0,saturation:0,warmth:0,tint:0,hue:0,vibrance:0,curve:0};
const controls:[keyof Adjust,string,number,number][]=[["exposure","Exposição",-100,100],["contrast","Contraste",-100,100],["highlights","Realces",-100,100],["shadows","Sombras",-100,100],["whites","Brancos",-100,100],["blacks","Pretos",-100,100],["curve","Curva S",-100,100],["saturation","Saturação",-100,100],["vibrance","Vibração",-100,100],["warmth","Temperatura",-100,100],["tint","Matiz",-100,100],["hue","Tonalidade",-180,180]];
const presets:Record<string,Partial<Adjust>>={"Original":{},"Luz natural":{exposure:10,highlights:-20,shadows:20,vibrance:12},"Acamps":{contrast:12,warmth:12,vibrance:22,highlights:-15,shadows:15,curve:10},"Adoração":{warmth:18,highlights:-35,shadows:22,saturation:-12},"Noturno":{exposure:12,shadows:35,highlights:-25,warmth:-8},"P&B":{saturation:-100,contrast:15,curve:15}};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
function processPixels(data:Uint8ClampedArray,a:Adjust,start=0,end=data.length){
 const exposure=Math.pow(2,a.exposure/50),contrast=Math.pow(2,a.contrast/100),angle=a.hue*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
 for(let i=start;i<end;i+=4){
  let r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
  const y=.2126*r+.7152*g+.0722*b;
  const lift=(a.shadows/100)*.45*(1-y)**2+(a.highlights/100)*.45*y*y+(a.blacks/100)*.25*(1-y)**4+(a.whites/100)*.25*y**4;
  const tone=(v:number)=>{v=(v*exposure-.5)*contrast+.5+lift;return v+a.curve/100*(v-.5)*4*v*(1-v)*.45;};
  r=clamp(tone(r)+a.warmth*.0015+a.tint*.0007);g=clamp(tone(g)-a.tint*.0013);b=clamp(tone(b)-a.warmth*.0015+a.tint*.0007);
  if(a.hue){const l=.299*r+.587*g+.114*b,u=b-l,v=r-l;const uu=u*co-v*si,vv=u*si+v*co;r=l+vv;b=l+uu;g=(l-.299*r-.114*b)/.587;}
  const gray=.2126*r+.7152*g+.0722*b, range=Math.max(r,g,b)-Math.min(r,g,b);
  const sat=Math.max(0,1+a.saturation/100+a.vibrance/100*(1-clamp(range))*(1+a.saturation/100));
  data[i]=clamp(gray+(r-gray)*sat)*255;data[i+1]=clamp(gray+(g-gray)*sat)*255;data[i+2]=clamp(gray+(b-gray)*sat)*255;
 }
}
async function decode(file:File){const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();return img;}finally{URL.revokeObjectURL(url);}}
function fit(img:HTMLImageElement,max:number){const ratio=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));const ctx=c.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("Canvas indisponível");ctx.drawImage(img,0,0,c.width,c.height);return c;}
export function AcampsEditor({initialFiles,onClose,onSave}:{initialFiles:File[];onClose:()=>void;onSave:(files:File[])=>void}){
 const [files,setFiles]=useState<File[]>(initialFiles.filter(f=>/^image\/(jpeg|png|webp)$/.test(f.type)));
 const [index,setIndex]=useState(0),[settings,setSettings]=useState<Record<number,Adjust>>({}),[before,setBefore]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState(""),[error,setError]=useState(""),[custom,setCustom]=useState<Record<string,Partial<Adjust>>>({});
 const [preview,setPreview]=useState<ImageData|null>(null);const canvas=useRef<HTMLCanvasElement>(null);const a=settings[index]??neutral;
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("acamps-editor-presets")||"{}");if(saved&&typeof saved==="object")setCustom(saved);}catch{}},[]);
 useEffect(()=>{let active=true;setPreview(null);setError("");const f=files[index];if(f)void decode(f).then(img=>{if(!active)return;const c=fit(img,720);setPreview(c.getContext("2d")!.getImageData(0,0,c.width,c.height));c.width=1;c.height=1;}).catch(()=>{if(active)setError("Não foi possível abrir esta foto. Use JPG, PNG ou WEBP.");});return()=>{active=false;};},[files,index]);
 useEffect(()=>{if(!preview||!canvas.current)return;const frame=requestAnimationFrame(()=>{const c=canvas.current;if(!c)return;c.width=preview.width;c.height=preview.height;const ctx=c.getContext("2d");if(!ctx)return;const pixels=new ImageData(new Uint8ClampedArray(preview.data),preview.width,preview.height);if(!before)processPixels(pixels.data,a);ctx.putImageData(pixels,0,0);});return()=>cancelAnimationFrame(frame);},[preview,a,before]);
 const change=(patch:Partial<Adjust>)=>setSettings(s=>({...s,[index]:{...(s[index]??neutral),...patch}}));
 const savePreset=()=>{const name=window.prompt("Nome do preset");if(!name?.trim())return;const next={...custom,[name.trim().slice(0,60)]:{...a}};setCustom(next);try{localStorage.setItem("acamps-editor-presets",JSON.stringify(next));}catch{}};
 const save=async()=>{if(busy||!files.length)return;setBusy(true);setError("");const output:File[]=[];try{for(let i=0;i<files.length;i++){setStatus("Exportando "+(i+1)+"/"+files.length);await new Promise(r=>setTimeout(r,30));const img=await decode(files[i]);const c=fit(img,Infinity);try{const ctx=c.getContext("2d")!;const strip=128;for(let y=0;y<c.height;y+=strip){const h=Math.min(strip,c.height-y);const pixels=ctx.getImageData(0,y,c.width,h);processPixels(pixels.data,settings[i]??neutral);ctx.putImageData(pixels,0,y);if(y%(strip*8)===0)await new Promise(r=>setTimeout(r,0));}const blob=await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Falha na exportação")),"image/jpeg",.95));if(blob.size>20*1024*1024)throw Error("Uma foto exportada excedeu 20 MB.");output.push(new File([blob],files[i].name.replace(/\.[^.]+$/,"")+"-editada.jpg",{type:"image/jpeg"}));}finally{c.width=1;c.height=1;}}onSave(output);toast.success(output.length+" foto(s) adicionada(s) à fila.");}catch(e){setError(e instanceof Error?e.message:"Falha ao exportar.");}finally{setBusy(false);setStatus("");}};
 const close=()=>{if(busy)return;if(Object.keys(settings).length&&!window.confirm("Sair sem salvar as edições?"))return;onClose();};
 return <div className="fixed inset-0 z-50 flex flex-col bg-[#151719] text-white" style={{paddingTop:"env(safe-area-inset-top)",paddingBottom:"env(safe-area-inset-bottom)"}}>
 <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 p-3"><div><strong>ACAMPS STUDIO</strong><p className="text-xs text-white/60">Editor local · sem IA</p></div><Button disabled={busy} onClick={close}>Voltar</Button></header>
 <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
 <section className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-2 bg-black/35 p-3 md:min-w-0">
 <label className="cursor-pointer rounded-lg border border-white/25 px-4 py-2 text-sm">Importar fotos<input disabled={busy} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e=>{const list=Array.from(e.target.files??[]);setFiles(list);setIndex(0);setSettings({});}}/></label>
 {files.length>0&&<div className="flex items-center gap-3 text-sm"><button disabled={busy||index===0} onClick={()=>setIndex(i=>i-1)}>‹ Anterior</button><span>{index+1}/{files.length}</span><button disabled={busy||index===files.length-1} onClick={()=>setIndex(i=>i+1)}>Próxima ›</button></div>}
 {preview?<canvas ref={canvas} className="max-h-[36dvh] max-w-full object-contain md:max-h-[70dvh]"/>:<p className="p-6 text-center text-sm text-white/60">{files.length?"Carregando foto…":"Escolha fotos JPG, PNG ou WEBP para editar."}</p>}
 <button disabled={!preview||busy} onClick={()=>setBefore(v=>!v)} className="rounded-lg bg-white/10 px-4 py-2 text-sm">{before?"Mostrar edição":"Ver original"}</button>
 </section>
 <aside className="w-full shrink-0 space-y-4 border-white/10 p-4 md:w-80 md:overflow-y-auto md:border-l">
 <div className="flex flex-wrap gap-2">{Object.entries({...presets,...custom}).map(([name,p])=><button disabled={busy} key={name} onClick={()=>setSettings(s=>({...s,[index]:{...neutral,...p}}))} className="rounded-md bg-white/10 px-3 py-2 text-xs">{name}</button>)}</div>
 <div className="flex flex-wrap gap-2"><button disabled={busy} onClick={savePreset} className="text-xs underline">Salvar preset</button><button disabled={busy} onClick={()=>setSettings(s=>({...s,[index]:{...neutral}}))} className="text-xs underline">Zerar ajustes</button><button disabled={busy||!files.length} onClick={()=>setSettings(Object.fromEntries(files.map((_,i)=>[i,{...a}])))} className="text-xs underline">Aplicar a todas</button></div>
 {controls.map(([key,label,min,max])=><label key={key} className="block text-sm"><span className="flex justify-between"><span>{label}</span><span className="tabular-nums text-white/70">{a[key]}</span></span><input type="range" min={min} max={max} value={a[key]} disabled={busy||!preview} onChange={e=>change({[key]:Number(e.target.value)})} className="mt-1 w-full accent-yellow-300"/></label>)}
 </aside></div>
 <footer className="border-t border-white/10 p-3">{error&&<p role="alert" className="mb-2 text-sm text-red-300">{error}</p>}<Button disabled={busy||!files.length||!preview} className="w-full" onClick={()=>void save()}>{busy?status:"Salvar "+files.length+" foto(s) na fila de envio"}</Button><p className="mt-1 text-center text-xs text-white/60">JPG em resolução original · publicação somente após confirmar no painel</p></footer></div>;
}
