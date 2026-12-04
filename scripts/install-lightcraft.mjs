import { mkdtempSync, mkdirSync, readdirSync, copyFileSync, rmSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const out='public/lightcraft';
const temp=mkdtempSync(join(tmpdir(),'lightcraft-'));
try {
 const url='https://github.com/storytold/lightcraft/releases/download/v0.22.0/lightcraft-web-0.22.0.zip';
 const response=await fetch(url,{signal:AbortSignal.timeout(120000)});
 if(!response.ok) throw Error('LightCraft release HTTP '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(createHash('sha256').update(bytes).digest('hex')!=='396e1bc37c89a9066aa11ecc7362aea3842fd9c4cb85c9f8d6e1f2143cd23d28') throw Error('LightCraft checksum mismatch');
 const zip=join(temp,'release.zip');writeFileSync(zip,bytes);
 execFileSync('unzip',['-q',zip,'-d',join(temp,'files')]);
 function find(dir){if(existsSync(join(dir,'index.html'))&&existsSync(join(dir,'lightcraft_web_bg.wasm')))return dir;for(const e of readdirSync(dir,{withFileTypes:true})){if(e.isDirectory()&&!['target','deps','build','incremental'].includes(e.name)){const r=find(join(dir,e.name));if(r)return r;}}}
 const root=find(join(temp,'files'));if(!root)throw Error('LightCraft web bundle missing');
 mkdirSync(out,{recursive:true});
 for(const e of readdirSync(root,{withFileTypes:true})){if(e.isFile()&&!/\.(br|gz)$/.test(e.name)&&statSync(join(root,e.name)).size<100*1024*1024)copyFileSync(join(root,e.name),join(out,e.name));}
 console.log('Official LightCraft v0.22.0 installed');
} catch(e){console.warn('LightCraft unavailable:',e.message);mkdirSync(out,{recursive:true});writeFileSync(join(out,'index.html'),'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body style="background:#222;color:white;font:18px system-ui;padding:24px">Não foi possível instalar o LightCraft nesta versão do site.</body></html>');} finally {rmSync(temp,{recursive:true,force:true});}
