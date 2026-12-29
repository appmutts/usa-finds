// Refaz os icones da aba, do celular e a imagem do WhatsApp a partir do marca.js (logo) e do style.css (cores).
// Uso, na raiz do repositorio: node .ferramentas/marca.mjs   (precisa de playwright-core e um Chromium: CHROMIUM=/caminho)
import fs from 'fs';import {createRequire} from 'module';
const rq=createRequire(process.env.MODULOS||import.meta.url),{chromium}=rq('playwright-core');
const doc={documentElement:{dataset:{}}};
const {MARCA,LOGOS,SELOS}=new Function('document',fs.readFileSync('marca.js','utf8')+';return {MARCA,LOGOS,SELOS}')(doc);
const css=fs.readFileSync('style.css','utf8'),bloco=css.match(new RegExp('\\[data-tema='+MARCA.tema+'\\]\\{([^}]*)\\}'))[1];
const C=Object.fromEntries([...bloco.matchAll(/--([a-z0-9]+):(#[0-9a-f]+)/gi)].map(m=>[m[1],m[2]]));
const fonte=f=>`url(data:font/woff2;base64,${fs.readFileSync('fontes/'+f).toString('base64')})`;
const L=LOGOS[MARCA.logo],S=SELOS[MARCA.logo],O='img/marca/';
// letra F da logo com a estrela, para os tamanhos em que o nome nao se le
const F=S.match(/d="([^Z]*Z)/)[1];
const estrela='M0 -10L2.35 -3.2 9.5 -3.1 3.8 1.2 5.9 8.1 0 4 -5.9 8.1 -3.8 1.2 -9.5 -3.1 -2.35 -3.2Z';
const icone=(r,t=1)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="${r}" fill="${C.ac}"/><g fill="${C.sobre}"><path stroke="${C.sobre}" stroke-width="${t}" transform="translate(9 12.5) scale(.86) translate(-18 -58.5)" d="${F}"/><path fill="${C.card2}" transform="translate(48.5 40) scale(.86)" d="${estrela}"/></g></svg>`;
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:JSON.parse(process.env.CHROMIUM_ARGS||'[]'),headless:true});
const p=await b.newPage();
const tira=async(html,w,h,arq,transp)=>{await p.setViewportSize({width:w,height:h});await p.setContent('<body style="margin:0;overflow:hidden">'+html);await p.evaluate(()=>document.fonts.ready);return p.screenshot({path:arq,...(arq&&arq.endsWith('.jpg')?{type:'jpeg',quality:90}:{}),omitBackground:!!transp})};
const caixa=(s,n)=>`<div style="width:${n}px;height:${n}px;display:flex">${s}</div>`;
const p16=await tira(caixa(icone(14,3),16),16,16,O+'favicon-16.png',true),p32=await tira(caixa(icone(14,1.6),32),32,32,O+'favicon-32.png',true),p48=await tira(caixa(icone(14,1),48),48,48,undefined,true);
for(const [n,a] of [[180,'apple-touch-icon'],[192,'icon-192'],[512,'icon-512']])await tira(caixa(icone(0,.4),n),n,n,O+a+'.png');
// favicon.ico com os tres tamanhos
const ims=[[16,p16],[32,p32],[48,p48]],cab=Buffer.alloc(6+16*ims.length);cab.writeUInt16LE(1,2);cab.writeUInt16LE(ims.length,4);let pos=cab.length;
ims.forEach(([n,d],i)=>{const o=6+16*i;cab[o]=n;cab[o+1]=n;cab.writeUInt16LE(1,o+4);cab.writeUInt16LE(32,o+6);cab.writeUInt32LE(d.length,o+8);cab.writeUInt32LE(pos,o+12);pos+=d.length});
fs.writeFileSync('favicon.ico',Buffer.concat([cab,...ims.map(x=>x[1])]));
// selo redondo (foto do grupo) e logo solta
const cor=(s,c,e)=>s.replaceAll('currentColor',c).replace(/var\(--estrela,[^)]*\)/g,e);
await tira(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="1024" height="1024"><rect width="200" height="200" fill="${C.ac}"/>${cor(S,C.sobre,C.card2)}</svg>`,1024,1024,O+'foto-do-grupo.png');
// imagem que aparece no WhatsApp quando mandam o endereco da loja
await tira(`<style>@font-face{font-family:Fr;src:${fonte('fraunces.woff2')}}@font-face{font-family:Fi;font-style:italic;src:${fonte('fraunces-italico.woff2')}}.l svg{height:190px;width:auto;display:block}</style>
<div style="width:1200px;height:630px;background:${C.card};position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:70px;box-sizing:border-box">
<svg viewBox="0 0 1200 630" style="position:absolute;inset:0"><path fill="${C.card2}" d="M0 430C250 330 420 560 700 500S1050 330 1200 380V630H0Z"/><path fill="${C.ac}" d="M0 560C260 470 480 640 760 570S1080 480 1200 500V630H0Z"/></svg>
<div class="l" style="position:relative">${cor(L,C.ink,C.ac)}</div>
<div style="position:relative;font:400 47px Fr;color:${C.ink};margin-top:30px;letter-spacing:-.01em">Achados dos <em style="font-family:Fi;color:${C.ac}">Estados Unidos</em></div></div>`,1200,630,O+'og-finds.png');
// imagem do WhatsApp de cada categoria: produtos a venda, no visual da loja (node .ferramentas/marca.mjs refaz)
const CATS={bolsas:['Bolsas',['trader-joes-reusable-tote-bag',470]],roupas:['Roupas',['gap-moletom-masculino-cinza-tam-pp',390],['gap-moletom-feminino-capuz-rosas-azuis-pp',390]],beleza:['Beleza',['one-size-on-til-dawn-glitter-setting-spray-diamond',420],['loreal-elvive-wonder-water-hyaluron-200ml',430]],casa:['Casa',['owala-freesip-946ml-sweet-talk',470]],doces:['Doces',['nerds-very-berry',430,1],['nerds-rainbow',430,1]]};
for(const [k,[nome,...ps]] of Object.entries(CATS)){const im=ps.map(([s,h,inteira])=>`<img style="height:${h}px;${inteira?'border-radius:30px':'filter:drop-shadow(-10px 12px 12px rgb(60 30 20/.25))'}" src="data:image/webp;base64,${fs.readFileSync('img/t/'+s+'.webp').toString('base64')}">`).join('');
  await tira(`<style>@font-face{font-family:Fr;src:${fonte('fraunces.woff2')}}.l svg{height:62px;width:auto;display:block}</style><div style="width:1200px;height:630px;background:linear-gradient(${C.card} 0 77%,${C.card2} 77%);position:relative;overflow:hidden">
<div style="position:absolute;left:70px;top:76px" class="l">${cor(L,C.ink,C.ac)}</div><div style="position:absolute;left:66px;bottom:176px;font:400 128px/1 Fr;letter-spacing:-.03em;color:${C.ac}">${nome}</div>
<div style="position:absolute;right:${ps.length>1?50:190}px;bottom:62px;display:flex;align-items:flex-end;gap:26px">${im}</div></div>`,1200,630,k+(k==='bolsas'||k==='beleza'?'/og-rose2-1200.jpg':'/og-rose-1200.jpg'));}
await b.close();console.log('ok')
