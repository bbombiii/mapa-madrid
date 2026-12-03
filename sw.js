const V="mapa-v5",TILES="mapa-tiles-v1";
const SHELL=["./","index.html","manifest.json","icon.svg","icon-192.png","apple-touch-icon.png"];
const CDN=["https://unpkg.com/leaflet@1.9.4/dist/leaflet.js","https://unpkg.com/leaflet@1.9.4/dist/leaflet.css","https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2","https://bbombiii.github.io/pjs-latin.woff2?v=1"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(V);await Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})));await Promise.all(CDN.map(async u=>{try{const r=await fetch(u,{mode:"no-cors"});await c.put(u,r)}catch(_){}}));self.skipWaiting()})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("mapa-")&&k!==V&&k!==TILES)await caches.delete(k);await self.clients.claim()})())});
async function trim(c,max){const ks=await c.keys();if(ks.length>max)for(const k of ks.slice(0,ks.length-max))await c.delete(k)}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname.endsWith("supabase.co"))return;
 if(u.hostname==="tile.openstreetmap.org"){e.respondWith((async()=>{const c=await caches.open(TILES);const m=await c.match(r.url);if(m)return m;try{const n=await fetch(r);c.put(r.url,n.clone());trim(c,1500);return n}catch(_){return new Response("",{status:504})}})());return}
 if(r.mode==="navigate"){e.respondWith((async()=>{try{const n=await fetch(r);const c=await caches.open(V);c.put("index.html",n.clone());return n}catch(_){const c=await caches.open(V);return (await c.match("index.html"))||(await c.match("./"))||Response.error()}})());return}
 if(u.origin===location.origin||CDN.some(x=>r.url.startsWith(x.split("?")[0]))){e.respondWith((async()=>{const c=await caches.open(V);const m=await c.match(r.url)||await c.match(r.url.split("?")[0]);const f=fetch(r).then(n=>{if(n&&(n.ok||n.type==="opaque"))c.put(r.url,n.clone());return n}).catch(()=>null);return m||(await f)||Response.error()})())}
});
