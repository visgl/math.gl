"use strict";(self.webpackChunkproject_website=self.webpackChunkproject_website||[]).push([["10912"],{37920(e,t,i){i.d(t,{l:()=>f});var r=i(33631);async function*n(e,t){let i=t?.chunkSize||1048576,r=0;for(;r<e.size;){let t=r+i,n=await e.slice(r,t).arrayBuffer();r=t,yield n}}var a=i(40818);function s(e,t){return a.Bd?o(e,t):l(e,t)}async function*o(e,t){let i,n=e.getReader(),a=!1,s=!1,o=!1;try{for(;;){let e,o=i||n.read();i=void 0;try{e=await o}catch(e){throw s=!0,e}let{done:l,value:u}=e;if(l){a=!0;return}t?._streamReadAhead&&(i=n.read()).catch(()=>{}),yield(0,r.XA)(u)}}catch(e){throw o=!0,e}finally{let e,t=!1;if(!a&&!s)try{await n.cancel()}catch(i){t=!0,e=i}try{n.releaseLock()}catch(i){t||(t=!0,e=i)}if(!o&&t)throw e}}async function*l(e,t){for await(let t of e)yield(0,r.XA)(t)}var u=i(20903);function f(e,t){if("string"==typeof e)return function*(e,t){let i=t?.chunkSize||262144,n=0,a=new TextEncoder;for(;n<e.length;){let t=Math.min(e.length-n,i),s=e.slice(n,n+t);n+=t,yield(0,r.W$)(a.encode(s))}}(e,t);if(e instanceof ArrayBuffer)return function*(e,t={}){let{chunkSize:i=262144}=t,r=0;for(;r<e.byteLength;){let t=Math.min(e.byteLength-r,i),n=new ArrayBuffer(t),a=new Uint8Array(e,r,t);new Uint8Array(n).set(a),r+=t,yield n}}(e,t);if((0,u.qf)(e))return n(e,t);if((0,u.H1)(e))return s(e,t);if((0,u.Sv)(e)){let i=e.body;if(!i)throw Error("Readable stream not available on Response");return s(i,t)}throw Error("makeIterator")}},44681(e,t,i){i.d(t,{k:()=>f});var r=i(76522),n=i(89664),a=i(67075),s=i(17434),o=i(62399),l=i(327),u=i(96458);let f=Object.freeze({fetchFile:r.t2,parse:n.q,parseFile:a.C,parseSync:s.n,parseInBatches:o.L,load:l.H,loadInBatches:u.m})},96458(e,t,i){i.d(t,{m:()=>f});var r=i(66290),n=i(90405),a=i(73968),s=i(8480),o=i(62399),l=i(1351),u=i(63379);function f(e,t,i,r){let a;return(Array.isArray(t)||(0,n.l)(t)?a=t:(i=t,a=void 0),Array.isArray(e))?e.map(e=>c(e,a,i||{})):c(e,a,i||{})}async function c(e,t,i){if("string"==typeof e){let n=await (0,l.M)(e,t,{...i,core:{...i.core,nothrow:!0}}),f=n&&!n.getAuthentications&&i.core?.credentials?.length?await (0,u._T)(n,i,e):n;i=await (0,r.M8)(f,e,i);let c=(0,a.z)(i),d=await c((0,s.b3)(e,i));return Array.isArray(t),await (0,o.L)(d,t,i)}return Array.isArray(t),await (0,o.L)(e,t,i)}},63379(e,t,i){i.d(t,{$P:()=>l,Mf:()=>_,_T:()=>s,pi:()=>o});var r=i(51925);let n=new Map,a=new Map;async function s(e,t,i){if(l(e)||!e.preload&&e.createDataSourceSync)return e;let r=f(e,t),s=a.get(e)?.get(r);if(s)return s;let o=n.get(e);o||(o=new Map,n.set(e,o));let c=o.get(r);return c||(c=u(e,t,i).then(t=>{let i=a.get(e);return i||(i=new Map,a.set(e,i)),i.set(r,t),t}).catch(t=>{throw o.delete(r),0===o.size&&n.delete(e),t}),o.set(r,c)),await c}function o(e,t){if(e.subloaders&&!d.has(e)){let t=p.get(e);if(t)return t;if(!l(e))return null}if(l(e)||!e.preload&&e.createDataSourceSync)return e;let i=f(e,t);return a.get(e)?.get(i)||null}function l(e){return!!(e.parse||e.parseBlob||e.parseUrl||e.parseSync||e.parseInBatches||e.parseText||e.parseTextSync||e.parseFile||e.parseFileInBatches)}async function u(e,t,i){if(e.preload){let r=await e.preload(i||"",t);if(r&&(l(r)||r.createDataSourceSync))return r;throw Error(`${e.id} loader preload() did not return a parser-bearing loader or a source factory`)}let r=function(e,t){if("test"===t?.core?._workerType){let t=`modules/${e.module}/src/${e.id}-loader.ts`;return"u">typeof window?`/${t}`:"u">typeof process&&process.cwd?new URL(t,`file://${process.cwd()}/`).toString():t}throw Error(`${e.id} loader does not provide a parser implementation. Import a parser-bearing loader directly, or use preload() before parse/load.`)}(e,t);return await c(r,e.id)}function f(e,t){let i=t?.[e.id],r=e.options?.[e.id];return String(i?.backend||r?.backend||"")}async function c(e,t){for(let i of Object.values(await import(e)))if(i&&"object"==typeof i&&i.id===t&&l(i))return i;throw Error(`Could not find parser implementation for ${t} in ${e}`)}let d=new WeakSet,p=new WeakMap,h=new WeakMap;async function _(e,t,i){var r,n;return d.has(e)?await s(e,t,i):(r=e,n=t,!function e(t,i){if(i.includes(t))throw Error(`Subloader cycle: ${[...i,t].map(e=>e.id).join(" -> ")}`);for(let r of Object.values(m(t,n)))e(r,[...i,t])}(r,[]),await g(e,t,i))}async function g(e,t,i){if(!t){let t=h.get(e);if(t)return await t}let r=b(e,t,i);t||(h.set(e,r),r.catch(()=>h.delete(e)));let n=await r;return t||p.set(e,n),n}function m(e,t){let i=t?.core?.subloaders||{};return Object.fromEntries(Object.entries(e.subloaders||{}).map(([e,t])=>[e,Object.hasOwn(i,e)?i[e]:t]))}async function b(e,t,i){let[n,a]=await Promise.all([s(e,t,i),Promise.all(Object.entries(m(e,t)).map(async([e,r])=>[e,await g(r,t,i)]))]),o=Object.fromEntries(a),l=(0,r.l)(n.options,t||{});l.core={...l.core,worker:!1};let u={...n,options:l,subloaders:o};for(let i of(delete u.preload,u.worker=!1,["parseBlob","createDataSourceSync","parse","parseSync","parseText","parseTextSync","parseInBatches","parseFile","parseFileInBatches","parseUrl"])){let a=n[i];"function"==typeof a&&(u[i]=(i,s,l)=>{let u=(0,r.l)(t,s||{});return a.call(n,i,{...u,core:{...u.core,subloaders:t?.core?.subloaders||s?.core?.subloaders,worker:!1},[e.id]:{...u[e.id],subloaders:o}},l)})}return d.add(u),u}},327(e,t,i){i.d(t,{H:()=>c});var r=i(20903),n=i(66290),a=i(90405),s=i(73968),o=i(8480),l=i(89664),u=i(1351),f=i(63379);async function c(e,t,i,c){let d,p,h;if(Array.isArray(t)||(0,a.l)(t)?(d=t,p=i):(d=[],p=t,c=void 0),p||=(0,o.pp)(),"string"==typeof e||(0,r.qf)(e)){let t=await (0,u.M)(e,d,{...p,core:{...p?.core,nothrow:!0}}),i="string"==typeof e&&t?.fetchBeforePreload,r=t&&("string"==typeof e||t.createDataSourceSync)?(0,f._T)(t,p,"string"==typeof e?e:void 0):null;if(i){let i=p,a=new AbortController,l=i.core?.fetch,u=i.signal||c?.signal||("object"==typeof l?l?.signal:void 0),f=u?AbortSignal.any([u,a.signal]):a.signal;try{[,h]=await Promise.all([r,(0,n.M8)(t,e,i).then(t=>(f.throwIfAborted(),p=(0,n.Bv)(t),(0,s.z)({...p,signal:f},c)((0,o.b3)(e,p))))])}catch(e){throw a.abort(e),e}}let a=await r;if(t&&a?.createDataSourceSync&&!(0,f.$P)(a))throw Error(`${t.id} creates sources. Use createDataSource() instead of load().`);if(!h&&t&&a&&"string"==typeof e){p=await (0,n.M8)(t.getAuthentications?t:a,e,p||{});let{parseUrl:i}=a;if(i)return i((0,o.b3)(e,p),(0,o.a5)(p,t,[t],e),c)}}p&&(p=(0,n.Bv)(p));let _=(0,s.z)(p),g=e;return"string"==typeof e&&(g=h??await _((0,o.b3)(e,p))),(0,r.qf)(e)&&(g=await _(e)),"string"!=typeof e||p?.core?.baseUrl||(p={...p,core:{...p?.core,baseUrl:e}}),Array.isArray(d),await (0,l.q)(g,d,p,c)}},65943(e,t,i){function r(e,t){return Object.is(e,t)||function e(t,i,r){if(Object.is(t,i))return!0;if(!t||!i||"object"!=typeof t||"object"!=typeof i)return!1;let a=Object.getPrototypeOf(t);if(a!==Object.getPrototypeOf(i))return!1;if(Array.isArray(t)){if(!Array.isArray(i)||t.length!==i.length)return!1}else if(a!==Object.prototype&&null!==a)return!1;let s=r.get(t);if(s?.has(i))return!0;s||(s=new WeakSet,r.set(t,s)),s.add(i);let o=n(t),l=n(i);return o.length===l.length&&o.every(n=>Object.prototype.propertyIsEnumerable.call(i,n)&&e(t[n],i[n],r))}(e,t,new WeakMap)}function n(e){return Reflect.ownKeys(e).filter(t=>Object.prototype.propertyIsEnumerable.call(e,t))}i.d(t,{Nx:()=>r})},67075(e,t,i){i.d(t,{C:()=>d});var r=i(66290),n=i(51925),a=i(27912),s=i(90405),o=i(8480),l=i(32429),u=i(63379),f=i(89664),c=i(1351);async function d(e,t,i,n){!t||Array.isArray(t)||(0,s.l)(t)||(n=void 0,i=t,t=void 0),i=i||{},(i.signal||n?.signal)?.throwIfAborted();let a=e.url||"",d=t,h=(0,l.i)(d,n),_=await (0,c.M)(a,h,i);if(!_)return null;let g=(0,o.a5)(i,_,h,a),m=!_.getAuthentications&&g.core?.credentials?.length?await (0,u._T)(_,g,a||n?.url):_,b=await (0,r.M8)(m,a,g);return n=(0,l.l)({url:a,_parse:f.q,loaders:h},b,n||null),p(_,e,b,n)}async function p(e,t,i,r){(i.signal||r.signal)?.throwIfAborted(),(0,a.z)(e),i=(0,n.l)(e.options,i);let s=await (0,u._T)(e,i,r.url);if(s.parseFile){let e=s.prepareParseOutput?.(i),n=await s.parseFile(t,e?.options??i,r);return e?e.convert(n):n}if(s.parse){let n=t.bigsize>0n?Number(t.bigsize):t.size;if(!n)throw Error(`${e.id} loader - cannot fall back to parse without a file size`);let a=await t.read(0n,n);return await (0,f.q)(a,s,i,r)}if(s.createDataSourceSync)throw Error(`${e.id} has no file parser. Use createDataSource() to open a source.`);throw Error(`${e.id} loader - no file parser found`)}},62399(e,t,i){i.d(t,{L:()=>m});var r=i(75583),n=i(66290);function a(e){if(!Number.isFinite(e)||e<0)throw RangeError("core.batchMaxRowsPerSecond must be a finite nonnegative number")}async function*s(e,{batchMaxRowsPerSecond:t=0,getRowCount:i,signal:r}){if(a(t),r?.throwIfAborted(),0===t)return void(yield*e);let n=0;for await(let a of e){r?.throwIfAborted();let e=i(a);if(void 0!==e&&e>0){let i=n-performance.now();for(;i>0;)await function(e,t){return t?.throwIfAborted(),new Promise((i,r)=>{let n=setTimeout(()=>{t?.removeEventListener("abort",a),i()},e);function a(){clearTimeout(n),t?.removeEventListener("abort",a),r(t?.reason)}t?.addEventListener("abort",a,{once:!0})})}(Math.min(Math.ceil(i),0x80000000-1),r),i=n-performance.now();r?.throwIfAborted(),n=performance.now()+e/t*1e3}yield a,r?.throwIfAborted()}}var o=i(86964),l=i(42080),u=i(90405),f=i(8480),c=i(32429),d=i(1035),p=i(72548),h=i(63379),_=i(1351),g=i(89664);async function m(e,t,i,a){let s=Array.isArray(t)?t:void 0;Array.isArray(t)||(0,u.l)(t)||(a=void 0,i=t,t=void 0),(i?.signal||a?.signal)?.throwIfAborted(),e=await e,i=i||{},(i.signal||a?.signal)?.throwIfAborted();let o=(0,p.Al)(e),l=await (0,_.M)(e,t,i);if(!l)return[];let d=(0,f.a5)(i,l,s,o),v=!l.getAuthentications&&d.core?.credentials?.length?await (0,h._T)(l,d,o||a?.url):l,y=await (0,n.M8)(v,o||"",d),w=(0,r.vV)(l,y);a=(0,c.l)({url:o,_parseInBatches:m,_parse:g.q,loaders:s},y,a||null);let x=await (0,h._T)(l,y,a.url),E=await b(l,x,e,y,a);return w?(0,r.gt)(E):E}async function b(e,t,i,r,n){let{batchMaxRowsPerSecond:o=0,batchSize:l}=r.core??{};if(a(o),void 0!==l&&"auto"!==l&&(!Number.isSafeInteger(l)||l<1))throw RangeError('core.batchSize must be a positive integer or "auto"');let u=o?{...r,core:{...r.core,batchMaxRowsPerSecond:0}}:r,f=t.parseInBatches?t.prepareParseBatchOutput?.(u):null,c=await y(t,i,f?.options??u,n),d=f?v(c,f.convert):c,p=o?s(d,{batchMaxRowsPerSecond:o,getRowCount:e=>{var i,r;return i=e,r=t.module,i&&"object"==typeof i?"geospatial"===r&&Array.isArray(i)?i.length:"traces"===r&&void 0!==i.table&&"spans"!==i.table&&"slices"!==i.table||void 0!==i.batchType&&"data"!==i.batchType?void 0:"unknown"!==i.shape?i.data?.numRows??i.numRows??i.header?.vertexCount??i.features?.length??i.length:void 0:void 0},signal:r.signal??n.signal}):d;if(!r?.core?.metadata)return p;let h={shape:"metadata",batchType:"metadata",metadata:{_loader:e,_context:n},data:[],bytesUsed:0};return async function*(e){yield h,yield*e}(p)}async function*v(e,t){for await(let i of e)yield t(i)}async function y(e,t,i,r){let n=await (0,d.re)(t,i),a=await x(n,i?.core?.transforms||[]);return e.parseInBatches?(0,o.ZT)(e,i)?(0,o.FR)(e,a,i,r,g.q):e.parseInBatches(a,i,r):w(a,e,i,r)}async function*w(e,t,i,n){var a,s;let o,u=await (0,l.cy)(e),f=await (0,g.q)(u,t,{...i,core:{...i?.core,mimeType:t.mimeTypes[0]}},n);if((0,r._h)(f))return void(yield*f.batches);let c=(a=f,s=t,(o=!function(e){if(!e||"object"!=typeof e||!("shape"in e))return!1;switch(e.shape){case"array-row-table":case"object-row-table":return Array.isArray(e.data);case"geojson-table":return Array.isArray(e.features);case"columnar-table":return!!(e.data&&"object"==typeof e.data);default:return!1}}(a)?{shape:"unknown",batchType:"data",data:a,length:Array.isArray(a)?a.length:1}:{...a,length:function(e){switch(e.shape){case"array-row-table":case"object-row-table":return e.data.length;case"geojson-table":return e.features.length;case"columnar-table":for(let t of Object.values(e.data))return t.length||0;return 0}}(a),batchType:"data"}).mimeType=s.mimeTypes[0],o);yield c}async function x(e,t=[]){let i=e;for await(let e of t)i=e(i);return i}},17434(e,t,i){i.d(t,{n:()=>f});var r=i(1351),n=i(90405),a=i(8480),s=i(1035),o=i(32429),l=i(72548),u=i(63379);function f(e,t,i,f){Array.isArray(t)||(0,n.l)(t)||(f=void 0,i=t,t=void 0),i=i||{};let c=t,d=(0,o.i)(c,f),p=(0,r.p)(e,d,i);if(!p)return null;let h=(0,a.a5)(i,p,d),_=(0,l.Al)(e),g=()=>{throw Error("parseSync called parse (which is async")};return f=(0,o.l)({url:_,_parseSync:g,_parse:g,loaders:t},h,f||null),function(e,t,i,r){if(t=(0,s.lG)(t,e,i),e.parseTextSync&&"string"==typeof t)return e.parseTextSync(t,i);if(e.parseSync&&t instanceof ArrayBuffer)return e.parseSync(t,i,r);if(e.preload)throw Error(`${e.name} loader: 'parseSync' requires a parser-bearing loader. Import the loader implementation directly, or call preload(loader) before parseSync(). ${r.url||""}`);if(e.createDataSourceSync)throw Error(`${e.id} has no synchronous parser. Use createDataSource() to open a source.`);throw Error(`${e.name} loader: 'parseSync' not supported by this loader, use 'parse' instead. ${r.url||""}`)}((0,u.pi)(p)||p,e,h,f)}},89664(e,t,i){i.d(t,{q:()=>_});var r=i(66290),n=i(51925),a=i(20903),s=i(86964),o=i(27912),l=i(90405),u=i(8480),f=i(1035),c=i(32429),d=i(72548),p=i(63379),h=i(1351);async function _(e,t,i,n){!t||Array.isArray(t)||(0,l.l)(t)||(n=void 0,i=t,t=void 0),(i?.signal||n?.signal)?.throwIfAborted(),e=await e,i=i||{},(i.signal||n?.signal)?.throwIfAborted();let a=(0,d.Al)(e),s=t,o=(0,c.i)(s,n),f=await (0,h.M)(e,o,i);if(!f)return null;let m=(0,u.a5)(i,f,o,a),b=!f.getAuthentications&&m.core?.credentials?.length?await (0,p._T)(f,m,a||n?.url):f,v=await (0,r.M8)(b,a||"",m);return n=(0,c.l)({url:a,_parse:_,loaders:o},v,n||null),g(f,e,v,n)}async function g(e,t,i,r){let l;if((i.signal||r.signal)?.throwIfAborted(),(0,o.z)(e),i=(0,n.l)(e.options,i),(0,a.Sv)(t)){let{ok:e,redirected:i,status:n,statusText:a,type:s,url:o}=t;r.response={headers:Object.fromEntries(t.headers.entries()),ok:e,redirected:i,status:n,statusText:a,type:s,url:o}}let u=await (0,p._T)(e,i,r.url);if(u.createDataSourceSync&&!(0,p.$P)(u))throw Error(`${e.id} creates sources. Use createDataSource() to open a source.`);let c=u.prepareParseOutput?.(i),d=c?.options??i;if((0,s.L6)(u,t,d,r,e)){let e=(0,a.Sv)(t)&&t.ok?(0,f.Ct)(t,d):await (0,f.Ct)(t,d);l=await (0,s.gm)(u,e,d,r,_)}else(0,a.qf)(t)&&u.parseBlob?l=await u.parseBlob(t,d,r):(t=await (0,f.O1)(t,e,d),l=await m(u,t,d,r));return c?c.convert(l):l}async function m(e,t,i,r){if(e.parseText&&"string"==typeof t)return await e.parseText(t,i,r);if(e.parseTextSync&&"string"==typeof t)return e.parseTextSync(t,i,r);if(e.parse)return await e.parse(t,i,r);if(e.parseSync)throw Error(`${e.name} loader: 'parse' not available on parser-bearing sync loader. Add an async 'parse' function to this loader, or call preload(loader) before parseSync(). ${r.url||""}`);if(e.createDataSourceSync)throw Error(`${e.id} creates sources. Use createDataSource() to open a source.`);throw Error(`${e.id} loader - no parser found and worker is disabled`)}},5223(e,t,i){i.d(t,{Ph:()=>o,mk:()=>s,wx:()=>l});var r=i(90405),n=i(8480);let a=()=>{let e=(0,n.K2)();return e.loaderRegistry=e.loaderRegistry||[],e.loaderRegistry};function s(e){let t=a();for(let i of e=Array.isArray(e)?e:[e]){let e=(0,r.D)(i);t.find(t=>e===t)||t.unshift(e)}}function o(){return a()}function l(){(0,n.K2)().loaderRegistry=[]}},1351(e,t,i){i.d(t,{M:()=>h,p:()=>_});var r=i(20903),n=i(18553),a=i(58345),s=i(26358),o=i(33631),l=i(90405),u=i(72548),f=i(42221),c=i(5223),d=i(28071);let p=/\.([^.]+)$/;async function h(e,t=[],i,n,a="parse"){var s;let o,f;if(!m(e))return null;if(t&&!Array.isArray(t))return(0,l.D)(t);let d=e instanceof Response&&(s=e,(f=(0,u.z4)(s))&&(f.startsWith("text/")||"application/json"===f||f.endsWith("+json")))?await e.clone().text():null;async function p(t){v(t);let s=null!==d&&g(d,t,i,n,a)||g(e,t,i,n,a);return!s&&(0,r.qf)(e)&&t.length?g(o??=await e.slice(0,10).arrayBuffer(),t,i,n,a):s}let _=await p(t||[]);if(_||i?.core?.ignoreRegisteredLoaders||(_=await p((0,c.Ph)())),!_&&!i?.core?.nothrow)throw Error(b(e));return _}function _(e,t=[],i,r,n="parse"){if(!m(e))return null;if(t&&!Array.isArray(t))return(0,l.D)(t);let a=t||[];v(a);let s=g(e,a,i,r,n);if(s||i?.core?.ignoreRegisteredLoaders||(s=g(e,(0,c.Ph)(),i,r,n)),!s&&!i?.core?.nothrow)throw Error(b(e));return s}function g(e,t,i,a,s="parse"){var o,l;let f,c,h=(0,u.Al)(e),_=(0,u.z4)(e),m=(0,d.S3)(h)||a?.url,b=null,v="",A=i?.core&&"type"in i.core?i.core.type:void 0;A&&"auto"!==A&&(v=(b=function(e,t){for(let i of e)if((i.type??i.id)===t)return i;return null}(t,A))?`match forced by supplied source type ${A}`:""),i?.core?.mimeType&&(b=w(t,i?.core?.mimeType),v=`match forced by supplied MIME type ${i?.core?.mimeType}`),b||"source"!==s||(v=(b=y(t,m))?`matched source url ${m}`:"");let S="source"===s&&m?t.filter(e=>!e.testURL):t;return b=b||(o=S,(c=(f=(l=m)&&p.exec(l))&&f[1])?function(e,t){for(let i of(t=t.toLowerCase(),e))for(let e of i.extensions)if(e.toLowerCase()===t)return i;return null}(o,c):null),v=v||(b?`matched url ${m}`:""),b||"parse"!==s||(v=(b=y(t,m))?`matched source url ${m}`:""),b=b||w(S,_),v=v||(b?`matched MIME type ${_}`:""),b=b||function(e,t){if(!t)return null;for(let i of e)if("string"==typeof t){if(function(e,t){return t.testText?t.testText(e):(Array.isArray(t.tests)?t.tests:[t.tests]).some(t=>e.startsWith(t))}(t,i))return i}else if(ArrayBuffer.isView(t)){if(x(t.buffer,t.byteOffset,i))return i}else if(t instanceof ArrayBuffer&&x(t,0,i))return i;return null}(S,e),v=v||(b?`matched initial data ${E(e)}`:""),!b&&(0,r.qf)(e)&&(b=function(e,t){for(let i of e)if(i.testData&&i.testData?.(t))return i;return null}(t,e),v=v||(b?"matched source testData":"")),i?.core?.fallbackMimeType&&(b=b||w(S,i?.core?.fallbackMimeType),v=v||(b?`matched fallback MIME type ${_}`:"")),v&&n.Rm.log(1,`selectLoader selected ${b?.name}: ${v}.`),b}function m(e){return!(e instanceof Response)||204!==e.status}function b(e){let t=(0,u.Al)(e),i=(0,u.z4)(e),r="No valid loader found (";r+=(t?`${a.iW(t)}, `:"no url provided, ")+`MIME type: ${i?`"${i}"`:"not provided"}, `;let n=e?E(e):"";return r+((n?` first bytes: "${n}"`:"first bytes: not available")+")")}function v(e){for(let t of e)(0,l.D)(t)}function y(e,t){if(!t)return null;for(let i of e)if(i.testURL?.(t))return i;return null}function w(e,t){for(let i of e)if(i.mimeTypes?.some(e=>(0,f.JQ)(t,e))||(0,f.JQ)(t,`application/x.${i.id}`))return i;return null}function x(e,t,i){return(Array.isArray(i.tests)?i.tests:[i.tests]).some(i=>(function(e,t,i){if((0,r.B1)(i))return(0,s.YV)(i,e,i.byteLength);switch(typeof i){case"function":return i((0,o.W$)(e));case"string":let n=A(e,t,i.length);return i===n;default:return!1}})(e,t,i))}function E(e,t=5){return"string"==typeof e?e.slice(0,t):ArrayBuffer.isView(e)?A(e.buffer,e.byteOffset,t):e instanceof ArrayBuffer?A(e,0,t):""}function A(e,t,i){if(e.byteLength<t+i)return"";let r=new DataView(e),n="";for(let e=0;e<i;e++)n+=String.fromCharCode(r.getUint8(t+e));return n}},41708(e,t,i){i.d(t,{f:()=>r});class r extends Error{constructor(e,t){super(e),this.reason=t.reason,this.url=t.url,this.response=t.response}reason;url;response}},76522(e,t,i){i.d(t,{t2:()=>a});var r=i(92537),n=i(41312);async function a(e,t){if("string"==typeof e){var i;let n=(0,r.o1)(e);return!((i=n).startsWith("http:")||i.startsWith("https:"))&&!n.startsWith("data:")&&globalThis.loaders?.fetchNode?globalThis.loaders?.fetchNode(n,t):await fetch(n,t)}return await (0,n.wv)(e)}},1035(e,t,i){i.d(t,{Ct:()=>c,O1:()=>f,lG:()=>u,re:()=>d});var r=i(33631),n=i(20903),a=i(42080),s=i(37920),o=i(41312);let l="Cannot convert supplied data type";function u(e,t,i){if(t.text&&"string"==typeof e)return e;if((0,r.Pe)(e)&&(e=e.buffer),(0,n.B1)(e)){let i=(0,r.Q_)(e);return t.text&&!t.binary?new TextDecoder("utf8").decode(i):(0,r.XA)(i)}throw Error(l)}async function f(e,t,i){if("string"==typeof e||(0,n.B1)(e))return u(e,t,i);if((0,n.qf)(e)&&(e=await (0,o.wv)(e)),(0,n.Sv)(e))return await (0,o.Mz)(e),t.binary?await e.arrayBuffer():await e.text();if((0,n.H1)(e)&&(e=(0,s.l)(e,i)),(0,n.xZ)(e)||(0,n.Td)(e))return(0,a.cy)(e);throw Error(l)}async function c(e,t){if("string"==typeof e)return new TextEncoder().encode(e).buffer;if((0,n.B1)(e))return(0,r.XA)((0,r.Q_)(e));if((0,n.qf)(e)&&(e=await (0,o.wv)(e)),(0,n.Sv)(e))return await (0,o.Mz)(e),await e.arrayBuffer();if((0,n.H1)(e)&&(e=(0,s.l)(e,t)),(0,n.xZ)(e)||(0,n.Td)(e))return(0,a.cy)(e);throw Error(l)}async function d(e,t){if((0,n.yL)(e)&&(e=await e),(0,n.Vv)(e))return e;if((0,n.Sv)(e)){await (0,o.Mz)(e);let i=await e.body;if(!i)throw Error(l);return(0,s.l)(i,t)}return(0,n.qf)(e)||(0,n.H1)(e)?(0,s.l)(e,t):(0,n.Td)(e)||(0,n.xZ)(e)?e:function(e){if(ArrayBuffer.isView(e)||(0,n.B1)(e))return function*(){yield(0,r.XA)(e)}();if((0,n.Vv)(e))return e;if((0,n.xZ)(e))return e[Symbol.iterator]();throw Error(l)}(e)}},73968(e,t,i){i.d(t,{z:()=>o});var r=i(20903),n=i(42),a=i(76522),s=i(8480);function o(e,t){let i,o=(0,s.pp)(),l=e||o,u=l.core?.fetch;i="function"==typeof u?u:(0,r.Gv)(u)?t?.fetch||a.t2:t?.fetch?t.fetch:a.t2;let f=l.signal||t?.signal,c=(0,r.Gv)(u)?u:void 0;return(0,n.Wm)({fetch:i,credentials:l.core?.credentials||[],authentications:l.core?.authentications,fetchOptions:f?{...c,signal:f}:c})}},32429(e,t,i){i.d(t,{i:()=>l,l:()=>o});var r=i(73968),n=i(28071),a=i(58345),s=i(44681);function o(e,t,i){if(i)return{...i,signal:t.signal||i.signal,reportProgress:t.onProgress||i.reportProgress,coreApi:i.coreApi||e.coreApi||s.k,_parse:i._parse||e._parse,fetch:(0,r.z)(t,i)};let o={...e,signal:t.signal||e.signal,reportProgress:t.onProgress||e.reportProgress,fetch:(0,r.z)(t,e),coreApi:e.coreApi||s.k};if(o.url){let e=(0,n.S3)(o.url);o.baseUrl=e,o.queryString=(0,n.by)(o.url),o.filename=a.iW(e),o.baseUrl=a.pD(e)}return Array.isArray(o.loaders)||(o.loaders=null),o}function l(e,t){let i;if(e&&!Array.isArray(e))return e;if(e&&(i=Array.isArray(e)?e:[e]),t&&t.loaders){let e=Array.isArray(t.loaders)?t.loaders:[t.loaders];i=i?[...i,...e]:e}return i&&i.length?i:void 0}},75583(e,t,i){i.d(t,{$x:()=>l,_h:()=>o,g3:()=>n,gt:()=>s,vV:()=>a});let r=Symbol.for("apache-arrow/RecordBatch");function n(e){let t=Object.keys(e.options||{}).filter(t=>{let i=e.options?.[t];return"core"!==t&&i&&"object"==typeof i&&"shape"in i});return t.includes(e.id)?e.id:1===t.length?t[0]:void 0}function a(e,t){let i=n(e),r=i&&t[i];if(!r||"object"!=typeof r||!("shape"in r)||"arrow"!==r.shape)return!1;if(t.core?.metadata)throw Error('shape: "arrow" carries metadata in the Arrow schema and does not support core.metadata envelopes');return!0}async function*s(e){for await(let t of e){let e=t?.batchType;if("metadata"!==e&&"partial-result"!==e&&"final-result"!==e)if(l(t))yield t;else if(o(t))yield*t.batches;else throw Error('shape: "arrow" requires a native Arrow table or record batch')}}function o(e){return!!(e&&"object"==typeof e&&"schema"in e&&"batches"in e&&Array.isArray(e.batches)&&"numRows"in e&&"number"==typeof e.numRows&&"getChildAt"in e&&"function"==typeof e.getChildAt)}function l(e){return!!e&&"object"==typeof e&&(!0===e[r]||"number"==typeof e.numRows&&Array.isArray(e.schema?.fields)&&Array.isArray(e.data?.children)&&"function"==typeof e.get&&"function"==typeof e.getChild)}},90405(e,t,i){i.d(t,{D:()=>a,l:()=>n});var r=i(85638);function n(e){return!!e&&(Array.isArray(e)&&(e=e[0]),Array.isArray(e?.extensions))}function a(e){let t;return(0,r.v)(e,"null loader"),(0,r.v)(n(e),"invalid loader"),Array.isArray(e)&&(t=e[1],e={...e=e[0],options:{...e.options,...t}}),(e?.parseTextSync||e?.parseText)&&(e.text=!0),e.text||(e.binary=!0),e}},8480(e,t,i){i.d(t,{a5:()=>g,K2:()=>p,ih:()=>_,b3:()=>d,pp:()=>h});var r=i(13601),n=i(20903),a=i(18553),s=i(58345),o=i(40818);let l={searchParams:void 0,core:{baseUrl:void 0,fetch:null,mimeType:void 0,fallbackMimeType:void 0,ignoreRegisteredLoaders:void 0,nothrow:!1,shape:void 0,log:a.Rm,useLocalLibraries:!1,subloaders:void 0,CDN:"https://unpkg.com/@loaders.gl",worker:!0,workerThreshold:.1,workerInBatches:void 0,maxConcurrency:3,maxMobileConcurrency:1,reuseWorkers:o.Bd,_nodeWorkers:!1,_workerType:"",batchSize:"auto",batchMaxRowsPerSecond:0,metadata:!1,transforms:[]}},u={baseUri:"core.baseUrl",baseUrl:"core.baseUrl",fetch:"core.fetch",mimeType:"core.mimeType",fallbackMimeType:"core.fallbackMimeType",ignoreRegisteredLoaders:"core.ignoreRegisteredLoaders",nothrow:"core.nothrow",log:"core.log",useLocalLibraries:"core.useLocalLibraries",CDN:"core.CDN",worker:"core.worker",workerThreshold:"core.workerThreshold",workerTransferBufferCopy:"core.workerTransferBufferCopy",maxConcurrency:"core.maxConcurrency",maxMobileConcurrency:"core.maxMobileConcurrency",reuseWorkers:"core.reuseWorkers",_nodeWorkers:"core._nodeWorkers",_workerType:"core._workerType",_worker:"core._workerType",shape:"core.shape",batchSize:"core.batchSize",batchDebounceMs:"(removed; use core.batchMaxRowsPerSecond)",metadata:"core.metadata",transforms:"core.transforms",throws:"nothrow",dataType:"(no longer used)",uri:"core.baseUrl",method:"core.fetch.method",headers:"core.fetch.headers",body:"core.fetch.body",mode:"core.fetch.mode",credentials:"core.fetch.credentials",cache:"core.fetch.cache",redirect:"core.fetch.redirect",referrer:"core.fetch.referrer",referrerPolicy:"core.fetch.referrerPolicy",integrity:"core.fetch.integrity",keepalive:"core.fetch.keepalive",signal:"core.fetch.signal"};var f=i(75583),c=i(28071);function d(e,t){let i=t?.searchParams;if(!i||0===Object.keys(i).length||/^(?:data|blob):/i.test(e))return e;let r=e.indexOf("#"),n=r>=0?e.slice(r):"",a=r>=0?e.slice(0,r):e,s=a.indexOf("?"),o=s>=0?a.slice(0,s):a,l=s>=0?a.slice(s+1):"",u=new URLSearchParams(l),f=new URLSearchParams;for(let[e,t]of Object.entries(i))u.has(e)||f.set(e,String(t));let c=f.toString();return`${o}${s>=0?`?${l}`:""}${c?`${s>=0?"&":"?"}${c}`:""}${n}`}function p(){globalThis.loaders=globalThis.loaders||{};let{loaders:e}=globalThis;return e._state||(e._state={}),e._state}function h(){var e;let t,i=p();return i.globalOptions=i.globalOptions||{...l,core:{...l.core}},t={...e=i.globalOptions},e.core&&(t.core={...e.core}),t}function _(e){let t=p(),i=h();m(e,[]),b(e),y(i,e),t.globalOptions=i,(0,r.Qz)(e.modules)}function g(e,t,i,r){var o,l,u,d,p;let _,g,v;m(e,i=Array.isArray(i=i||[])?i:[i]),b(e);let w=(o=t,l=e,u=r,g={..._=o.options||{}},_.core&&(g.core={..._.core}),(v=o.defaultShape&&(0,f.g3)(o))&&(g[v]={..._[v],shape:o.defaultShape}),y(g,h()),y(g,l),function(e,t,i){let r=e.core?.shape;if(void 0===r)return;let a=(0,f.g3)(i);if(!a)return;let s=i.options?.[a];if(!(0,n.aC)(s)||!("shape"in s))return;let o=h()[a];if((0,n.aC)(o)&&"shape"in o)return;let l=t[a];if((0,n.aC)(l)&&"shape"in l)return;let u=e[a];e[a]={...(0,n.aC)(u)?u:{},shape:r}}(g,l,o),g.core?.log===null&&(g.core={...g.core,log:(0,a.Wd)(g)}),d=g,(p=u)&&d.core?.baseUrl===void 0&&(d.core||={},d.core.baseUrl=s.pD((0,c.S3)(p))),g);return b(w),w}function m(e,t){for(let i of(v(e,null,l,u,t),t)){let r=e&&e[i.id]||{},n=i.options&&i.options[i.id]||{},a=i.deprecatedOptions&&i.deprecatedOptions[i.id]||{};v(r,i.id,n,a,t)}}function b(e){let t=e.core?.workerThreshold;if(void 0!==t&&(!Number.isFinite(t)||t<0||t>1))throw Error("core.workerThreshold must be a finite number between 0 and 1")}function v(e,t,i,r,s){let o=t||"Top level",l=t?`${t}.`:"";for(let u in e){let f=!t&&(0,n.Gv)(e[u]),c=!t&&["signal","onProgress"].includes(u),d="workerUrl"===u&&t;if(!(u in i)&&!c&&!d){if(u in r)a.Rm.level>0&&a.Rm.warn(`${o} loader option '${l}${u}' no longer supported, use '${r[u]}'`)();else if(!f&&a.Rm.level>0){let e=function(e,t){let i=e.toLowerCase(),r="";for(let n of t)for(let t in n.options){if(e===t)return`Did you mean '${n.id}.${t}'?`;let a=t.toLowerCase();(i.startsWith(a)||a.startsWith(i))&&(r=r||`Did you mean '${n.id}.${t}'?`)}return r}(u,s);a.Rm.warn(`${o} loader option '${l}${u}' not recognized. ${e}`)()}}}}function y(e,t){for(let i in t)if(i in t){let r=t[i];(0,n.aC)(r)&&(0,n.aC)(e[i])?e[i]={...e[i],...t[i]}:e[i]=t[i]}}},42221(e,t,i){i.d(t,{JQ:()=>a,OA:()=>s,d_:()=>o});let r=/^data:([-\w.]+\/[-\w.+]+)(;|,)/,n=/^([-\w.]+\/[-\w.+]+)/;function a(e,t){return e.toLowerCase()===t.toLowerCase()}function s(e){let t=n.exec(e);return t?t[1]:e}function o(e){let t=r.exec(e);return t?t[1]:""}},72548(e,t,i){i.d(t,{Al:()=>s,_E:()=>l,z4:()=>o});var r=i(20903),n=i(42221),a=i(28071);function s(e){return(0,r.Sv)(e)?e.url:(0,r.qf)(e)?("name"in e?e.name:"")||"":"string"==typeof e?e:""}function o(e){if((0,r.Sv)(e)){let t=e.headers.get("content-type")||"",i=(0,a.S3)(e.url);return(0,n.OA)(t)||(0,n.d_)(i)}return(0,r.qf)(e)?e.type||"":"string"==typeof e?(0,n.d_)(e):""}function l(e){return(0,r.Sv)(e)?e.headers["content-length"]||-1:(0,r.qf)(e)?e.size:"string"==typeof e?e.length:e instanceof ArrayBuffer||ArrayBuffer.isView(e)?e.byteLength:-1}},41312(e,t,i){i.d(t,{Mz:()=>l,wv:()=>o});var r=i(20903),n=i(41708),a=i(72548),s=i(28071);async function o(e){if((0,r.Sv)(e))return e;let t={},i=(0,a._E)(e);i>=0&&(t["content-length"]=String(i));let n=(0,a.Al)(e),s=(0,a.z4)(e);s&&(t["content-type"]=s);let o=await f(e);o&&(t["x-first-bytes"]=o),"string"==typeof e&&(e=new TextEncoder().encode(e));let l=new Response(e,{headers:t});return Object.defineProperty(l,"url",{value:n}),l}async function l(e){if(!e.ok)throw await u(e)}async function u(e){let t=(0,s.E1)(e.url),i=`Failed to fetch resource (${e.status}) ${e.statusText}: ${t}`;i=i.length>100?`${i.slice(0,100)}...`:i;let r={reason:e.statusText,url:e.url,response:e};try{let t=e.headers.get("Content-Type");r.reason=!e.bodyUsed&&t?.includes("application/json")?await e.json():await e.text()}catch(e){}return new n.f(i,r)}async function f(e){if("string"==typeof e)return`data:,${e.slice(0,5)}`;if(e instanceof Blob){let t=e.slice(0,5);return await new Promise(e=>{let i=new FileReader;i.onload=t=>e(t?.target?.result),i.readAsDataURL(t)})}if(e instanceof ArrayBuffer){let t=function(e){let t=new Uint8Array(e),i=[];for(let e=0;e<t.length;e+=12288)i.push(btoa(String.fromCharCode(...t.subarray(e,e+12288))));return i.join("")}(e.slice(0,5));return`data:base64,${t}`}return null}},28071(e,t,i){i.d(t,{E1:()=>s,S3:()=>a,by:()=>n});let r=/\?.*/;function n(e){let t=e.match(r);return t&&t[0]}function a(e){return e.replace(r,"")}function s(e){if(e.length<50)return e;let t=e.slice(e.length-15),i=e.substr(0,32);return`${i}...${t}`}},26358(e,t,i){function r(e,t,i){if(i=i||e.byteLength,e.byteLength<i||t.byteLength<i)return!1;let r=new Uint8Array(e),n=new Uint8Array(t);for(let e=0;e<r.length;++e)if(r[e]!==n[e])return!1;return!0}function n(...e){var t=e;let i=t.map(e=>e instanceof ArrayBuffer?new Uint8Array(e):e),r=new Uint8Array(i.reduce((e,t)=>e+t.byteLength,0)),a=0;for(let e of i)r.set(e,a),a+=e.byteLength;return r.buffer}i.d(t,{AQ:()=>n,YV:()=>r})},33631(e,t,i){i.d(t,{XA:()=>a,Q_:()=>l,Pe:()=>n,W$:()=>s});var r=i(20903);function n(e){return e&&"object"==typeof e&&e.isBuffer}function a(e){if(n(e)||e instanceof ArrayBuffer)return e;if((0,r.L8)(e))return o(e);if(ArrayBuffer.isView(e)){let t=e.buffer;return 0===e.byteOffset&&e.byteLength===e.buffer.byteLength?t:t.slice(e.byteOffset,e.byteOffset+e.byteLength)}if("string"==typeof e)return new TextEncoder().encode(e).buffer;if(e&&"object"==typeof e&&e._toArrayBuffer)return e._toArrayBuffer();throw Error("toArrayBuffer")}function s(e){if(e instanceof ArrayBuffer)return e;if((0,r.L8)(e))return o(e);let{buffer:t,byteOffset:i,byteLength:n}=e;return t instanceof ArrayBuffer&&0===i&&n===t.byteLength?t:o(t,i,n)}function o(e,t=0,i=e.byteLength-t){let r=new Uint8Array(e,t,i),n=new Uint8Array(r.length);return n.set(r),n.buffer}function l(e){return ArrayBuffer.isView(e)?e:new Uint8Array(e)}},85638(e,t,i){i.d(t,{v:()=>r});function r(e,t){if(!e)throw Error(t||"loader assertion failed.")}},40818(e,t,i){i.d(t,{Al:()=>o,Bd:()=>l,Sf:()=>s,bg:()=>n,x:()=>a,xD:()=>u});let r={self:"u">typeof self&&self,window:"u">typeof window&&window,global:"u">typeof global&&global,document:"u">typeof document&&document},n=r.self||r.window||r.global||{},a=r.window||r.self||r.global||{},s=r.global||r.self||r.window||{},o=r.document||{},l=!!("object"!=typeof process||"[object process]"!==String(process)||process.browser),u="function"==typeof importScripts,f="u">typeof process&&process.version&&/v([0-9]*)/.exec(process.version);f&&parseFloat(f[1])},42080(e,t,i){i.d(t,{Pb:()=>s,cy:()=>a,jJ:()=>n});var r=i(26358);async function n(e,t){var i,r;let n="function"==typeof(i=e)[Symbol.asyncIterator]?i[Symbol.asyncIterator]():"function"==typeof i[Symbol.iterator]?(r=i[Symbol.iterator](),{next:e=>Promise.resolve(r.next(e)),return:e=>"function"==typeof r.return?Promise.resolve(r.return(e)):Promise.resolve({done:!0,value:e}),throw:e=>"function"==typeof r.throw?Promise.resolve(r.throw(e)):Promise.reject(e)}):i;for(;;){let{done:e,value:i}=await n.next();if(e){n.return&&n.return();return}if(t(i))return}}async function a(e){let t=[];for await(let i of e)t.push(o(i));return(0,r.AQ)(...t)}async function*s(e){for await(let t of e)yield o(t)}function o(e){if(e instanceof ArrayBuffer)return e;if(ArrayBuffer.isView(e)){let{buffer:t,byteOffset:i,byteLength:r}=e;return l(t,i,r)}return l(e)}function l(e,t=0,i=e.byteLength-t){let r=new Uint8Array(e,t,i),n=new Uint8Array(r.length);return n.set(r),n.buffer}},20903(e,t,i){i.d(t,{B1:()=>s,Gv:()=>r,H1:()=>p,L8:()=>a,PJ:()=>h,Sv:()=>c,Td:()=>u,Vv:()=>f,aC:()=>n,qf:()=>d,xZ:()=>l,yL:()=>o});let r=e=>null!==e&&"object"==typeof e,n=e=>r(e)&&e.constructor===({}).constructor,a=e=>"u">typeof SharedArrayBuffer&&e instanceof SharedArrayBuffer,s=e=>r(e)&&"number"==typeof e.byteLength&&"function"==typeof e.slice,o=e=>r(e)&&"then"in e&&"function"==typeof e.then,l=e=>!!e&&"function"==typeof e[Symbol.iterator],u=e=>!!e&&"function"==typeof e[Symbol.asyncIterator],f=e=>!!e&&"function"==typeof e.next,c=e=>"u">typeof Response&&e instanceof Response||r(e)&&"function"==typeof e.arrayBuffer&&"function"==typeof e.text&&"function"==typeof e.json,d=e=>"u">typeof Blob&&e instanceof Blob,p=e=>{let t,i;return t=e,"u">typeof ReadableStream&&t instanceof ReadableStream||r(t)&&"function"==typeof t.tee&&"function"==typeof t.cancel&&"function"==typeof t.getReader||r(i=e)&&"function"==typeof i.read&&"function"==typeof i.pipe&&"boolean"==typeof i.readable},h=e=>{let t,i;return r(t=e)&&"function"==typeof t.abort&&"function"==typeof t.getWriter||r(i=e)&&"function"==typeof i.end&&"function"==typeof i.write&&"boolean"==typeof i.writable}},18553(e,t,i){let r;i.d(t,{Rm:()=>o,Wd:()=>c,sq:()=>l});var n=i(6431);let a="5.0.3",s=a[0]>="0"&&a[0]<="9"?`v${a}`:"",o=(r=new n.tG({id:"loaders.gl"}),globalThis.loaders||={},globalThis.loaders.log=r,globalThis.loaders.version=s,globalThis.probe||={},globalThis.probe.loaders=r,r);class l{log(){return u}info(){return u}once(){return u}warn(){return u}error(){return u}}function u(){}let f=new l;function c(e){let t=e?.core?.log;return null===t?f:t||o}},13601(e,t,i){i.d(t,{Qz:()=>r});function r(e){globalThis.loaders||={},globalThis.loaders.modules||={},Object.assign(globalThis.loaders.modules,e)}},51925(e,t,i){i.d(t,{l:()=>n});var r=i(20903);function n(e,t){return function e(t,i,n=0){if(n>3)return i;let a={...t};for(let[t,s]of Object.entries(i))(0,r.aC)(s)?a[t]=e(a[t]||{},i[t],n+1):a[t]=i[t];return a}(e||{},t)}},92537(e,t,i){i.d(t,{Qj:()=>a,o1:()=>o,yc:()=>s});let r="",n={};function a(e){r=e}function s(){return r}function o(e){for(let t in n)if(e.startsWith(t)){let i=n[t];e=e.replace(t,i)}return e.startsWith("http://")||e.startsWith("https://")||(e=`${r}${e}`),e}},58345(e,t,i){function r(e){let t=e?e.lastIndexOf("/"):-1;return t>=0?e.substr(t+1):e}function n(e){let t=e?e.lastIndexOf("/"):-1;return t>=0?e.substr(0,t):""}i.d(t,{iW:()=>r,pD:()=>n})},66290(e,t,i){function r(e,t=[]){return e.every(s)?e:e.map((e,i)=>{let r;if(s(e))return e;let n=t.find(t=>t.type===e?.type);if(!n)throw Error(`No authentication class registered for credential at index ${i}.`);try{r=new n(e)}catch{throw Error(`Invalid authentication configuration at index ${i}.`)}if(!s(r))throw Error(`Authentication class returned an invalid credential at index ${i}.`);return r})}function n(e){if(!e.core?.credentials?.length)return e;let t=r(e.core.credentials,e.core.authentications);return t===e.core.credentials?e:{...e,core:{...e.core,credentials:t}}}async function a(e,t,i){if(!i.core?.credentials?.length||i.core.credentials.every(s))return i;let r=await e?.getAuthentications?.(t,i);return r?.length?n({...i,core:{...i.core,authentications:[...i.core?.authentications||[],...r]}}):n(i)}function s(e){return!!e&&"object"==typeof e&&"string"==typeof e.id&&!!Array.isArray(e.origins)&&("request"===e.type?"function"==typeof e.authenticate:("header"===e.type||"query-parameter"===e.type)&&"string"==typeof e.name&&("string"==typeof e.token||"function"==typeof e.token)&&Array.isArray(e.refreshStatusCodes))}i.d(t,{Bv:()=>n,M8:()=>a,z8:()=>r})},42(e,t,i){i.d(t,{Kt:()=>o,Wm:()=>s});var r=i(66290);let n=Symbol("loaders.gl.authenticated-fetch"),a=new WeakMap;function s(e){let t=e.fetch||((e,t)=>fetch(e,t)),i=t[n],a=new Map(i?.credentialResolutions),s=(0,r.z8)(e.credentials.map(e=>a.get(e)||e),e.authentications);if(e.credentials.forEach((e,t)=>{a.set(e,s[t])}),!e.fetchOptions&&(!s.length||i?.credentials.length===s.length&&s.every((e,t)=>e===i.credentials[t])))return t;let o=i?.fetch||t,f=i?[...new Set([...s,...i.credentials])]:s,h=l(i?.fetchOptions||{},e.fetchOptions),g=f.filter(e=>"request"!==e.type),m=f.filter(e=>"request"===e.type);for(let e of m)c(e.origins);let b=async(e,t={})=>{if(t=l(h,t),t.signal?.throwIfAborted(),!f.length)return o(e,t);let i=function(e){try{let t=new URL(e);return["http:","https:"].includes(t.protocol)?t:null}catch{return null}}(e),r=i?await d(i,t,g):{url:e,options:t,credentials:[]},n=await u(r,m,"request"),a=await o(n.url,n.options),s=[];for(let i of r.credentials){let{credential:r}=i;"function"==typeof r.token&&(_(t)||r.canReplayRequest?.(e,t))&&(_(n.options)||r.canReplayRequest?.(n.url,n.options))&&(r.refreshStatusCodes.includes(a.status)||await r.shouldRefresh?.(a))&&s.push(i)}let c=_(t)&&_(n.options)&&n.credentials.some(e=>e.refreshStatusCodes?.includes(a.status));if(!s.length&&!c)return a;t.signal?.throwIfAborted();let b=new Map;if(await Promise.all(s.map(async({credential:t})=>{let i=await p(t,e,a);i&&b.set(t,i)})),!b.size&&!c)return a;await a.body?.cancel().catch(()=>{}),t.signal?.throwIfAborted();let v=i?await d(i,t,g,b,r.credentials):{url:e,options:t},y=await u(v,m,"retry",a);return o(y.url,y.options)};return Object.defineProperty(b,n,{value:{fetch:o,credentials:f,credentialResolutions:a,fetchOptions:h}}),b}function o(e={}){let t,i=e.core?.fetch;t="function"==typeof i?i:(e,t)=>fetch(e,t);let r="object"==typeof i&&i?i:void 0;return s({fetch:t,fetchOptions:e.signal?{...r,signal:e.signal}:r,credentials:e.core?.credentials||[],authentications:e.core?.authentications})}function l(e,t){let i={...e,...t};if(e.headers||t?.headers){let r=new Headers(e.headers);new Headers(t?.headers).forEach((e,t)=>r.set(t,e)),i.headers=r}return i}async function u(e,t,i,r){let n=[],a=e.options.signal;for(let s of t){let t=f(e.url);if(!t||!c(s.origins).includes(t))continue;a?.throwIfAborted();let o=await s.authenticate({url:e.url,options:{...e.options,headers:new Headers(e.options.headers)},reason:i,response:r?{status:r.status,headers:new Headers(r.headers)}:void 0});if(!o||"string"!=typeof o.url||!o.options||"object"!=typeof o.options)throw Error("Authentication callback returned an invalid request.");e={url:o.url,options:{...o.options,...a?{signal:a}:{}}},n.push(s)}return a?.throwIfAborted(),{...e,credentials:n}}function f(e){try{let t=new URL(e);if(!t.host||t.username||t.password)return null;return"null"!==t.origin?t.origin:`${t.protocol}//${t.host}`}catch{return null}}function c(e){if(!e.length)throw Error("Request authentication requires at least one exact origin.");return e.map(e=>{let t,i=f(e);try{t=new URL(e)}catch{throw Error("Invalid request authentication origin.")}if(!i||t.pathname&&"/"!==t.pathname||t.search||t.hash)throw Error("Invalid request authentication origin.");return i})}async function d(e,t,i,r=new Map,n=[]){let a=new URL(e),s=new Headers(t.headers),o=[],l=new Map(n.map(({credential:e,token:t})=>[e,t]));for(let t of i){if(!t.origins.includes(a.origin))continue;let i=r.get(t),n=l.get(t),u="query-parameter"===t.type&&void 0!==n,f="header"===t.type&&void 0!==n;if("query-parameter"===t.type&&a.searchParams.has(t.name)&&!u||"header"===t.type&&s.has(t.name)&&!f)continue;let c=i??n??await h(t.token,{url:e.toString(),reason:"request"});c&&("query-parameter"===t.type?a.searchParams.set(t.name,c):s.set(t.name,`${t.prefix||""}${c}`),o.push({credential:t,token:c}))}return{url:a.toString(),options:{...t,headers:s},credentials:o}}async function p(e,t,i){let r=a.get(e);if(r)return r;let n=Promise.resolve((0,e.token)({url:t,reason:"refresh",response:{status:i.status,headers:i.headers}})).finally(()=>a.delete(e));return a.set(e,n),n}async function h(e,t){return"function"==typeof e?e(t):e}function _(e){return!!["GET","HEAD","OPTIONS","PUT","DELETE"].includes((e.method||"GET").toUpperCase())&&!(e.body&&"u">typeof ReadableStream&&e.body instanceof ReadableStream)}},86964(e,t,i){i.d(t,{FR:()=>f,L6:()=>l,ZT:()=>o,gm:()=>u,sA:()=>s});var r=i(18553),n=i(73891),a=i(18782);function s(e,t){var i;let r=t?.[e.id]?.workerUrl;if(t?.core?.worker===!1||!(e.worker||e.loadWorker||r)||t?.core?.credentials?.some(e=>"request"===e.type||"token"in e&&"function"==typeof e.token)||"shapefile"===e.id&&"function"==typeof t?.core?.fetch)return!1;let s=h(t),o=s._nodeWorkers;return(!!n.Bd||!!o)&&("csv"!==e.id||(i=t,(i?.csv?.shape??i?.core?.shape)==="arrow"))&&!!(0,a.$r)(e,s)}function o(e,t){let i=t?.parquet;return("parquet"!==e.id||"function"!=typeof i?.keyRetriever)&&!!(e.workerInBatches&&s(e,t)&&(0,a.Ec)(e,h(t)))}function l(e,t,i,r,n=e){if(!s(e,i))return!1;if(i?.core?.worker!=="auto"||!n.getWorkerEstimate)return!0;try{let e=n.getWorkerEstimate(t,i,r);if(void 0===e||!Number.isFinite(e)||e<0||e>1)return!0;return e>=(i.core?.workerThreshold??.1)}catch{return!0}}async function u(e,t,i,r,n,s){let o=s||c(i)||r?.signal,l=await (0,a.dS)(e,t,{...h(i,e),signal:o,onProgress:i?.onProgress||r?.reportProgress},{process:async(t,a,s,o)=>{if(!n)throw Error("Worker not set up to parse on main thread");let{_loaderIds:l,_loaderIsArray:u,...f}=o||{},c=r||o||s?.signal?{...r,...f,signal:s?.signal??r?.signal}:void 0;return await d(n,t,a,c,p(e,l,u,r,i))}},_(r));return"function"==typeof e.deserializeWorkerResult?e.deserializeWorkerResult(l,i,r):l}async function*f(e,t,i,r,n,s){let o=s||c(i)||r?.signal;for await(let s of(0,a.AO)(e,t,{...h(i,e),signal:o,onProgress:i?.onProgress||r?.reportProgress},{process:async(t,a,s,o)=>{if(!n)throw Error("Worker not set up to parse on main thread");let{_loaderIds:l,_loaderIsArray:u,...f}=o||{},c=r||o||s?.signal?{...r,...f,signal:s?.signal??r?.signal}:void 0;return await d(n,t,a,c,p(e,l,u,r,i))}},_(r)))yield e.deserializeWorkerBatch?e.deserializeWorkerBatch(s,i,r):s}function c(e){if(e?.signal)return e.signal;let t=e?.parquet?.signal;if("u">typeof AbortSignal&&t instanceof AbortSignal)return t}function d(e,t,i,r,n){return!n&&e.length<=2?e(t,i):e(t,n,i,r)}function p(e,t,i,r,n){if(!t)return;let a=new Map,s=new Set;for(let t of[e,...r?.loaders||[]])!function e(t){if(!s.has(t))for(let[i,r]of(s.add(t),a.set(t.id,t),Object.entries(t.subloaders||{}))){let t=n?.core?.subloaders?.[i]||r;e(t),a.set(r.id,t)}}(t);let o=t.map(e=>{let t=a.get(e);if(!t)throw Error(`Worker requested unknown loader "${e}". Declare it in loader.subloaders or pass it in context.loaders.`);return t});return i?o:o[0]}function h(e={},t){var i;let n=t?.serializeWorkerOptions?.(e)||e,a={...n,signal:void 0,onProgress:void 0,...n.core?{core:{...n.core,authentications:void 0,log:null===(i=n.core.log)||i instanceof r.sq?null:void 0}}:{}},s=JSON.parse(JSON.stringify(a,(e,t)=>"u">typeof Headers&&t instanceof Headers?Object.fromEntries(t.entries()):"u">typeof AbortSignal&&t instanceof AbortSignal?void 0:"bigint"==typeof t?null:t));return function e(t,i){if(i&&"object"==typeof i)for(let r of Object.keys(i)){let n=t?.[r];"bigint"==typeof n?i[r]=n:e(n,i[r])}}(a,s),s.core?.worker==="auto"&&(s.core.worker=!0),t&&(s._workerLoaderId=t.id),{...s,...s.core,parserOptions:s}}function _(e){if(!e)return{};let{fetch:t,loaders:i,coreApi:r,signal:n,reportProgress:a,_parse:s,_parseSync:o,_parseInBatches:l,...u}=e;return JSON.parse(JSON.stringify(u))}},25389(e,t,i){i.d(t,{v:()=>r});function r(e,t){if(!e)throw Error(t||"loaders.gl assertion failed.")}},73891(e,t,i){i.d(t,{Bd:()=>n,Fr:()=>a});let r={self:"u">typeof self&&self,window:"u">typeof window&&window,global:"u">typeof global&&global,document:"u">typeof document&&document};r.self||r.window||r.global,r.window||r.self||r.global,r.global||r.self||r.window,r.document;let n="object"!=typeof process||"[object process]"!==String(process)||process.browser,a="u">typeof window&&void 0!==window.orientation,s="u">typeof process&&process.version&&/v([0-9]*)/.exec(process.version);s&&parseFloat(s[1])},18782(e,t,i){i.d(t,{dS:()=>m,$r:()=>_,Ec:()=>g,AO:()=>v});var r=i(30331),n=i(18553),a=i(25389),s=i(73891);let o=new Set;function l(e,t={}){let i=s.Bd?e.workerFile||`${e.id}-worker.js`:e.workerNode||`${e.id}-worker-node.js`,r=u(e,t),n=t._workerType||t?.core?._workerType;if(!r&&"test"===n)if(s.Bd)r=`modules/${e.module}/dist/${i}`;else{let t="core"===e.module&&e.workerNode?.startsWith("worker-utils/")?"worker-utils/workers":"workers",i=e.workerSourceNode||`${t}/${e.id}-worker-node.ts`;r=`modules/${e.module}/src/${i}`}return r||null}function u(e,t={}){return(t[e.id]||{}).workerUrl||("compression"===e.id?t.workerUrl:null)||null}function f(e,t={}){let i=l(e,t),r="string"==typeof e.worker?e.worker:null,u=i||r||function(e,t=!1){let i=s.Bd?e.workerFile||`${e.id}-worker.js`:e.workerNode||`${e.id}-worker-node.js`,r=e.version;"latest"===r&&(r="latest");let a=r?`@${r}`:"",l=`https://unpkg.com/@loaders.gl/${e.module}${a}/dist/${i}`;return t&&function(e,t){if("latest"!==e.version)return;let i=`${e.module}:${e.id}`;o.has(i)||(o.add(i),n.Rm.warn(`loaders.gl: ${e.name} loader worker version is "latest" because __VERSION__ was not injected. Fetching ${t} from CDN.`)())}(e,l),l}(e,!0);return(0,a.v)(u),u}function c(e){return!!e&&!!(e instanceof ArrayBuffer||"u">typeof MessagePort&&e instanceof MessagePort||"u">typeof ImageBitmap&&e instanceof ImageBitmap||"u">typeof OffscreenCanvas&&e instanceof OffscreenCanvas)}let d=new WeakMap,p=new Set,h=new Map;function _(e,t={}){return!!((s.Bd?"u">typeof Worker:!!t._nodeWorkers)&&t.worker&&(e.worker||e.loadWorker||u(e,t)))}function g(e,t={}){return!!_(e,t)&&(void 0!==t.workerInBatches?t.workerInBatches:!!(e.workerInBatches&&!u(e,t)))}async function m(e,t,i={},r={},n={}){let a=new AbortController,s=i.signal?AbortSignal.any([i.signal,a.signal]):a.signal,o=x(e,{...i,signal:s},r,n);o.catch(()=>{});try{let e=t instanceof Promise?await b(t,s):t,r=await o;return(await r.handle.runTask({value:e},{...y(i),options:w(i)})).value}catch(e){throw a.abort(e),e}finally{let e=await o.catch(()=>void 0);await e?.close()}}async function b(e,t){let i;try{let r=new Promise((e,r)=>{i=()=>r(t.reason),t.addEventListener("abort",i,{once:!0}),t.aborted&&i()});return await Promise.race([e,r])}finally{t.removeEventListener("abort",i)}}async function*v(e,t,i={},r={},n={}){var a;let s,o,l,u=(s=Symbol.asyncIterator in(a=t)?a[Symbol.asyncIterator]():a[Symbol.iterator](),o=!1,{[Symbol.asyncIterator](){return this},async next(){if(o)return{done:!0,value:void 0};let e=await s.next();return e.done||o?(o=!0,{done:!0,value:void 0}):{done:!1,value:{value:e.value}}},return:async()=>(o||(o=!0,await s.return?.()),{done:!0,value:void 0})});try{for await(let t of(l=await x(e,i,r,n)).handle.runTaskInBatches(u,{...y(i),options:w(i)}))yield t.value}finally{let e=u.return?.();e?.catch(()=>{}),await l?.close()}}function y(e){return{execution:"worker",signal:e.signal,inputOwnership:e.inputOwnership??"transfer",outputOwnership:e.outputOwnership??"transfer",onProgress:e.onProgress?t=>e.onProgress?.({...t,phase:t.phase??"process",unit:t.unit??"items"}):void 0}}function w(e){let{signal:t,onProgress:i,parserOptions:r,...n}=e;return function e(t){if(null===t)return{};let i=Object.assign({},t);return Object.keys(i).forEach(r=>{null===t[r]||"object"!=typeof t[r]||ArrayBuffer.isView(t[r])||t[r]instanceof Array?"function"==typeof i[r]||i[r]instanceof RegExp?i[r]={}:i[r]=t[r]:i[r]=e(t[r])}),i}(r??n)}async function x(e,t,i,n){let a;t.signal?.throwIfAborted();let o=function(e,t){if(t.source||t.core?.source)throw Error("Inline legacy worker source is unsupported; use a TaskRunner worker URL or factory");let i=!l(e,t)&&s.Bd?e.loadWorker:void 0;return{id:`${e.module}:${e.id}`,initialize:e=>e,worker:{...i?{create:()=>i()??function(e){let t=new URL(e,globalThis.document?.baseURI??globalThis.location.href),i=t.href;if(/^https?:$/.test(t.protocol)&&t.origin!==globalThis.location.origin){let e=h.get(t.href);e||(e=URL.createObjectURL(new Blob([`import ${JSON.stringify(t.href)};`],{type:"application/javascript"})),h.set(t.href,e)),i=e}return new Worker(i,{type:"module"})}(f(e,t))}:{url:f(e,t)},capabilities:{atomic:!0,streaming:!0}}}}(e,t),u=d.get(e);u||(u={runner:new r.u({maxConcurrency:s.Fr?t.maxMobileConcurrency??1:t.maxConcurrency??3}),requests:0},d.set(e,u));let _=u,g=i.process?new MessageChannel:void 0,m=new AbortController,b=!1,v=()=>m.abort(t.signal?.reason);t.signal?.addEventListener("abort",v,{once:!0});let w=()=>{b=!0,t.signal?.removeEventListener("abort",v),m.abort(),g?.port1.close(),g?.port2.close()};g&&(g.port1.onmessage=async({data:e})=>{try{let t=await i.process(e.input,e.options,{signal:m.signal,throwIfAborted:()=>m.signal.throwIfAborted()},e.context);b||m.signal.aborted||g.port1.postMessage({identifier:e.identifier,value:t},function e(t,i=!0,r){let n=r||new Set;if(t){if(c(t))n.add(t);else if(c(t.buffer))n.add(t.buffer);else if(ArrayBuffer.isView(t));else if(i&&"object"==typeof t)for(let r in t)e(t[r],i,n)}return void 0===r?Array.from(n):[]}(t))}catch(t){if(b||m.signal.aborted)return;g.port1.postMessage({identifier:e.identifier,error:{name:t instanceof Error?t.name:"Error",message:t instanceof Error?t.message:String(t)}})}},g.port1.start()),_.requests++,p.add(_);let x=!1,E=()=>{!x&&(x=!0,_.requests--,_.requests||p.delete(_))};try{a=await _.runner.initializeTask(o,{context:structuredClone(n),...g?{port:g.port2}:{}},{...y(t),inputOwnership:"transfer"})}catch(e){throw E(),w(),e}return{handle:a,async close(){try{await a.close()}finally{w(),E()}}}}},27912(e,t,i){let r;i.d(t,{z:()=>s});var n=i(25389);let a=(r="5.0.3",globalThis._loadersgl_=globalThis._loadersgl_||{},globalThis._loadersgl_.version||=r,r);function s(e,t=a){(0,n.v)(e,"no worker provided");let i=e.version;return!!t&&!!i}},37916(e,t,i){i.d(t,{k:()=>S});var r=i(40818),n=i(18553);let a=/^data:image\/svg\+xml/;function s(e){if(!e)return!1;if(a.test(e))return!0;for(let t=e.indexOf(".svg");t>=0;t=e.indexOf(".svg",t+4)){let i=e[t+4];if(void 0===i||"?"===i||"#"===i)return!0}return!1}function o(e,t){if(s(t))throw Error("SVG cannot be parsed directly to imagebitmap");return new Blob([new Uint8Array(e)])}async function l(e,t){let i=function(e,t){if(s(t)){let t=new TextDecoder().decode(e);try{"function"==typeof unescape&&"function"==typeof encodeURIComponent&&(t=unescape(encodeURIComponent(t)))}catch(e){throw Error(e.message)}return`data:image/svg+xml;base64,${btoa(t)}`}return o(e,t)}(e,t),r=self.URL||self.webkitURL,n="string"!=typeof i&&r.createObjectURL(i);try{return await u(n||i)}finally{n&&r.revokeObjectURL(n)}}async function u(e){let t=new Image;return t.src=e,await new Promise((e,i)=>{try{t.onload=()=>e(t),t.onerror=e=>{let t=e instanceof Error?e.message:"error";i(Error(t))}}catch(e){i(e)}})}let f=!0;async function c(e,t,i){let r;r=s(i)?await l(e,i):o(e,i);let a=t&&t.imagebitmap;return await p(r,a,(0,n.Wd)(t))}async function d(e,t){let i=t&&t.imagebitmap;return await p(e,i,(0,n.Wd)(t))}async function p(e,t=null,i=(0,n.Wd)()){if((function(e){if(!e)return!0;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t))return!1;return!0}(t)||!f)&&(t=null),t)try{return await createImageBitmap(e,t)}catch(e){i.warn(String(e))(),f=!1}return await createImageBitmap(e)}var h=i(85638);function _(e){var t,i;let r,n,a,s,o=g(e);return((r=g(o)).byteLength>=33&&0x89504e47===r.getUint32(0,!1)&&0xd0a1a0a===r.getUint32(4,!1)&&13===r.getUint32(8,!1)&&0x49484452===r.getUint32(12,!1)?{mimeType:"image/png",width:r.getUint32(16,!1),height:r.getUint32(20,!1)}:null)||function(e){let t=g(e);if(!(t.byteLength>=3&&65496===t.getUint16(0,!1)&&255===t.getUint8(2)))return null;let{tableMarkers:i,sofMarkers:r}=function(){let e=new Set([65499,65476,65484,65501,65534]);for(let t=65504;t<65520;++t)e.add(t);return{tableMarkers:e,sofMarkers:new Set([65472,65473,65474,65475,65477,65478,65479,65481,65482,65483,65485,65486,65487,65502])}}(),n=2;for(;n+9<t.byteLength;){let e=t.getUint16(n,!1);if(r.has(e))return{mimeType:"image/jpeg",height:t.getUint16(n+5,!1),width:t.getUint16(n+7,!1)};if(!i.has(e))break;n+=2,n+=t.getUint16(n,!1)}return null}(o)||((n=g(o)).byteLength>=10&&0x47494638===n.getUint32(0,!1)?{mimeType:"image/gif",width:n.getUint16(6,!0),height:n.getUint16(8,!0)}:null)||((a=g(o)).byteLength>=14&&16973===a.getUint16(0,!1)&&a.getUint32(2,!0)===a.byteLength?{mimeType:"image/bmp",width:a.getUint32(18,!0),height:a.getUint32(22,!0)}:null)||((s=!function(e,t,i=0){let r=[...t].map(e=>e.charCodeAt(0));for(let t=0;t<r.length;++t)if(r[t]!==e[t+i])return!1;return!0}(i=new Uint8Array((t=o)instanceof DataView?t.buffer:t),"ftyp",4)||(96&i[8])==0?null:function(e){switch(String.fromCharCode(...e.slice(8,12)).replace("\0"," ").trim()){case"avif":case"avis":return{extension:"avif",mimeType:"image/avif"};default:return null}}(i))?{mimeType:s.mimeType,width:0,height:0}:null)}function g(e){if(e instanceof DataView)return e;if(ArrayBuffer.isView(e))return new DataView(e.buffer);if(e instanceof ArrayBuffer)return new DataView(e);throw Error("toDataView")}async function m(e,t){let{mimeType:i}=_(e)||{},r=globalThis.loaders?.parseImageNode;(0,h.v)(r);let n=globalThis.loaders?.createImageBitmapNode;if(!n)throw Error("Install '@loaders.gl/core/polyfills' to parse images under Node.js");return n(await r(e,i))}let b="@loaders.gl/images: ImageLoader requires browser ImageBitmap support. Use a browser with createImageBitmap support or load images under Node.js with @loaders.gl/core/polyfills.";async function v(e,t,i){w(t=t||{});let n=!!globalThis.loaders?.parseImageNode;if(!r.Bd||n)return await m(e,t);if("u"<typeof ImageBitmap||"function"!=typeof createImageBitmap)throw Error(b);return await c(e,t,i?.url)}async function y(e,t,i){w(t=t||{});let n=!!globalThis.loaders?.parseImageNode;if(!r.Bd||n||s(i?.url)||e.type.startsWith("image/svg+xml"))return await v(await e.arrayBuffer(),t,i);if("u"<typeof ImageBitmap||"function"!=typeof createImageBitmap)throw Error(b);return await d(e,t)}function w(e){let t=e.image?.type;if(t&&"imagebitmap"!==t)throw Error("@loaders.gl/images: ImageLoader only accepts options.image.type='imagebitmap'. Remove legacy image/data/auto values and call getImageData(image) if you need raw pixels.")}async function x(){let{ImageLoaderWithParser:e}=await i.e("88720").then(i.bind(i,75443));return e}let{preload:E,...A}={dataType:null,batchType:null,id:"image",module:"images",name:"Images",encoding:"image",format:"image",mimeTypes:["image/png","image/jpeg","image/gif","image/webp","image/avif","image/bmp","image/vnd.microsoft.icon","image/svg+xml"],extensions:["png","jpg","jpeg","gif","webp","bmp","ico","svg","avif"],tests:[e=>!!_(new DataView(e))],id:"imagebitmap",name:"ImageBitmap",format:"image-bitmap",version:"5.0.3",options:{image:{}},preload:x},S={...A,parse:v,parseBlob:y}},7066(e,t,i){i.d(t,{R:()=>y});var r=i(55861),n=i(64344),a=i(4090),s=i(8994),o=i(2116),l=i(90153);let u={"+X":0,"-X":1,"+Y":2,"-Y":3,"+Z":4,"-Z":5};function f(e){return e?Array.isArray(e)?e[0]??null:e:null}function c(e){if((0,l.x)(e))return(0,l.c)(e);if("object"==typeof e&&"width"in e&&"height"in e)return{width:e.width,height:e.height};throw Error("Unsupported mip-level data")}function d(e){let{textureFormat:t,format:i}=e;if(t&&i&&t!==i)throw Error(`Conflicting texture formats "${t}" and "${i}" provided for the same mip level`);return t??i}function p(e){let t=u[e];if(void 0===t)throw Error(`Invalid cube face: ${e}`);return t}function h(e){throw Error("setTexture1DData not supported in WebGL.")}function _(e,t,i,r){let n=Array.isArray(t)?t:[t],a=[];for(let t=0;t<n.length;t++){let s=n[t];if((0,l.x)(s))a.push({type:"external-image",image:s,z:e,mipLevel:t});else if("object"==typeof s&&null!==s&&"data"in s&&"width"in s&&"height"in s)a.push({type:"texture-data",data:s,textureFormat:d(s),z:e,mipLevel:t});else if(ArrayBuffer.isView(s)&&i)a.push({type:"texture-data",data:{data:s,width:Math.max(1,i.width>>t),height:Math.max(1,i.height>>t),...r?{format:r}:{}},textureFormat:r,z:e,mipLevel:t});else throw Error("Unsupported 2D mip-level payload")}return a}function g(e){let t=[];for(let i=0;i<e.length;i++)t.push(..._(i,e[i]));return t}function m(e){let t=[];for(let i=0;i<e.length;i++)t.push(..._(i,e[i]));return t}function b(e){let t=[];for(let[i,r]of Object.entries(e)){let e=p(i);t.push(..._(e,r))}return t}function v(e){let t=[];return e.forEach((e,i)=>{for(let[r,n]of Object.entries(e)){let e=6*i+p(r);t.push(..._(e,n))}}),t}class y{device;id;props;_texture=null;_sampler=null;_view=null;ready;isReady=!1;destroyed=!1;generation=0;updateTimestamp;resolveReady=()=>{};rejectReady=()=>{};get texture(){if(!this._texture)throw Error("Texture not initialized yet");return this._texture}get sampler(){if(!this._sampler)throw Error("Sampler not initialized yet");return this._sampler}get view(){if(!this._view)throw Error("View not initialized yet");return this._view}get[Symbol.toStringTag](){return"DynamicTexture"}toString(){let e=this._texture?.width??this.props.width??"?",t=this._texture?.height??this.props.height??"?";return`DynamicTexture:"${this.id}":${e}x${t}px:(${this.isReady?"ready":"loading..."})`}resolveTextureBinding(e){return this.isReady?this.texture:null}constructor(e,t){this.device=e;let i=(0,o.L)("dynamic-texture");this.props={...y.defaultProps,id:i,...t,data:null},this.id=this.props.id,this.ready=new Promise((e,t)=>{this.resolveReady=e,this.rejectReady=t}),this.updateTimestamp=this.device.incrementTimestamp(),this.initAsync(t)}async initAsync(e){try{let t=await this._loadAllData(e);this._checkNotDestroyed();let i=t.data?function(e){if(!e.data)return[];let t=e.width&&e.height?{width:e.width,height:e.height}:void 0,i="format"in e?e.format:void 0;switch(e.dimension){case"1d":return h(e.data);case"2d":return _(0,e.data,t,i);case"3d":return g(e.data);case"2d-array":return m(e.data);case"cube":return b(e.data);case"cube-array":return v(e.data);default:throw Error(`Unhandled dimension ${e.dimension}`)}}({...t,width:e.width,height:e.height,format:e.format}):[],a="format"in e&&void 0!==e.format,s="usage"in e&&void 0!==e.usage,o=(()=>{if(this.props.width&&this.props.height)return{width:this.props.width,height:this.props.height};let e=function(e){let{dimension:t,data:i}=e;if(!i)return null;switch(t){case"1d":{let e=f(i);if(!e)return null;let{width:t}=c(e);return{width:t,height:1}}case"2d":{if(ArrayBuffer.isView(i))return null;let e=f(i);return e?c(e):null}case"3d":case"2d-array":{if(!Array.isArray(i)||0===i.length)return null;let e=f(i[0]);return e?c(e):null}case"cube":{let e=Object.keys(i)[0]??null;if(!e)return null;let t=f(i[e]);return t?c(t):null}case"cube-array":{if(!Array.isArray(i)||0===i.length)return null;let e=i[0],t=Object.keys(e)[0]??null;if(!t)return null;let r=f(e[t]);return r?c(r):null}default:return null}}(t);return e||{width:this.props.width||1,height:this.props.height||1}})();if(!o||o.width<=0||o.height<=0)throw Error(`${this} size could not be determined or was zero`);let l=function(e,t,i,r){if(0===t.length)return{subresources:t,mipLevels:1,format:r.format,hasExplicitMipChain:!1};let n=new Map;for(let e of t){let t=n.get(e.z)??[];t.push(e),n.set(e.z,t)}let a=t.some(e=>e.mipLevel>0),s=r.format,o=1/0,l=[];for(let[t,r]of n){let n=[...r].sort((e,t)=>e.mipLevel-t.mipLevel),a=n[0];if(!a||0!==a.mipLevel)throw Error(`DynamicTexture: slice ${t} is missing mip level 0`);let u=x(e,a);if(u.width!==i.width||u.height!==i.height)throw Error(`DynamicTexture: slice ${t} base level dimensions ${u.width}x${u.height} do not match expected ${i.width}x${i.height}`);let f=w(a);if(f){if(s&&s!==f)throw Error(`DynamicTexture: slice ${t} base level format "${f}" does not match texture format "${s}"`);s=f}let c=s&&e.isTextureFormatCompressed(s)?function(e,t,i,r){let{blockWidth:n=1,blockHeight:a=1}=e.getTextureFormatInfo(r),s=1;for(let e=1;;e++){let r=Math.max(1,t>>e),o=Math.max(1,i>>e);if(r<n||o<a)break;s++}return s}(e,u.width,u.height,s):e.getMipLevelCount(u.width,u.height),d=0;for(let t=0;t<n.length;t++){let i=n[t];if(!i||i.mipLevel!==t||t>=c)break;let r=x(e,i),a=Math.max(1,u.width>>t),o=Math.max(1,u.height>>t);if(r.width!==a||r.height!==o)break;let f=w(i);if(f&&(s||(s=f),f!==s))break;d++,l.push(i)}o=Math.min(o,d)}let u=Number.isFinite(o)?Math.max(1,o):1;return{subresources:l.filter(e=>e.mipLevel<u),mipLevels:u,format:s,hasExplicitMipChain:a}}(this.device,i,o,{format:a?e.format:void 0}),u=l.format??this.props.format,d={...this.props,...o,format:u,mipLevels:1,data:void 0};this.device.isTextureFormatCompressed(u)&&!s&&(d.usage=r.g.SAMPLE|r.g.COPY_DST);let p=this.props.mipmaps&&!l.hasExplicitMipChain&&!this.device.isTextureFormatCompressed(u);if("webgpu"===this.device.type&&p){let e="3d"===this.props.dimension?r.g.SAMPLE|r.g.STORAGE|r.g.COPY_DST|r.g.COPY_SRC:r.g.SAMPLE|r.g.RENDER|r.g.COPY_DST|r.g.COPY_SRC;d.usage|=e}let y=this.device.getMipLevelCount(d.width,d.height),E=l.hasExplicitMipChain?l.mipLevels:"auto"===this.props.mipLevels?y:Math.max(1,Math.min(y,this.props.mipLevels??1)),A={...d,mipLevels:E};this._texture=this.device.createTexture(A),this._sampler=this.texture.sampler,this._view=this.texture.view,this._touchGeneration(),l.subresources.length&&this._setTextureSubresources(l.subresources),!this.props.mipmaps||l.hasExplicitMipChain||p||n.R.warn(`${this} skipping auto-generated mipmaps for compressed texture format`)(),p&&this.generateMipmaps(),this.isReady=!0,this.resolveReady(this.texture),n.R.info(1,`${this} created`)()}catch(t){let e=t instanceof Error?t:Error(String(t));this.rejectReady(e)}}destroy(){this._texture&&(this._texture.destroy(),this._texture=null,this._sampler=null,this._view=null),this.isReady=!1,this.destroyed=!0}generateMipmaps(){"webgl"===this.device.type?(this.texture.generateMipmapsWebGL(),this._touch()):"webgpu"===this.device.type?(this.device.generateMipmapsWebGPU(this.texture),this._touch()):n.R.warn(`${this} mipmaps not supported on ${this.device.type}`)}setSampler(e={}){this._checkReady();let t=e instanceof a.L?e:this.device.createSampler(e);this.texture.setSampler(t),this._sampler=t,this._touchGeneration()}async readBuffer(e={}){this.isReady||await this.ready;let t=e.width??this.texture.width,i=e.height??this.texture.height,r=e.depthOrArrayLayers??this.texture.depth,n=this.texture.computeMemoryLayout({width:t,height:i,depthOrArrayLayers:r}),a=this.device.createBuffer({byteLength:n.byteLength,usage:s.h.COPY_DST|s.h.MAP_READ});this.texture.readBuffer({...e,width:t,height:i,depthOrArrayLayers:r},a);let o=this.device.createFence();return await o.signaled,o.destroy(),a}async readAsync(e={}){this.isReady||await this.ready;let t=e.width??this.texture.width,i=e.height??this.texture.height,r=e.depthOrArrayLayers??this.texture.depth,n=this.texture.computeMemoryLayout({width:t,height:i,depthOrArrayLayers:r}),a=await this.readBuffer(e),s=await a.readAsync(0,n.byteLength);return a.destroy(),s.buffer instanceof ArrayBuffer?s.buffer:s.slice().buffer}resize(e){if(this._checkReady(),e.width===this.texture.width&&e.height===this.texture.height)return!1;let t=this.texture;return this._texture=t.clone(e),this._sampler=this.texture.sampler,this._view=this.texture.view,t.destroy(),this._touchGeneration(),n.R.info(`${this} resized`),!0}getCubeFaceIndex(e){let t=u[e];if(void 0===t)throw Error(`Invalid cube face: ${e}`);return t}getCubeArrayFaceIndex(e,t){return 6*e+this.getCubeFaceIndex(t)}setTexture1DData(e){if(this._checkReady(),"1d"!==this.texture.props.dimension)throw Error(`${this} is not 1d`);let t=h(e);this._setTextureSubresources(t)}setTexture2DData(e,t=0){if(this._checkReady(),"2d"!==this.texture.props.dimension)throw Error(`${this} is not 2d`);let i=_(t,e);this._setTextureSubresources(i)}setTexture3DData(e){if("3d"!==this.texture.props.dimension)throw Error(`${this} is not 3d`);let t=g(e);this._setTextureSubresources(t)}setTextureArrayData(e){if("2d-array"!==this.texture.props.dimension)throw Error(`${this} is not 2d-array`);let t=m(e);this._setTextureSubresources(t)}setTextureCubeData(e){if("cube"!==this.texture.props.dimension)throw Error(`${this} is not cube`);let t=b(e);this._setTextureSubresources(t)}setTextureCubeArrayData(e){if("cube-array"!==this.texture.props.dimension)throw Error(`${this} is not cube-array`);let t=v(e);this._setTextureSubresources(t)}_setTextureSubresources(e){for(let t of e){let{z:e,mipLevel:i}=t;switch(t.type){case"external-image":let{image:r,flipY:n}=t;this.texture.copyExternalImage({image:r,z:e,mipLevel:i,flipY:n});break;case"texture-data":let{data:a,textureFormat:s}=t;if(s&&s!==this.texture.format)throw Error(`${this} mip level ${i} uses format "${s}" but texture format is "${this.texture.format}"`);this.texture.writeData(a.data,{x:0,y:0,z:e,width:a.width,height:a.height,depthOrArrayLayers:1,mipLevel:i});break;default:throw Error("Unsupported 2D mip-level payload")}}e.length>0&&this._touch()}async _loadAllData(e){let t=await E(e.data);return{dimension:e.dimension??"2d",data:t??null}}_checkNotDestroyed(){this.destroyed&&n.R.warn(`${this} already destroyed`)}_checkReady(){this.isReady||n.R.warn(`${this} Cannot perform this operation before ready`)}_touch(){this.updateTimestamp=this.device.incrementTimestamp()}_touchGeneration(){this.generation++,this._touch()}static defaultProps={...r.g.defaultProps,dimension:"2d",data:null,mipmaps:!1}}function w(e){if("texture-data"===e.type)return e.textureFormat??d(e.data)}function x(e,t){switch(t.type){case"external-image":return e.getExternalImageSize(t.image);case"texture-data":return{width:t.data.width,height:t.data.height};default:throw Error("Unsupported texture subresource")}}async function E(e){if(Array.isArray(e=await e))return await Promise.all(e.map(E));if(e&&"object"==typeof e&&e.constructor===Object){let t=e,i=await Promise.all(Object.values(t).map(E)),r=Object.keys(t),n={};for(let e=0;e<r.length;e++)n[r[e]]=i[e];return n}return e}},34353(e,t,i){function r(e,t=!0){return e??t}function n(e=[0,0,0],t=!0){if(o(e)&&3===e.length)return e;let i=s(e,t)?255:1;return[e[0]/i,e[1]/i,e[2]/i]}function a(e,t=!0){let i=Number.isFinite(e[3]);if(o(e)&&4===e.length&&i)return e;let r=s(e,t)?255:1;return[e[0]/r,e[1]/r,e[2]/r,i?e[3]/r:1]}function s(e,t){return Array.isArray(e)?t:"BYTES_PER_ELEMENT"in e&&1===e.BYTES_PER_ELEMENT}function o(e){let t=Object.prototype.toString.call(e);return ArrayBuffer.isView(e)&&("[object Float16Array]"===t||"[object Float32Array]"===t||"[object Float64Array]"===t)}i.d(t,{eS:()=>r,jI:()=>a,sC:()=>n})},63702(e,t,i){i.d(t,{Wk:()=>a});let r=`\
out vec4 transform_output;
void main() {
  transform_output = vec4(0);
}`,n=`#version 300 es
${r}`;function a(e){let{input:t,inputChannels:i,output:r}=e||{};if(!t)return n;if(!i)throw Error("inputChannels");let a=function(e){switch(e){case 1:return"float";case 2:return"vec2";case 3:return"vec3";case 4:return"vec4";default:throw Error(`invalid channels: ${e}`)}}(i),s=function(e,t){switch(t){case 1:return`vec4(${e}, 0.0, 0.0, 1.0)`;case 2:return`vec4(${e}, 0.0, 1.0)`;case 3:return`vec4(${e}, 1.0)`;case 4:return e;default:throw Error(`invalid channels: ${t}`)}}(t,i);return`\
#version 300 es
in ${a} ${t};
out vec4 ${r};
void main() {
  ${r} = ${s};
}`}},94256(e,t,i){i.d(t,{q:()=>n});var r=i(34353);let n={props:{},uniforms:{},name:"picking",uniformTypes:{isActive:"f32",isAttribute:"f32",isHighlightActive:"f32",useByteColors:"f32",highlightedObjectColor:"vec3<f32>",highlightColor:"vec4<f32>"},defaultUniforms:{isActive:!1,isAttribute:!1,isHighlightActive:!1,useByteColors:!0,highlightedObjectColor:[0,0,0],highlightColor:[0,1,1,1]},vs:`\
layout(std140) uniform pickingUniforms {
  float isActive;
  float isAttribute;
  float isHighlightActive;
  float useByteColors;
  vec3 highlightedObjectColor;
  vec4 highlightColor;
} picking;

out vec4 picking_vRGBcolor_Avalid;

// Normalize unsigned byte color to 0-1 range
vec3 picking_normalizeColor(vec3 color) {
  return picking.useByteColors > 0.5 ? color / 255.0 : color;
}

// Normalize unsigned byte color to 0-1 range
vec4 picking_normalizeColor(vec4 color) {
  return picking.useByteColors > 0.5 ? color / 255.0 : color;
}

bool picking_isColorZero(vec3 color) {
  return dot(color, vec3(1.0)) < 0.00001;
}

bool picking_isColorValid(vec3 color) {
  return dot(color, vec3(1.0)) > 0.00001;
}

// Check if this vertex is highlighted 
bool isVertexHighlighted(vec3 vertexColor) {
  vec3 highlightedObjectColor = picking_normalizeColor(picking.highlightedObjectColor);
  return
    bool(picking.isHighlightActive) && picking_isColorZero(abs(vertexColor - highlightedObjectColor));
}

// Set the current picking color
void picking_setPickingColor(vec3 pickingColor) {
  pickingColor = picking_normalizeColor(pickingColor);

  if (bool(picking.isActive)) {
    // Use alpha as the validity flag. If pickingColor is [0, 0, 0] fragment is non-pickable
    picking_vRGBcolor_Avalid.a = float(picking_isColorValid(pickingColor));

    if (!bool(picking.isAttribute)) {
      // Stores the picking color so that the fragment shader can render it during picking
      picking_vRGBcolor_Avalid.rgb = pickingColor;
    }
  } else {
    // Do the comparison with selected item color in vertex shader as it should mean fewer compares
    picking_vRGBcolor_Avalid.a = float(isVertexHighlighted(pickingColor));
  }
}

void picking_setPickingAttribute(float value) {
  if (bool(picking.isAttribute)) {
    picking_vRGBcolor_Avalid.r = value;
  }
}

void picking_setPickingAttribute(vec2 value) {
  if (bool(picking.isAttribute)) {
    picking_vRGBcolor_Avalid.rg = value;
  }
}

void picking_setPickingAttribute(vec3 value) {
  if (bool(picking.isAttribute)) {
    picking_vRGBcolor_Avalid.rgb = value;
  }
}
`,fs:`\
layout(std140) uniform pickingUniforms {
  float isActive;
  float isAttribute;
  float isHighlightActive;
  float useByteColors;
  vec3 highlightedObjectColor;
  vec4 highlightColor;
} picking;

in vec4 picking_vRGBcolor_Avalid;

/*
 * Returns highlight color if this item is selected.
 */
vec4 picking_filterHighlightColor(vec4 color) {
  // If we are still picking, we don't highlight
  if (picking.isActive > 0.5) {
    return color;
  }

  bool selected = bool(picking_vRGBcolor_Avalid.a);

  if (selected) {
    // Blend in highlight color based on its alpha value
    float highLightAlpha = picking.highlightColor.a;
    float blendedAlpha = highLightAlpha + color.a * (1.0 - highLightAlpha);
    float highLightRatio = highLightAlpha / blendedAlpha;

    vec3 blendedRGB = mix(color.rgb, picking.highlightColor.rgb, highLightRatio);
    return vec4(blendedRGB, blendedAlpha);
  } else {
    return color;
  }
}

/*
 * Returns picking color if picking enabled else unmodified argument.
 */
vec4 picking_filterPickingColor(vec4 color) {
  if (bool(picking.isActive)) {
    if (picking_vRGBcolor_Avalid.a == 0.0) {
      discard;
    }
    return picking_vRGBcolor_Avalid;
  }
  return color;
}

/*
 * Returns picking color if picking is enabled if not
 * highlight color if this item is selected, otherwise unmodified argument.
 */
vec4 picking_filterColor(vec4 color) {
  vec4 highlightColor = picking_filterHighlightColor(color);
  return picking_filterPickingColor(highlightColor);
}
`,getUniforms:function(e={},t){let i={},n=(0,r.eS)(e.useByteColors,!0);return void 0===e.highlightedObjectColor||(null===e.highlightedObjectColor?i.isHighlightActive=!1:(i.isHighlightActive=!0,i.highlightedObjectColor=e.highlightedObjectColor.slice(0,3))),e.highlightColor&&(i.highlightColor=(0,r.jI)(e.highlightColor,n)),void 0!==e.isActive&&(i.isActive=!!e.isActive,i.isAttribute=!!e.isAttribute),void 0!==e.useByteColors&&(i.useByteColors=!!e.useByteColors),i}}},6772(e,t,i){i.d(t,{U:()=>u,X:()=>l});var r=i(49105);let n=null,a=new ArrayBuffer(4),s=new Float32Array(a),o=new Uint32Array(a);function l(e){n||=f(),e=(0,r.qE)(e,-65504,65504),s[0]=e;let t=o[0],i=t>>23&511;return n.baseTable[i]+((8388607&t)>>n.shiftTable[i])}function u(e){n||=f();let t=e>>10;return o[0]=n.mantissaTable[n.offsetTable[t]+(1023&e)]+n.exponentTable[t],s[0]}function f(){let e=new Uint32Array(512),t=new Uint32Array(512);for(let i=0;i<256;++i){let r=i-127;r<-27?(e[i]=0,e[256|i]=32768,t[i]=24,t[256|i]=24):r<-14?(e[i]=1024>>-r-14,e[256|i]=1024>>-r-14|32768,t[i]=-r-1,t[256|i]=-r-1):r<=15?(e[i]=r+15<<10,e[256|i]=r+15<<10|32768,t[i]=13,t[256|i]=13):r<128?(e[i]=31744,e[256|i]=64512,t[i]=24,t[256|i]=24):(e[i]=31744,e[256|i]=64512,t[i]=13,t[256|i]=13)}let i=new Uint32Array(2048),r=new Uint32Array(64),n=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,r=0;for(;(8388608&t)==0;)t<<=1,r-=8388608;t&=-8388609,r+=0x38800000,i[e]=t|r}for(let e=1024;e<2048;++e)i[e]=0x38000000+(e-1024<<13);for(let e=1;e<31;++e)r[e]=e<<23;r[31]=0x47800000,r[32]=0x80000000;for(let e=33;e<63;++e)r[e]=0x80000000+(e-32<<23);r[63]=0xc7800000;for(let e=1;e<64;++e)32!==e&&(n[e]=1024);return{baseTable:e,shiftTable:t,mantissaTable:i,exponentTable:r,offsetTable:n}}},5652(e,t,i){i.d(t,{i:()=>r});let r={name:"fp32",source:`\
#ifdef LUMA_FP32_TAN_PRECISION_WORKAROUND
const FP32_TWO_PI: f32 = 6.2831854820251465;
const FP32_PI_2: f32 = 1.5707963705062866;
const FP32_PI_16: f32 = 0.1963495463132858;

const FP32_SIN_TABLE_0: f32 = 0.19509032368659973;
const FP32_SIN_TABLE_1: f32 = 0.3826834261417389;
const FP32_SIN_TABLE_2: f32 = 0.5555702447891235;
const FP32_SIN_TABLE_3: f32 = 0.7071067690849304;

const FP32_COS_TABLE_0: f32 = 0.9807852506637573;
const FP32_COS_TABLE_1: f32 = 0.9238795042037964;
const FP32_COS_TABLE_2: f32 = 0.8314695954322815;
const FP32_COS_TABLE_3: f32 = 0.7071067690849304;

const FP32_INVERSE_FACTORIAL_3: f32 = 1.666666716337204e-01;
const FP32_INVERSE_FACTORIAL_5: f32 = 8.333333767950535e-03;
const FP32_INVERSE_FACTORIAL_7: f32 = 1.9841270113829523e-04;
const FP32_INVERSE_FACTORIAL_9: f32 = 2.75573188446287533e-06;
const FP32_OVERFLOW: f32 = 3.402823466e+38;

fn sin_taylor_fp32(a: f32) -> f32 {
  if (a == 0.0) {
    return 0.0;
  }

  let x = -a * a;
  var sum = a;
  var term = a;

  term = term * x;
  sum = sum + term * FP32_INVERSE_FACTORIAL_3;
  term = term * x;
  sum = sum + term * FP32_INVERSE_FACTORIAL_5;
  term = term * x;
  sum = sum + term * FP32_INVERSE_FACTORIAL_7;
  term = term * x;
  sum = sum + term * FP32_INVERSE_FACTORIAL_9;

  return sum;
}

fn tan_taylor_fp32(a: f32) -> f32 {
  if (a == 0.0) {
    return 0.0;
  }

  let z = floor(a / FP32_TWO_PI);
  let reduced = a - FP32_TWO_PI * z;

  var quadrantValue = floor(reduced / FP32_PI_2 + 0.5);
  let quadrant = i32(quadrantValue);
  if (quadrant < -2 || quadrant > 2) {
    return FP32_OVERFLOW;
  }

  var angle = reduced - FP32_PI_2 * quadrantValue;
  quadrantValue = floor(angle / FP32_PI_16 + 0.5);
  let tableIndex = i32(quadrantValue);
  let absoluteTableIndex = abs(tableIndex);
  if (absoluteTableIndex > 4) {
    return FP32_OVERFLOW;
  }

  angle = angle - FP32_PI_16 * quadrantValue;
  let sinAngle = sin_taylor_fp32(angle);
  let cosAngle = sqrt(1.0 - sinAngle * sinAngle);

  var tableCos = 0.0;
  var tableSin = 0.0;
  if (absoluteTableIndex == 1) {
    tableCos = FP32_COS_TABLE_0;
    tableSin = FP32_SIN_TABLE_0;
  } else if (absoluteTableIndex == 2) {
    tableCos = FP32_COS_TABLE_1;
    tableSin = FP32_SIN_TABLE_1;
  } else if (absoluteTableIndex == 3) {
    tableCos = FP32_COS_TABLE_2;
    tableSin = FP32_SIN_TABLE_2;
  } else if (absoluteTableIndex == 4) {
    tableCos = FP32_COS_TABLE_3;
    tableSin = FP32_SIN_TABLE_3;
  }

  var sinReduced = sinAngle;
  var cosReduced = cosAngle;
  if (tableIndex > 0) {
    sinReduced = tableCos * sinAngle + tableSin * cosAngle;
    cosReduced = tableCos * cosAngle - tableSin * sinAngle;
  } else if (tableIndex < 0) {
    sinReduced = tableCos * sinAngle - tableSin * cosAngle;
    cosReduced = tableCos * cosAngle + tableSin * sinAngle;
  }

  var sinValue = 0.0;
  var cosValue = 0.0;
  if (quadrant == 0) {
    sinValue = sinReduced;
    cosValue = cosReduced;
  } else if (quadrant == 1) {
    sinValue = cosReduced;
    cosValue = -sinReduced;
  } else if (quadrant == -1) {
    sinValue = -cosReduced;
    cosValue = sinReduced;
  } else {
    sinValue = -sinReduced;
    cosValue = -cosReduced;
  }

  return sinValue / cosValue;
}

fn tan_fp32(a: f32) -> f32 {
  return tan_taylor_fp32(a);
}
#else
fn tan_fp32(a: f32) -> f32 {
  return tan(a);
}
#endif
`,vs:`\
#ifdef LUMA_FP32_TAN_PRECISION_WORKAROUND

// All these functions are for substituting tan() function from Intel GPU only
const float TWO_PI = 6.2831854820251465;
const float PI_2 = 1.5707963705062866;
const float PI_16 = 0.1963495463132858;

const float SIN_TABLE_0 = 0.19509032368659973;
const float SIN_TABLE_1 = 0.3826834261417389;
const float SIN_TABLE_2 = 0.5555702447891235;
const float SIN_TABLE_3 = 0.7071067690849304;

const float COS_TABLE_0 = 0.9807852506637573;
const float COS_TABLE_1 = 0.9238795042037964;
const float COS_TABLE_2 = 0.8314695954322815;
const float COS_TABLE_3 = 0.7071067690849304;

const float INVERSE_FACTORIAL_3 = 1.666666716337204e-01; // 1/3!
const float INVERSE_FACTORIAL_5 = 8.333333767950535e-03; // 1/5!
const float INVERSE_FACTORIAL_7 = 1.9841270113829523e-04; // 1/7!
const float INVERSE_FACTORIAL_9 = 2.75573188446287533e-06; // 1/9!

float sin_taylor_fp32(float a) {
  float r, s, t, x;

  if (a == 0.0) {
    return 0.0;
  }

  x = -a * a;
  s = a;
  r = a;

  r = r * x;
  t = r * INVERSE_FACTORIAL_3;
  s = s + t;

  r = r * x;
  t = r * INVERSE_FACTORIAL_5;
  s = s + t;

  r = r * x;
  t = r * INVERSE_FACTORIAL_7;
  s = s + t;

  r = r * x;
  t = r * INVERSE_FACTORIAL_9;
  s = s + t;

  return s;
}

void sincos_taylor_fp32(float a, out float sin_t, out float cos_t) {
  if (a == 0.0) {
    sin_t = 0.0;
    cos_t = 1.0;
  }
  sin_t = sin_taylor_fp32(a);
  cos_t = sqrt(1.0 - sin_t * sin_t);
}

float tan_taylor_fp32(float a) {
    float sin_a;
    float cos_a;

    if (a == 0.0) {
        return 0.0;
    }

    // 2pi range reduction
    float z = floor(a / TWO_PI);
    float r = a - TWO_PI * z;

    float t;
    float q = floor(r / PI_2 + 0.5);
    int j = int(q);

    if (j < -2 || j > 2) {
        return 1.0 / 0.0;
    }

    t = r - PI_2 * q;

    q = floor(t / PI_16 + 0.5);
    int k = int(q);
    int abs_k = int(abs(float(k)));

    if (abs_k > 4) {
        return 1.0 / 0.0;
    } else {
        t = t - PI_16 * q;
    }

    float u = 0.0;
    float v = 0.0;

    float sin_t, cos_t;
    float s, c;
    sincos_taylor_fp32(t, sin_t, cos_t);

    if (k == 0) {
        s = sin_t;
        c = cos_t;
    } else {
        if (abs(float(abs_k) - 1.0) < 0.5) {
            u = COS_TABLE_0;
            v = SIN_TABLE_0;
        } else if (abs(float(abs_k) - 2.0) < 0.5) {
            u = COS_TABLE_1;
            v = SIN_TABLE_1;
        } else if (abs(float(abs_k) - 3.0) < 0.5) {
            u = COS_TABLE_2;
            v = SIN_TABLE_2;
        } else if (abs(float(abs_k) - 4.0) < 0.5) {
            u = COS_TABLE_3;
            v = SIN_TABLE_3;
        }
        if (k > 0) {
            s = u * sin_t + v * cos_t;
            c = u * cos_t - v * sin_t;
        } else {
            s = u * sin_t - v * cos_t;
            c = u * cos_t + v * sin_t;
        }
    }

    if (j == 0) {
        sin_a = s;
        cos_a = c;
    } else if (j == 1) {
        sin_a = c;
        cos_a = -s;
    } else if (j == -1) {
        sin_a = -c;
        cos_a = s;
    } else {
        sin_a = -s;
        cos_a = -c;
    }
    return sin_a / cos_a;
}
#endif

float tan_fp32(float a) {
#ifdef LUMA_FP32_TAN_PRECISION_WORKAROUND
  return tan_taylor_fp32(a);
#else
  return tan(a);
#endif
}
`}},43464(e,t,i){function r(e,t=[],i=0){let n=Math.fround(e),a=e-n;return t[i]=n,t[i+1]=a,t}i.d(t,{d:()=>l});let n=`\

layout(std140) uniform fp64arithmeticUniforms {
  uniform float ONE;
  uniform float SPLIT;
} fp64;

/*
About LUMA_FP64_CODE_ELIMINATION_WORKAROUND

The purpose of this workaround is to prevent shader compilers from
optimizing away necessary arithmetic operations by swapping their sequences
or transform the equation to some 'equivalent' form.

These helpers implement Dekker/Veltkamp-style error tracking. If the compiler
folds constants or reassociates the arithmetic, the high/low split can stop
tracking the rounding error correctly. That failure mode tends to look fine in
simple coordinate setup, but then breaks down inside iterative arithmetic such
as fp64 Mandelbrot loops.

The method is to multiply an artifical variable, ONE, which will be known to
the compiler to be 1 only at runtime. The whole expression is then represented
as a polynomial with respective to ONE. In the coefficients of all terms, only one a
and one b should appear

err = (a + b) * ONE^6 - a * ONE^5 - (a + b) * ONE^4 + a * ONE^3 - b - (a + b) * ONE^2 + a * ONE
*/

float prevent_fp64_optimization(float value) {
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  return value + fp64.ONE * 0.0;
#else
  return value;
#endif
}

// Divide float number to high and low floats to extend fraction bits
vec2 split(float a) {
  // Keep SPLIT as a runtime uniform so the compiler cannot fold the Dekker
  // split into a constant expression and reassociate the recovery steps.
  float split = prevent_fp64_optimization(fp64.SPLIT);
  float t = prevent_fp64_optimization(a * split);
  float temp = t - a;
  float a_hi = t - temp;
  float a_lo = a - a_hi;
  return vec2(a_hi, a_lo);
}

// Divide float number again when high float uses too many fraction bits
vec2 split2(vec2 a) {
  vec2 b = split(a.x);
  b.y += a.y;
  return b;
}

// Special sum operation when a > b
vec2 quickTwoSum(float a, float b) {
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  float sum = (a + b) * fp64.ONE;
  float err = b - (sum - a) * fp64.ONE;
#else
  float sum = a + b;
  float err = b - (sum - a);
#endif
  return vec2(sum, err);
}

// General sum operation
vec2 twoSum(float a, float b) {
  float s = (a + b);
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  float v = (s * fp64.ONE - a) * fp64.ONE;
  float err = (a - (s - v) * fp64.ONE) * fp64.ONE * fp64.ONE * fp64.ONE + (b - v);
#else
  float v = s - a;
  float err = (a - (s - v)) + (b - v);
#endif
  return vec2(s, err);
}

vec2 twoSub(float a, float b) {
  float s = (a - b);
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  float v = (s * fp64.ONE - a) * fp64.ONE;
  float err = (a - (s - v) * fp64.ONE) * fp64.ONE * fp64.ONE * fp64.ONE - (b + v);
#else
  float v = s - a;
  float err = (a - (s - v)) - (b + v);
#endif
  return vec2(s, err);
}

vec2 twoSqr(float a) {
  float prod = a * a;
  vec2 a_fp64 = split(a);
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  float err = ((a_fp64.x * a_fp64.x - prod) * fp64.ONE + 2.0 * a_fp64.x *
    a_fp64.y * fp64.ONE * fp64.ONE) + a_fp64.y * a_fp64.y * fp64.ONE * fp64.ONE * fp64.ONE;
#else
  float err = ((a_fp64.x * a_fp64.x - prod) + 2.0 * a_fp64.x * a_fp64.y) + a_fp64.y * a_fp64.y;
#endif
  return vec2(prod, err);
}

vec2 twoProd(float a, float b) {
  float prod = a * b;
  vec2 a_fp64 = split(a);
  vec2 b_fp64 = split(b);
  // twoProd is especially sensitive because mul_fp64 and div_fp64 both depend
  // on the split terms and cross terms staying in the original evaluation
  // order. If the compiler folds or reassociates them, the low part tends to
  // collapse to zero or NaN on some drivers.
  float highProduct = prevent_fp64_optimization(a_fp64.x * b_fp64.x);
  float crossProduct1 = prevent_fp64_optimization(a_fp64.x * b_fp64.y);
  float crossProduct2 = prevent_fp64_optimization(a_fp64.y * b_fp64.x);
  float lowProduct = prevent_fp64_optimization(a_fp64.y * b_fp64.y);
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  float err1 = (highProduct - prod) * fp64.ONE;
  float err2 = crossProduct1 * fp64.ONE * fp64.ONE;
  float err3 = crossProduct2 * fp64.ONE * fp64.ONE * fp64.ONE;
  float err4 = lowProduct * fp64.ONE * fp64.ONE * fp64.ONE * fp64.ONE;
#else
  float err1 = highProduct - prod;
  float err2 = crossProduct1;
  float err3 = crossProduct2;
  float err4 = lowProduct;
#endif
  float err = ((err1 + err2) + err3) + err4;
  return vec2(prod, err);
}

vec2 sum_fp64(vec2 a, vec2 b) {
  vec2 s, t;
  s = twoSum(a.x, b.x);
  t = twoSum(a.y, b.y);
  s.y += t.x;
  s = quickTwoSum(s.x, s.y);
  s.y += t.y;
  s = quickTwoSum(s.x, s.y);
  return s;
}

vec2 sub_fp64(vec2 a, vec2 b) {
  vec2 s, t;
  s = twoSub(a.x, b.x);
  t = twoSub(a.y, b.y);
  s.y += t.x;
  s = quickTwoSum(s.x, s.y);
  s.y += t.y;
  s = quickTwoSum(s.x, s.y);
  return s;
}

vec2 mul_fp64(vec2 a, vec2 b) {
  vec2 prod = twoProd(a.x, b.x);
  // y component is for the error
  prod.y += a.x * b.y;
#if defined(LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND)
  prod = split2(prod);
#endif
  prod = quickTwoSum(prod.x, prod.y);
  prod.y += a.y * b.x;
#if defined(LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND)
  prod = split2(prod);
#endif
  prod = quickTwoSum(prod.x, prod.y);
  return prod;
}

vec2 div_fp64(vec2 a, vec2 b) {
  float xn = 1.0 / b.x;
#if defined(LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND)
  vec2 yn = mul_fp64(a, vec2(xn, 0));
#else
  vec2 yn = a * xn;
#endif
  float diff = (sub_fp64(a, mul_fp64(b, yn))).x;
  vec2 prod = twoProd(xn, diff);
  return sum_fp64(yn, prod);
}

vec2 sqrt_fp64(vec2 a) {
  if (a.x == 0.0 && a.y == 0.0) return vec2(0.0, 0.0);
  if (a.x < 0.0) return vec2(0.0 / 0.0, 0.0 / 0.0);

  float x = 1.0 / sqrt(a.x);
  float yn = a.x * x;
#if defined(LUMA_FP64_CODE_ELIMINATION_WORKAROUND)
  vec2 yn_sqr = twoSqr(yn) * fp64.ONE;
#else
  vec2 yn_sqr = twoSqr(yn);
#endif
  float diff = sub_fp64(a, yn_sqr).x;
  vec2 prod = twoProd(x * 0.5, diff);
#if defined(LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND)
  return sum_fp64(split(yn), prod);
#else
  return sum_fp64(vec2(yn, 0.0), prod);
#endif
}
`,a=`\
struct Fp64F32Bits {
  sign: u32,
  baseExponent: i32,
  significand: u32,
  isZero: bool,
  isInf: bool,
  isNan: bool,
};

// Decode an f32 as (-1)^sign * significand * 2^baseExponent.
fn fp64_decode_f32_bits(bits: u32) -> Fp64F32Bits {
  let sign = bits >> 31u;
  let exponentBits = (bits >> 23u) & 0xffu;
  let fraction = bits & 0x7fffffu;

  if (exponentBits == 0xffu) {
    return Fp64F32Bits(sign, 0, 0u, false, fraction == 0u, fraction != 0u);
  }
  if (exponentBits == 0u) {
    return Fp64F32Bits(sign, -149, fraction, fraction == 0u, false, false);
  }
  return Fp64F32Bits(sign, i32(exponentBits) - 150, 0x800000u | fraction, false, false, false);
}

fn fp64_f32_magnitude_compare(aBits: u32, bBits: u32) -> i32 {
  let aMagnitude = aBits & 0x7fffffffu;
  let bMagnitude = bBits & 0x7fffffffu;
  if (aMagnitude == bMagnitude) {
    return 0;
  }
  return select(-1, 1, aMagnitude > bMagnitude);
}

fn fp64_make_residual_f32_bits(
  exactSign: u32,
  exactMagnitude: vec2u,
  exactBaseExponent: i32,
  highBits: u32
) -> u32 {
  if (fp64_u64_is_zero(exactMagnitude)) {
    return 0u;
  }

  let high = fp64_decode_f32_bits(highBits);
  if (high.isInf || high.isNan) {
    return exactSign << 31u;
  }
  if (high.isZero) {
    return fp64_make_f32_bits_from_u64(exactSign, exactMagnitude, exactBaseExponent);
  }

  let commonBaseExponent = min(exactBaseExponent, high.baseExponent);
  let exactShift = exactBaseExponent - commonBaseExponent;
  let highShift = high.baseExponent - commonBaseExponent;

  // A normal two-sum/two-product residual never needs a shift this large.
  // This guard gives deterministic underflow behavior outside that contract.
  if (exactShift >= 64 || highShift >= 64) {
    return exactSign << 31u;
  }

  let exactAligned = fp64_u64_shift_left(exactMagnitude, u32(exactShift));
  let highAligned = fp64_u64_shift_left(vec2u(0u, high.significand), u32(highShift));
  let comparison = fp64_u64_compare(exactAligned, highAligned);
  if (comparison == 0) {
    return 0u;
  }

  var residualSign = exactSign;
  var residualMagnitude: vec2u;
  if (comparison > 0) {
    residualMagnitude = fp64_u64_sub(exactAligned, highAligned);
  } else {
    residualSign = exactSign ^ 1u;
    residualMagnitude = fp64_u64_sub(highAligned, exactAligned);
  }
  return fp64_make_f32_bits_from_u64(
    residualSign,
    residualMagnitude,
    commonBaseExponent
  );
}

fn fp64_split_accumulator_bits(
  sign: u32,
  magnitude: vec2u,
  baseExponent: i32
) -> vec2u {
  let highBits = fp64_make_f32_bits_from_u64(sign, magnitude, baseExponent);
  let lowBits = fp64_make_residual_f32_bits(sign, magnitude, baseExponent, highBits);
  return vec2u(highBits, lowBits);
}

fn fp64_two_sum_integer_bits(aBits: u32, bBits: u32) -> vec2u {
  let a = fp64_decode_f32_bits(aBits);
  let b = fp64_decode_f32_bits(bBits);

  if (a.isNan || b.isNan) {
    return vec2u(0x7fc00000u, 0u);
  }
  if (a.isInf || b.isInf) {
    if (a.isInf && b.isInf && a.sign != b.sign) {
      return vec2u(0x7fc00000u, 0u);
    }
    return select(vec2u(bBits, 0u), vec2u(aBits, 0u), a.isInf);
  }
  if (a.isZero && b.isZero) {
    return vec2u((a.sign & b.sign) << 31u, 0u);
  }
  if (a.isZero) {
    return vec2u(bBits, 0u);
  }
  if (b.isZero) {
    return vec2u(aBits, 0u);
  }

  let exponentDifference = select(
    b.baseExponent - a.baseExponent,
    a.baseExponent - b.baseExponent,
    a.baseExponent >= b.baseExponent
  );

  // Beyond half an ulp, rounding cannot change the larger operand. Returning
  // the smaller operand intact also avoids an unbounded integer alignment.
  // At a power-of-two boundary the spacing below the larger operand is half
  // the spacing above it, so an opposite-sign gap-25 operand can still change
  // the rounded high limb. Gap 26 is the first universally safe early-out.
  if (exponentDifference > 25) {
    if (fp64_f32_magnitude_compare(aBits, bBits) >= 0) {
      return vec2u(aBits, bBits);
    }
    return vec2u(bBits, aBits);
  }

  let commonBaseExponent = min(a.baseExponent, b.baseExponent);
  let aMagnitude = fp64_u64_shift_left(
    vec2u(0u, a.significand),
    u32(a.baseExponent - commonBaseExponent)
  );
  let bMagnitude = fp64_u64_shift_left(
    vec2u(0u, b.significand),
    u32(b.baseExponent - commonBaseExponent)
  );

  var resultSign = a.sign;
  var resultMagnitude: vec2u;
  if (a.sign == b.sign) {
    resultMagnitude = fp64_u64_add(aMagnitude, bMagnitude);
  } else {
    let comparison = fp64_u64_compare(aMagnitude, bMagnitude);
    if (comparison == 0) {
      return vec2u(0u, 0u);
    }
    if (comparison > 0) {
      resultMagnitude = fp64_u64_sub(aMagnitude, bMagnitude);
    } else {
      resultSign = b.sign;
      resultMagnitude = fp64_u64_sub(bMagnitude, aMagnitude);
    }
  }

  return fp64_split_accumulator_bits(resultSign, resultMagnitude, commonBaseExponent);
}

fn fp64_two_sum_integer(a: f32, b: f32) -> vec2f {
  let resultBits = fp64_two_sum_integer_bits(bitcast<u32>(a), bitcast<u32>(b));
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}

fn fp64_multiply_significands(a: u32, b: u32) -> vec2u {
  let aLow = a & 0xffffu;
  let aHigh = a >> 16u;
  let bLow = b & 0xffffu;
  let bHigh = b >> 16u;
  let lowProduct = aLow * bLow;
  let crossProduct = aLow * bHigh + aHigh * bLow;
  let highProduct = aHigh * bHigh;

  var result = vec2u(0u, lowProduct);
  result = fp64_u64_add(
    result,
    fp64_u64_shift_left(vec2u(0u, crossProduct), 16u)
  );
  result = fp64_u64_add(result, vec2u(highProduct, 0u));
  return result;
}

fn fp64_two_prod_integer_bits(aBits: u32, bBits: u32) -> vec2u {
  let a = fp64_decode_f32_bits(aBits);
  let b = fp64_decode_f32_bits(bBits);
  let resultSign = a.sign ^ b.sign;

  if (a.isNan || b.isNan || ((a.isZero || b.isZero) && (a.isInf || b.isInf))) {
    return vec2u(0x7fc00000u, 0u);
  }
  if (a.isInf || b.isInf) {
    return vec2u((resultSign << 31u) | 0x7f800000u, resultSign << 31u);
  }
  if (a.isZero || b.isZero) {
    return vec2u(resultSign << 31u, resultSign << 31u);
  }

  let magnitude = fp64_multiply_significands(a.significand, b.significand);
  return fp64_split_accumulator_bits(
    resultSign,
    magnitude,
    a.baseExponent + b.baseExponent
  );
}

fn fp64_two_prod_integer(a: f32, b: f32) -> vec2f {
  let resultBits = fp64_two_prod_integer_bits(bitcast<u32>(a), bitcast<u32>(b));
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}

fn fp64_round_add_integer(a: f32, b: f32) -> f32 {
  return fp64_two_sum_integer(a, b).x;
}

fn fp64_round_mul_integer(a: f32, b: f32) -> f32 {
  return fp64_two_prod_integer(a, b).x;
}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn fp64_f32_finite_exponent(value: Fp64F32Bits) -> i32 {
  let mostSignificantBit = 31u - countLeadingZeros(value.significand);
  return value.baseExponent + i32(mostSignificantBit);
}

fn fp64_scale_f32_integer(value: f32, exponent: i32) -> f32 {
  let decoded = fp64_decode_f32_bits(bitcast<u32>(value));
  if (decoded.isZero || decoded.isInf || decoded.isNan) {
    return value;
  }
  let resultBits = fp64_make_f32_bits_from_u64(
    decoded.sign,
    vec2u(0u, decoded.significand),
    decoded.baseExponent + exponent
  );
  return bitcast<f32>(resultBits);
}

// Divide normalized significands so the hardware operation cannot overflow,
// underflow, or flush a subnormal result. Reapply the exponent with integer
// packing, which also produces subnormal correction limbs without relying on
// floating-point arithmetic to preserve them.
fn fp64_divide_f32_integer(aValue: f32, bValue: f32) -> f32 {
  let a = fp64_decode_f32_bits(bitcast<u32>(aValue));
  let b = fp64_decode_f32_bits(bitcast<u32>(bValue));
  if (a.isZero || b.isZero || a.isInf || b.isInf || a.isNan || b.isNan) {
    return aValue / bValue;
  }

  let aMostSignificantBit = 31u - countLeadingZeros(a.significand);
  let bMostSignificantBit = 31u - countLeadingZeros(b.significand);
  let normalizedABits = fp64_make_f32_bits_from_u64(
    a.sign,
    vec2u(0u, a.significand),
    -i32(aMostSignificantBit)
  );
  let normalizedBBits = fp64_make_f32_bits_from_u64(
    b.sign,
    vec2u(0u, b.significand),
    -i32(bMostSignificantBit)
  );
  let normalizedQuotient = bitcast<f32>(normalizedABits) / bitcast<f32>(normalizedBBits);
  let quotient = fp64_decode_f32_bits(bitcast<u32>(normalizedQuotient));
  let exponentShift =
    a.baseExponent + i32(aMostSignificantBit) -
    b.baseExponent - i32(bMostSignificantBit);
  let quotientBits = fp64_make_f32_bits_from_u64(
    quotient.sign,
    vec2u(0u, quotient.significand),
    quotient.baseExponent + exponentShift
  );
  return bitcast<f32>(quotientBits);
}
#endif

`,s=`\
${a}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn split(a: f32) -> vec2f {
  let aBits = bitcast<u32>(a);
  let decoded = fp64_decode_f32_bits(aBits);
  if (decoded.isZero || decoded.isInf || decoded.isNan) {
    return vec2f(a, 0.0);
  }

  var roundedHigh = decoded.significand >> 12u;
  let remainder = decoded.significand & 0xfffu;
  if (remainder > 0x800u || (remainder == 0x800u && (roundedHigh & 1u) == 1u)) {
    roundedHigh = roundedHigh + 1u;
  }
  var highMagnitude = vec2u(0u, roundedHigh << 12u);
  var highBits = fp64_make_f32_bits_from_u64(
    decoded.sign,
    highMagnitude,
    decoded.baseExponent
  );
  // Rounding the high limb of a maximum-exponent value can overflow even
  // though the original value is finite. Truncate only in that boundary case
  // so split remains an exact finite decomposition.
  if (fp64_decode_f32_bits(highBits).isInf) {
    roundedHigh = decoded.significand >> 12u;
    highMagnitude = vec2u(0u, roundedHigh << 12u);
    highBits = fp64_make_f32_bits_from_u64(
      decoded.sign,
      highMagnitude,
      decoded.baseExponent
    );
  }
  let lowBits = fp64_make_residual_f32_bits(
    decoded.sign,
    vec2u(0u, decoded.significand),
    decoded.baseExponent,
    highBits
  );
  return vec2f(bitcast<f32>(highBits), bitcast<f32>(lowBits));
}

fn split2(a: vec2f) -> vec2f {
  var result = split(a.x);
  result.y = fp64_round_add_integer(result.y, a.y);
  return result;
}
#endif

#ifndef LUMA_FP64_PREDICATE_ONLY
fn quickTwoSum(a: f32, b: f32) -> vec2f {
  return fp64_two_sum_integer(a, b);
}
#endif

fn twoSum(a: f32, b: f32) -> vec2f {
  return fp64_two_sum_integer(a, b);
}

fn twoSub(a: f32, b: f32) -> vec2f {
  let bBits = bitcast<u32>(b) ^ 0x80000000u;
  let resultBits = fp64_two_sum_integer_bits(bitcast<u32>(a), bBits);
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn twoSqr(a: f32) -> vec2f {
  return fp64_two_prod_integer(a, a);
}

fn twoProd(a: f32, b: f32) -> vec2f {
  return fp64_two_prod_integer(a, b);
}
#endif

struct Fp64IntegerAccumulator {
  sign: u32,
  magnitude: vec2u,
};

fn fp64_accumulate_f32_integer(
  accumulator: Fp64IntegerAccumulator,
  value: Fp64F32Bits,
  commonBaseExponent: i32
) -> Fp64IntegerAccumulator {
  if (value.isZero) {
    return accumulator;
  }

  let magnitude = fp64_u64_shift_left(
    vec2u(0u, value.significand),
    u32(value.baseExponent - commonBaseExponent)
  );
  if (fp64_u64_is_zero(accumulator.magnitude)) {
    return Fp64IntegerAccumulator(value.sign, magnitude);
  }
  if (accumulator.sign == value.sign) {
    return Fp64IntegerAccumulator(
      accumulator.sign,
      fp64_u64_add(accumulator.magnitude, magnitude)
    );
  }

  let comparison = fp64_u64_compare(accumulator.magnitude, magnitude);
  if (comparison == 0) {
    return Fp64IntegerAccumulator(0u, vec2u(0u));
  }
  if (comparison > 0) {
    return Fp64IntegerAccumulator(
      accumulator.sign,
      fp64_u64_sub(accumulator.magnitude, magnitude)
    );
  }
  return Fp64IntegerAccumulator(
    value.sign,
    fp64_u64_sub(magnitude, accumulator.magnitude)
  );
}

fn fp64_sum_integer_unfused(a: vec2f, b: vec2f) -> vec2f {
  var sum = fp64_two_sum_integer(a.x, b.x);
  let lowSum = fp64_two_sum_integer(a.y, b.y);
  sum.y = fp64_round_add_integer(sum.y, lowSum.x);
  sum = fp64_two_sum_integer(sum.x, sum.y);
  sum.y = fp64_round_add_integer(sum.y, lowSum.y);
  return fp64_two_sum_integer(sum.x, sum.y);
}

fn sum_fp64(a: vec2f, b: vec2f) -> vec2f {
  let aHigh = fp64_decode_f32_bits(bitcast<u32>(a.x));
  let aLow = fp64_decode_f32_bits(bitcast<u32>(a.y));
  let bHigh = fp64_decode_f32_bits(bitcast<u32>(b.x));
  let bLow = fp64_decode_f32_bits(bitcast<u32>(b.y));
  if (
    aHigh.isInf || aHigh.isNan || aLow.isInf || aLow.isNan ||
    bHigh.isInf || bHigh.isNan || bLow.isInf || bLow.isNan
  ) {
    return fp64_sum_integer_unfused(a, b);
  }

  var minimumBaseExponent = 2147483647;
  var maximumBaseExponent = -2147483647;
  if (!aHigh.isZero) {
    minimumBaseExponent = min(minimumBaseExponent, aHigh.baseExponent);
    maximumBaseExponent = max(maximumBaseExponent, aHigh.baseExponent);
  }
  if (!aLow.isZero) {
    minimumBaseExponent = min(minimumBaseExponent, aLow.baseExponent);
    maximumBaseExponent = max(maximumBaseExponent, aLow.baseExponent);
  }
  if (!bHigh.isZero) {
    minimumBaseExponent = min(minimumBaseExponent, bHigh.baseExponent);
    maximumBaseExponent = max(maximumBaseExponent, bHigh.baseExponent);
  }
  if (!bLow.isZero) {
    minimumBaseExponent = min(minimumBaseExponent, bLow.baseExponent);
    maximumBaseExponent = max(maximumBaseExponent, bLow.baseExponent);
  }
  if (maximumBaseExponent < minimumBaseExponent) {
    return vec2f(0.0, 0.0);
  }

  // Four 24-bit significands spanning at most 38 bits fit in the 64-bit
  // accumulator, including the two extra carry bits needed by their sum.
  if (maximumBaseExponent - minimumBaseExponent > 38) {
    return fp64_sum_integer_unfused(a, b);
  }

  var accumulator = Fp64IntegerAccumulator(0u, vec2u(0u));
  accumulator = fp64_accumulate_f32_integer(accumulator, aHigh, minimumBaseExponent);
  accumulator = fp64_accumulate_f32_integer(accumulator, aLow, minimumBaseExponent);
  accumulator = fp64_accumulate_f32_integer(accumulator, bHigh, minimumBaseExponent);
  accumulator = fp64_accumulate_f32_integer(accumulator, bLow, minimumBaseExponent);
  let resultBits = fp64_split_accumulator_bits(
    accumulator.sign,
    accumulator.magnitude,
    minimumBaseExponent
  );
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}

fn sub_fp64(a: vec2f, b: vec2f) -> vec2f {
  let negatedB = vec2f(
    bitcast<f32>(bitcast<u32>(b.x) ^ 0x80000000u),
    bitcast<f32>(bitcast<u32>(b.y) ^ 0x80000000u)
  );
  return sum_fp64(a, negatedB);
}

fn mul_fp64(a: vec2f, b: vec2f) -> vec2f {
  var product = fp64_two_prod_integer(a.x, b.x);
  let crossProduct1 = fp64_round_mul_integer(a.x, b.y);
  product = sum_fp64(product, vec2f(crossProduct1, 0.0));
  let crossProduct2 = fp64_round_mul_integer(a.y, b.x);
  return sum_fp64(product, vec2f(crossProduct2, 0.0));
}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn fp64_scale_fp64_integer(value: vec2f, exponent: i32) -> vec2f {
  let high = fp64_scale_f32_integer(value.x, exponent);
  let low = fp64_scale_f32_integer(value.y, exponent);
  return sum_fp64(vec2f(high, 0.0), vec2f(low, 0.0));
}

fn fp64_div_fp64_normalized(a: vec2f, b: vec2f) -> vec2f {
  let quotientHigh = fp64_divide_f32_integer(a.x, b.x);
  var quotient = vec2f(quotientHigh, 0.0);

  let remainder = sub_fp64(a, mul_fp64(b, quotient));
  let quotientLow = fp64_divide_f32_integer(remainder.x, b.x);
  quotient = sum_fp64(quotient, vec2f(quotientLow, 0.0));

  let secondRemainder = sub_fp64(a, mul_fp64(b, quotient));
  let correction = fp64_divide_f32_integer(secondRemainder.x, b.x);
  return sum_fp64(quotient, vec2f(correction, 0.0));
}

fn div_fp64(a: vec2f, b: vec2f) -> vec2f {
  let decodedA = fp64_decode_f32_bits(bitcast<u32>(a.x));
  let decodedB = fp64_decode_f32_bits(bitcast<u32>(b.x));
  if (
    decodedA.isZero || decodedB.isZero ||
    decodedA.isInf || decodedB.isInf ||
    decodedA.isNan || decodedB.isNan
  ) {
    return fp64_div_fp64_normalized(a, b);
  }

  let exponentA = fp64_f32_finite_exponent(decodedA);
  let exponentB = fp64_f32_finite_exponent(decodedB);
  // Correct the quotient near unity so b * q and the remainder stay clear of
  // both f32 underflow and overflow. The exponent difference is applied once.
  let normalizedA = fp64_scale_fp64_integer(a, -exponentA);
  let normalizedB = fp64_scale_fp64_integer(b, -exponentB);
  let normalizedQuotient = fp64_div_fp64_normalized(normalizedA, normalizedB);
  return fp64_scale_fp64_integer(normalizedQuotient, exponentA - exponentB);
}

fn fp64_sqrt_fp64_normalized(a: vec2f) -> vec2f {
  let estimate = sqrt(a.x);
  let difference = sub_fp64(a, fp64_two_prod_integer(estimate, estimate)).x;
  let denominator = fp64_round_add_integer(estimate, estimate);
  let correction = fp64_divide_f32_integer(difference, denominator);
  return sum_fp64(vec2f(estimate, 0.0), vec2f(correction, 0.0));
}

fn sqrt_fp64(a: vec2f) -> vec2f {
  let decoded = fp64_decode_f32_bits(bitcast<u32>(a.x));
  let decodedLow = fp64_decode_f32_bits(bitcast<u32>(a.y));
  if (decoded.isZero && decodedLow.isZero) {
    return vec2f(0.0, 0.0);
  }
  if (decoded.sign == 1u) {
    let nanValue = fp64_nan(a.x);
    return vec2f(nanValue, nanValue);
  }

  if (decoded.isInf || decoded.isNan) {
    return fp64_sqrt_fp64_normalized(a);
  }
  let exponent = fp64_f32_finite_exponent(decoded);
  // An even scale lets the final square-root rescale use an integer exponent.
  let evenExponent = exponent - (exponent & 1);
  let normalizedA = fp64_scale_fp64_integer(a, -evenExponent);
  let normalizedRoot = fp64_sqrt_fp64_normalized(normalizedA);
  return fp64_scale_fp64_integer(normalizedRoot, evenExponent / 2);
}
#endif
`,o=`\
${a}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn split(a: f32) -> vec2f {
  let aBits = bitcast<u32>(a);
  let decoded = fp64_decode_f32_bits(aBits);
  if (decoded.isZero || decoded.isInf || decoded.isNan) {
    return vec2f(a, 0.0);
  }

  var roundedHigh = decoded.significand >> 12u;
  let remainder = decoded.significand & 0xfffu;
  if (remainder > 0x800u || (remainder == 0x800u && (roundedHigh & 1u) == 1u)) {
    roundedHigh = roundedHigh + 1u;
  }
  var highMagnitude = vec2u(0u, roundedHigh << 12u);
  var highBits = fp64_make_f32_bits_from_u64(
    decoded.sign,
    highMagnitude,
    decoded.baseExponent
  );
  if (fp64_decode_f32_bits(highBits).isInf) {
    roundedHigh = decoded.significand >> 12u;
    highMagnitude = vec2u(0u, roundedHigh << 12u);
    highBits = fp64_make_f32_bits_from_u64(
      decoded.sign,
      highMagnitude,
      decoded.baseExponent
    );
  }
  let lowBits = fp64_make_residual_f32_bits(
    decoded.sign,
    vec2u(0u, decoded.significand),
    decoded.baseExponent,
    highBits
  );
  return vec2f(bitcast<f32>(highBits), bitcast<f32>(lowBits));
}

fn split2(a: vec2f) -> vec2f {
  var result = split(a.x);
  result.y = result.y + a.y;
  return result;
}

fn quickTwoSum(a: f32, b: f32) -> vec2f {
  return fp64_two_sum_integer(a, b);
}
#endif

fn twoSum(a: f32, b: f32) -> vec2f {
  return fp64_two_sum_integer(a, b);
}

fn twoSub(a: f32, b: f32) -> vec2f {
  let bBits = bitcast<u32>(b) ^ 0x80000000u;
  let resultBits = fp64_two_sum_integer_bits(bitcast<u32>(a), bBits);
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn twoSqr(a: f32) -> vec2f {
  return fp64_two_prod_integer(a, a);
}

fn twoProd(a: f32, b: f32) -> vec2f {
  return fp64_two_prod_integer(a, b);
}
#endif

fn sum_fp64(a: vec2f, b: vec2f) -> vec2f {
  let highSum = fp64_two_sum_integer(a.x, b.x);
  let lowSum = prevent_fp64_optimization((a.y + b.y) + highSum.y);
  return fp64_two_sum_integer(highSum.x, lowSum);
}

fn sub_fp64(a: vec2f, b: vec2f) -> vec2f {
  let highDifference = twoSub(a.x, b.x);
  let lowDifference = prevent_fp64_optimization((a.y - b.y) + highDifference.y);
  return fp64_two_sum_integer(highDifference.x, lowDifference);
}

fn mul_fp64(a: vec2f, b: vec2f) -> vec2f {
  let highProduct = fp64_two_prod_integer(a.x, b.x);
  let crossTerms = prevent_fp64_optimization(a.x * b.y + a.y * b.x);
  let lowTerms = prevent_fp64_optimization((crossTerms + a.y * b.y) + highProduct.y);
  return fp64_two_sum_integer(highProduct.x, lowTerms);
}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn div_fp64(a: vec2f, b: vec2f) -> vec2f {
  let estimate = prevent_fp64_optimization(1.0 / b.x);
  let quotient = mul_fp64(a, vec2f(estimate, fp64_runtime_zero()));
  let remainder = prevent_fp64_optimization(sub_fp64(a, mul_fp64(b, quotient)).x);
  return sum_fp64(quotient, twoProd(estimate, remainder));
}

fn sqrt_fp64(a: vec2f) -> vec2f {
  if (a.x == 0.0 && a.y == 0.0) {
    return vec2f(0.0, 0.0);
  }
  if (a.x < 0.0) {
    let nanValue = fp64_nan(a.x);
    return vec2f(nanValue, nanValue);
  }

  let reciprocalRoot = prevent_fp64_optimization(1.0 / sqrt(a.x));
  let estimate = prevent_fp64_optimization(a.x * reciprocalRoot);
  let difference = prevent_fp64_optimization(sub_fp64(a, twoSqr(estimate)).x);
  let correction = twoProd(prevent_fp64_optimization(reciprocalRoot * 0.5), difference);
  return sum_fp64(vec2f(estimate, 0.0), correction);
}
#endif
`,l={name:"fp64arithmetic",source:`\
struct Fp64ArithmeticUniforms {
  ONE: f32,
  SPLIT: f32,
};

@group(0) @binding(auto) var<uniform> fp64arithmetic : Fp64ArithmeticUniforms;

#ifndef LUMA_FP64_F32_INPUT_ONLY
struct Fp64Bits {
  sign: u32,
  exponent: i32,
  significand: vec2u,
  isZero: bool,
  isInf: bool,
  isNan: bool,
};
#endif

#ifndef LUMA_FP64_PREDICATE_ONLY
fn fp64_nan(seed: f32) -> f32 {
  let nanBits = 0x7fc00000u | select(0u, 1u, seed < 0.0);
  return bitcast<f32>(nanBits);
}
#endif

fn fp64_u64_is_zero(value: vec2u) -> bool {
  return value.x == 0u && value.y == 0u;
}

fn fp64_u64_compare(a: vec2u, b: vec2u) -> i32 {
  if (a.x != b.x) {
    return select(-1, 1, a.x > b.x);
  }
  if (a.y != b.y) {
    return select(-1, 1, a.y > b.y);
  }
  return 0;
}

fn fp64_u64_add(a: vec2u, b: vec2u) -> vec2u {
  let low = a.y + b.y;
  let carry = select(0u, 1u, low < a.y);
  return vec2u(a.x + b.x + carry, low);
}

fn fp64_u64_sub(a: vec2u, b: vec2u) -> vec2u {
  let borrow = select(0u, 1u, a.y < b.y);
  return vec2u(a.x - b.x - borrow, a.y - b.y);
}

fn fp64_u64_shift_left(value: vec2u, shift: u32) -> vec2u {
  if (shift == 0u) {
    return value;
  }
  if (shift < 32u) {
    return vec2u((value.x << shift) | (value.y >> (32u - shift)), value.y << shift);
  }
  if (shift == 32u) {
    return vec2u(value.y, 0u);
  }
  if (shift < 64u) {
    return vec2u(value.y << (shift - 32u), 0u);
  }
  return vec2u(0u);
}

fn fp64_u64_shift_right(value: vec2u, shift: u32) -> vec2u {
  if (shift == 0u) {
    return value;
  }
  if (shift < 32u) {
    return vec2u(value.x >> shift, (value.y >> shift) | (value.x << (32u - shift)));
  }
  if (shift == 32u) {
    return vec2u(0u, value.x);
  }
  if (shift < 64u) {
    return vec2u(0u, value.x >> (shift - 32u));
  }
  return vec2u(0u);
}

fn fp64_u64_get_bit(value: vec2u, bitIndex: u32) -> bool {
  if (bitIndex >= 64u) {
    return false;
  }
  if (bitIndex >= 32u) {
    return ((value.x >> (bitIndex - 32u)) & 1u) != 0u;
  }
  return ((value.y >> bitIndex) & 1u) != 0u;
}

fn fp64_u64_has_bits_below(value: vec2u, bitCount: u32) -> bool {
  if (bitCount == 0u) {
    return false;
  }
  if (bitCount >= 64u) {
    return !fp64_u64_is_zero(value);
  }
  if (bitCount > 32u) {
    let highBitCount = bitCount - 32u;
    let highMask = (1u << highBitCount) - 1u;
    return value.y != 0u || (value.x & highMask) != 0u;
  }
  if (bitCount == 32u) {
    return value.y != 0u;
  }
  let lowMask = (1u << bitCount) - 1u;
  return (value.y & lowMask) != 0u;
}

#ifndef LUMA_FP64_F32_INPUT_ONLY
fn fp64_u64_shift_right_sticky(value: vec2u, shift: u32) -> vec2u {
  var shifted = fp64_u64_shift_right(value, shift);
  if (fp64_u64_has_bits_below(value, shift)) {
    shifted.y = shifted.y | 1u;
  }
  return shifted;
}
#endif

fn fp64_u64_count_leading_zeros(value: vec2u) -> u32 {
  if (value.x != 0u) {
    return countLeadingZeros(value.x);
  }
  return 32u + countLeadingZeros(value.y);
}

fn fp64_round_shift_right_to_u32(value: vec2u, shift: u32) -> u32 {
  if (shift == 0u) {
    return value.y;
  }

  let truncated = fp64_u64_shift_right(value, shift);
  var rounded = truncated.y;
  let guard = fp64_u64_get_bit(value, shift - 1u);
  let hasTrailingBits = fp64_u64_has_bits_below(value, shift - 1u);
  if (guard && (hasTrailingBits || (rounded & 1u) == 1u)) {
    rounded = rounded + 1u;
  }
  return rounded;
}

#ifndef LUMA_FP64_F32_INPUT_ONLY
fn fp64_round_shift_right(value: vec2u, shift: u32) -> vec2u {
  if (shift == 0u) {
    return value;
  }

  var rounded = fp64_u64_shift_right(value, shift);
  let guard = fp64_u64_get_bit(value, shift - 1u);
  let hasTrailingBits = fp64_u64_has_bits_below(value, shift - 1u);
  if (guard && (hasTrailingBits || (rounded.y & 1u) == 1u)) {
    rounded = fp64_u64_add(rounded, vec2u(0u, 1u));
  }
  return rounded;
}
#endif

fn fp64_make_f32_bits_from_u64(sign: u32, significand: vec2u, baseExponent: i32) -> u32 {
  if (fp64_u64_is_zero(significand)) {
    return sign << 31u;
  }

  let leadingZeros = fp64_u64_count_leading_zeros(significand);
  let mostSignificantBit = 63u - leadingZeros;
  var exponent = baseExponent + i32(mostSignificantBit);

  if (exponent > 127) {
    return (sign << 31u) | 0x7f800000u;
  }

  if (exponent >= -126) {
    let shift = i32(mostSignificantBit) - 23;
    var significand24: u32;
    if (shift > 0) {
      significand24 = fp64_round_shift_right_to_u32(significand, u32(shift));
    } else {
      significand24 = fp64_u64_shift_left(significand, u32(-shift)).y;
    }

    if (significand24 >= 0x1000000u) {
      significand24 = significand24 >> 1u;
      exponent = exponent + 1;
      if (exponent > 127) {
        return (sign << 31u) | 0x7f800000u;
      }
    }

    return (sign << 31u) | (u32(exponent + 127) << 23u) | (significand24 & 0x7fffffu);
  }

  let scaleExponent = baseExponent + 149;
  var mantissa: u32;
  if (scaleExponent >= 0) {
    mantissa = fp64_u64_shift_left(significand, u32(scaleExponent)).y;
  } else {
    mantissa = fp64_round_shift_right_to_u32(significand, u32(-scaleExponent));
  }

  if (mantissa >= 0x800000u) {
    return (sign << 31u) | 0x00800000u;
  }
  return (sign << 31u) | mantissa;
}

#ifndef LUMA_FP64_F32_INPUT_ONLY
fn fp64_decode_bits(bits: vec2u) -> Fp64Bits {
  let sign = bits.x >> 31u;
  let exponentBits = (bits.x >> 20u) & 0x7ffu;
  let fractionHigh = bits.x & 0xfffffu;
  let fractionLow = bits.y;
  let fraction = vec2u(fractionHigh, fractionLow);

  if (exponentBits == 0x7ffu) {
    let isInf = fp64_u64_is_zero(fraction);
    return Fp64Bits(sign, 0, vec2u(0u), false, isInf, !isInf);
  }

  if (exponentBits == 0u) {
    let isZero = fp64_u64_is_zero(fraction);
    return Fp64Bits(sign, -1022, fraction, isZero, false, false);
  }

  return Fp64Bits(sign, i32(exponentBits) - 1023, vec2u((1u << 20u) | fractionHigh, fractionLow), false, false, false);
}

fn fp64_finite_magnitude_compare(a: Fp64Bits, b: Fp64Bits) -> i32 {
  if (a.exponent != b.exponent) {
    return select(-1, 1, a.exponent > b.exponent);
  }
  return fp64_u64_compare(a.significand, b.significand);
}
#endif

#ifndef LUMA_FP64_F32_INPUT_ONLY
struct Fp64RawF32Bits {
  sign: u32,
  baseExponent: i32,
  significand: u32,
  isZero: bool,
  isInf: bool,
  isNan: bool,
};

// Decode an f32 as (-1)^sign * significand * 2^baseExponent. This shared
// integer representation lets normalization remain independent of the
// selected double-single arithmetic implementation.
fn fp64_decode_raw_f32_bits(bits: u32) -> Fp64RawF32Bits {
  let sign = bits >> 31u;
  let exponentBits = (bits >> 23u) & 0xffu;
  let fraction = bits & 0x7fffffu;

  if (exponentBits == 0xffu) {
    return Fp64RawF32Bits(sign, 0, 0u, false, fraction == 0u, fraction != 0u);
  }
  if (exponentBits == 0u) {
    return Fp64RawF32Bits(sign, -149, fraction, fraction == 0u, false, false);
  }
  return Fp64RawF32Bits(
    sign,
    i32(exponentBits) - 150,
    0x800000u | fraction,
    false,
    false,
    false
  );
}

fn fp64_raw_f32_magnitude_compare(aBits: u32, bBits: u32) -> i32 {
  let aMagnitude = aBits & 0x7fffffffu;
  let bMagnitude = bBits & 0x7fffffffu;
  if (aMagnitude == bMagnitude) {
    return 0;
  }
  return select(-1, 1, aMagnitude > bMagnitude);
}

fn fp64_make_raw_residual_f32_bits(
  exactSign: u32,
  exactMagnitude: vec2u,
  exactBaseExponent: i32,
  highBits: u32
) -> u32 {
  if (fp64_u64_is_zero(exactMagnitude)) {
    return 0u;
  }

  let high = fp64_decode_raw_f32_bits(highBits);
  if (high.isInf || high.isNan) {
    return 0u;
  }
  if (high.isZero) {
    return fp64_make_f32_bits_from_u64(exactSign, exactMagnitude, exactBaseExponent);
  }

  let commonBaseExponent = min(exactBaseExponent, high.baseExponent);
  let exactShift = exactBaseExponent - commonBaseExponent;
  let highShift = high.baseExponent - commonBaseExponent;
  if (exactShift >= 64 || highShift >= 64) {
    return 0u;
  }

  let exactAligned = fp64_u64_shift_left(exactMagnitude, u32(exactShift));
  let highAligned = fp64_u64_shift_left(vec2u(0u, high.significand), u32(highShift));
  let comparison = fp64_u64_compare(exactAligned, highAligned);
  if (comparison == 0) {
    return 0u;
  }

  var residualSign = exactSign;
  var residualMagnitude: vec2u;
  if (comparison > 0) {
    residualMagnitude = fp64_u64_sub(exactAligned, highAligned);
  } else {
    residualSign = exactSign ^ 1u;
    residualMagnitude = fp64_u64_sub(highAligned, exactAligned);
  }
  return fp64_make_f32_bits_from_u64(
    residualSign,
    residualMagnitude,
    commonBaseExponent
  );
}

fn fp64_split_raw_accumulator_bits(
  sign: u32,
  magnitude: vec2u,
  baseExponent: i32
) -> vec2u {
  if (fp64_u64_is_zero(magnitude)) {
    return vec2u(0u);
  }
  let highBits = fp64_make_f32_bits_from_u64(sign, magnitude, baseExponent);
  let rawLowBits = fp64_make_raw_residual_f32_bits(sign, magnitude, baseExponent, highBits);
  let lowBits = select(rawLowBits, 0u, (rawLowBits & 0x7fffffffu) == 0u);
  if ((highBits & 0x7fffffffu) == 0u && (lowBits & 0x7fffffffu) == 0u) {
    return vec2u(0u);
  }
  return vec2u(highBits, lowBits);
}
#endif

#ifndef LUMA_FP64_F32_INPUT_ONLY
// Round an arithmetic accumulator to binary64 before splitting it. The
// aligned add/subtract paths retain three guard bits plus a sticky bit, which
// is sufficient for round-to-nearest-even at the binary64 boundary.
fn fp64_split_binary64_accumulator_bits(
  sign: u32,
  magnitude: vec2u,
  baseExponent: i32
) -> vec2u {
  if (fp64_u64_is_zero(magnitude)) {
    return vec2u(0u);
  }

  let mostSignificantBit = 63u - fp64_u64_count_leading_zeros(magnitude);
  let exponent = baseExponent + i32(mostSignificantBit);
  if (exponent > 1023) {
    return vec2u((sign << 31u) | 0x7f800000u, 0u);
  }

  var roundedMagnitude = magnitude;
  var roundedBaseExponent = baseExponent;
  if (exponent >= -1022) {
    if (mostSignificantBit > 52u) {
      let shift = mostSignificantBit - 52u;
      roundedMagnitude = fp64_round_shift_right(magnitude, shift);
      roundedBaseExponent = baseExponent + i32(shift);
    }
  } else {
    let shift = -1074 - baseExponent;
    if (shift > 0) {
      roundedMagnitude = fp64_round_shift_right(magnitude, u32(shift));
      roundedBaseExponent = -1074;
    }
  }

  if (fp64_u64_is_zero(roundedMagnitude)) {
    return vec2u(0u);
  }
  return fp64_split_raw_accumulator_bits(sign, roundedMagnitude, roundedBaseExponent);
}
#endif

#ifndef LUMA_FP64_PREDICATE_ONLY
fn fp64_add_raw_f32_bits(aBits: u32, bBits: u32) -> vec2u {
  let a = fp64_decode_raw_f32_bits(aBits);
  let b = fp64_decode_raw_f32_bits(bBits);

  if (a.isNan || b.isNan) {
    return vec2u(0x7fc00000u, 0u);
  }
  if (a.isInf || b.isInf) {
    if (a.isInf && b.isInf && a.sign != b.sign) {
      return vec2u(0x7fc00000u, 0u);
    }
    return select(vec2u(bBits, 0u), vec2u(aBits, 0u), a.isInf);
  }
  if (a.isZero && b.isZero) {
    return vec2u(0u);
  }
  if (a.isZero) {
    return vec2u(bBits, 0u);
  }
  if (b.isZero) {
    return vec2u(aBits, 0u);
  }

  let exponentDifference = abs(a.baseExponent - b.baseExponent);
  if (exponentDifference > 25) {
    if (fp64_raw_f32_magnitude_compare(aBits, bBits) >= 0) {
      return vec2u(aBits, bBits);
    }
    return vec2u(bBits, aBits);
  }

  let commonBaseExponent = min(a.baseExponent, b.baseExponent);
  let aMagnitude = fp64_u64_shift_left(
    vec2u(0u, a.significand),
    u32(a.baseExponent - commonBaseExponent)
  );
  let bMagnitude = fp64_u64_shift_left(
    vec2u(0u, b.significand),
    u32(b.baseExponent - commonBaseExponent)
  );

  var resultSign = a.sign;
  var resultMagnitude: vec2u;
  if (a.sign == b.sign) {
    resultMagnitude = fp64_u64_add(aMagnitude, bMagnitude);
  } else {
    let comparison = fp64_u64_compare(aMagnitude, bMagnitude);
    if (comparison == 0) {
      return vec2u(0u);
    }
    if (comparison > 0) {
      resultMagnitude = fp64_u64_sub(aMagnitude, bMagnitude);
    } else {
      resultSign = b.sign;
      resultMagnitude = fp64_u64_sub(bMagnitude, aMagnitude);
    }
  }

  return fp64_split_raw_accumulator_bits(
    resultSign,
    resultMagnitude,
    commonBaseExponent
  );
}
#endif

#ifndef LUMA_FP64_F32_INPUT_ONLY
fn fp64_add_aligned_magnitudes_to_fp64_bits(
  sign: u32,
  larger: Fp64Bits,
  smaller: Fp64Bits
) -> vec2u {
  let largeSignificand = fp64_u64_shift_left(larger.significand, 3u);
  let smallSignificand = fp64_u64_shift_right_sticky(
    fp64_u64_shift_left(smaller.significand, 3u),
    u32(larger.exponent - smaller.exponent)
  );
  let resultSignificand = fp64_u64_add(largeSignificand, smallSignificand);
  return fp64_split_binary64_accumulator_bits(
    sign,
    resultSignificand,
    larger.exponent - 55
  );
}

fn fp64_sub_aligned_magnitudes_to_fp64_bits(
  sign: u32,
  larger: Fp64Bits,
  smaller: Fp64Bits
) -> vec2u {
  let largeSignificand = fp64_u64_shift_left(larger.significand, 3u);
  let smallSignificand = fp64_u64_shift_right_sticky(
    fp64_u64_shift_left(smaller.significand, 3u),
    u32(larger.exponent - smaller.exponent)
  );
  let resultSignificand = fp64_u64_sub(largeSignificand, smallSignificand);
  return fp64_split_binary64_accumulator_bits(
    sign,
    resultSignificand,
    larger.exponent - 55
  );
}

fn fp64_add_aligned_magnitudes_to_f32_bits(sign: u32, larger: Fp64Bits, smaller: Fp64Bits) -> u32 {
  let largeSignificand = fp64_u64_shift_left(larger.significand, 3u);
  let smallSignificand = fp64_u64_shift_right_sticky(
    fp64_u64_shift_left(smaller.significand, 3u),
    u32(larger.exponent - smaller.exponent)
  );
  let resultSignificand = fp64_u64_add(largeSignificand, smallSignificand);
  return fp64_make_f32_bits_from_u64(sign, resultSignificand, larger.exponent - 55);
}

fn fp64_sub_aligned_magnitudes_to_f32_bits(sign: u32, larger: Fp64Bits, smaller: Fp64Bits) -> u32 {
  let largeSignificand = fp64_u64_shift_left(larger.significand, 3u);
  let smallSignificand = fp64_u64_shift_right_sticky(
    fp64_u64_shift_left(smaller.significand, 3u),
    u32(larger.exponent - smaller.exponent)
  );
  let resultSignificand = fp64_u64_sub(largeSignificand, smallSignificand);
  return fp64_make_f32_bits_from_u64(sign, resultSignificand, larger.exponent - 55);
}

// Subtract two raw binary64 values and round the exact result once to f32.
// The input words are canonical high/low words: .x contains sign/exponent/high
// fraction bits, and .y contains the low 32 fraction bits.
fn sub_fp64u32_to_f32_bits(aBits: vec2u, bBits: vec2u) -> u32 {
  let a = fp64_decode_bits(aBits);
  let b = fp64_decode_bits(bBits);
  let bSubtractionSign = b.sign ^ 1u;

  if (a.isNan || b.isNan) {
    return 0x7fc00000u;
  }
  if (a.isInf && b.isInf) {
    if (a.sign == bSubtractionSign) {
      return (a.sign << 31u) | 0x7f800000u;
    }
    return 0x7fc00000u;
  }
  if (a.isInf) {
    return (a.sign << 31u) | 0x7f800000u;
  }
  if (b.isInf) {
    return (bSubtractionSign << 31u) | 0x7f800000u;
  }
  if (a.isZero && b.isZero) {
    return select(0u, 0x80000000u, a.sign == 1u && b.sign == 0u);
  }

  let magnitudeComparison = fp64_finite_magnitude_compare(a, b);
  if (a.sign == bSubtractionSign) {
    if (magnitudeComparison >= 0) {
      return fp64_add_aligned_magnitudes_to_f32_bits(a.sign, a, b);
    }
    return fp64_add_aligned_magnitudes_to_f32_bits(a.sign, b, a);
  }

  if (magnitudeComparison == 0) {
    return 0u;
  }
  if (magnitudeComparison > 0) {
    return fp64_sub_aligned_magnitudes_to_f32_bits(a.sign, a, b);
  }
  return fp64_sub_aligned_magnitudes_to_f32_bits(bSubtractionSign, b, a);
}

fn sub_fp64u32_to_f32(aBits: vec2u, bBits: vec2u) -> f32 {
  return bitcast<f32>(sub_fp64u32_to_f32_bits(aBits, bBits));
}

// Subtract two raw binary64 values, round once to binary64, then split the
// result into normalized f32 limbs. Finite results must fit within the f32
// exponent range; larger magnitudes map to infinity and smaller magnitudes
// map to zero. The input words use canonical high/low word order.
fn sub_fp64u32_to_fp64_bits(aBits: vec2u, bBits: vec2u) -> vec2u {
  let a = fp64_decode_bits(aBits);
  let b = fp64_decode_bits(bBits);
  let bSubtractionSign = b.sign ^ 1u;

  if (a.isNan || b.isNan) {
    return vec2u(0x7fc00000u, 0u);
  }
  if (a.isInf && b.isInf) {
    if (a.sign == bSubtractionSign) {
      return vec2u((a.sign << 31u) | 0x7f800000u, 0u);
    }
    return vec2u(0x7fc00000u, 0u);
  }
  if (a.isInf) {
    return vec2u((a.sign << 31u) | 0x7f800000u, 0u);
  }
  if (b.isInf) {
    return vec2u((bSubtractionSign << 31u) | 0x7f800000u, 0u);
  }
  if (a.isZero && b.isZero) {
    return vec2u(0u);
  }

  let magnitudeComparison = fp64_finite_magnitude_compare(a, b);
  if (a.sign == bSubtractionSign) {
    if (magnitudeComparison >= 0) {
      return fp64_add_aligned_magnitudes_to_fp64_bits(a.sign, a, b);
    }
    return fp64_add_aligned_magnitudes_to_fp64_bits(a.sign, b, a);
  }

  if (magnitudeComparison == 0) {
    return vec2u(0u);
  }
  if (magnitudeComparison > 0) {
    return fp64_sub_aligned_magnitudes_to_fp64_bits(a.sign, a, b);
  }
  return fp64_sub_aligned_magnitudes_to_fp64_bits(bSubtractionSign, b, a);
}

fn sub_fp64u32_to_fp64(aBits: vec2u, bBits: vec2u) -> vec2f {
  let resultBits = sub_fp64u32_to_fp64_bits(aBits, bBits);
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}
#endif

#ifndef LUMA_FP64_PREDICATE_ONLY
// Zero bits the compiler cannot prove are zero: the uniform ONE is 1.0 at runtime.
// Some WGSL backends compile with fast-math flags (e.g. Firefox WebGPU on Windows, where DXC
// runs without IEEE strictness). There, a float barrier such as \`x + ONE * 0.0\` folds away,
// and the error terms of the double-single transforms are re-associated and lost. An integer
// OR is opaque to floating-point simplification, and unlike XOR two nested barriers do not
// cancel. Each rounding step the transforms rely on gets its own barrier.
fn fp64_runtime_zero_bits() -> u32 {
  return bitcast<u32>(fp64arithmetic.ONE) ^ 0x3f800000u;
}

fn fp64_runtime_zero() -> f32 {
  return bitcast<f32>(fp64_runtime_zero_bits());
}

fn prevent_fp64_optimization(value: f32) -> f32 {
#ifdef LUMA_FP64_CODE_ELIMINATION_WORKAROUND
  return bitcast<f32>(bitcast<u32>(value) | fp64_runtime_zero_bits());
#else
  return value;
#endif
}
#endif

#ifdef LUMA_FP64_INTEGER_ARITHMETIC
${s}
#else
#ifdef LUMA_FP64_HYBRID_ARITHMETIC
${o}
#else
fn split(a: f32) -> vec2f {
  let splitValue = prevent_fp64_optimization(fp64arithmetic.SPLIT + fp64_runtime_zero());
  let t = prevent_fp64_optimization(a * splitValue);
  let temp = prevent_fp64_optimization(t - a);
  let aHi = prevent_fp64_optimization(t - temp);
  let aLo = prevent_fp64_optimization(a - aHi);
  return vec2f(aHi, aLo);
}

fn split2(a: vec2f) -> vec2f {
  var b = split(a.x);
  b.y = prevent_fp64_optimization(b.y + a.y);
  return b;
}

fn quickTwoSum(a: f32, b: f32) -> vec2f {
  let sum = prevent_fp64_optimization(a + b);
  let err = prevent_fp64_optimization(b - prevent_fp64_optimization(sum - a));
  return vec2f(sum, err);
}

fn twoSum(a: f32, b: f32) -> vec2f {
  let s = prevent_fp64_optimization(a + b);
  let v = prevent_fp64_optimization(s - a);
  let aErr = prevent_fp64_optimization(a - prevent_fp64_optimization(s - v));
  let bErr = prevent_fp64_optimization(b - v);
  let err = prevent_fp64_optimization(aErr + bErr);
  return vec2f(s, err);
}

fn twoSub(a: f32, b: f32) -> vec2f {
  let s = prevent_fp64_optimization(a - b);
  let v = prevent_fp64_optimization(s - a);
  let aErr = prevent_fp64_optimization(a - prevent_fp64_optimization(s - v));
  let bErr = prevent_fp64_optimization(b + v);
  let err = prevent_fp64_optimization(aErr - bErr);
  return vec2f(s, err);
}

fn twoSqr(a: f32) -> vec2f {
  let prod = prevent_fp64_optimization(a * a);
  let aFp64 = split(a);
  let highProduct = prevent_fp64_optimization(aFp64.x * aFp64.x);
  let crossProduct = prevent_fp64_optimization(2.0 * aFp64.x * aFp64.y);
  let lowProduct = prevent_fp64_optimization(aFp64.y * aFp64.y);
  let highErr = prevent_fp64_optimization(highProduct - prod);
  let err = prevent_fp64_optimization(
    prevent_fp64_optimization(highErr + crossProduct) + lowProduct
  );
  return vec2f(prod, err);
}

fn twoProd(a: f32, b: f32) -> vec2f {
  let prod = prevent_fp64_optimization(a * b);
  let aFp64 = split(a);
  let bFp64 = split(b);
  let highProduct = prevent_fp64_optimization(aFp64.x * bFp64.x);
  let crossProduct1 = prevent_fp64_optimization(aFp64.x * bFp64.y);
  let crossProduct2 = prevent_fp64_optimization(aFp64.y * bFp64.x);
  let lowProduct = prevent_fp64_optimization(aFp64.y * bFp64.y);
#ifdef LUMA_FP64_CODE_ELIMINATION_WORKAROUND
  let err1 = (highProduct - prod) * fp64arithmetic.ONE;
  let err2 = crossProduct1 * fp64arithmetic.ONE * fp64arithmetic.ONE;
  let err3 = crossProduct2 * fp64arithmetic.ONE * fp64arithmetic.ONE * fp64arithmetic.ONE;
  let err4 =
    lowProduct *
    fp64arithmetic.ONE *
    fp64arithmetic.ONE *
    fp64arithmetic.ONE *
    fp64arithmetic.ONE;
#else
  let err1 = highProduct - prod;
  let err2 = crossProduct1;
  let err3 = crossProduct2;
  let err4 = lowProduct;
#endif
  let err12InputA = prevent_fp64_optimization(err1);
  let err12InputB = prevent_fp64_optimization(err2);
  let err12 = prevent_fp64_optimization(err12InputA + err12InputB);
  let err123InputA = prevent_fp64_optimization(err12);
  let err123InputB = prevent_fp64_optimization(err3);
  let err123 = prevent_fp64_optimization(err123InputA + err123InputB);
  let err1234InputA = prevent_fp64_optimization(err123);
  let err1234InputB = prevent_fp64_optimization(err4);
  let err = prevent_fp64_optimization(err1234InputA + err1234InputB);
  return vec2f(prod, err);
}

fn sum_fp64(a: vec2f, b: vec2f) -> vec2f {
  var s = twoSum(a.x, b.x);
  let t = twoSum(a.y, b.y);
  s.y = prevent_fp64_optimization(s.y + t.x);
  s = quickTwoSum(s.x, s.y);
  s.y = prevent_fp64_optimization(s.y + t.y);
  s = quickTwoSum(s.x, s.y);
  return s;
}

fn sub_fp64(a: vec2f, b: vec2f) -> vec2f {
  var s = twoSub(a.x, b.x);
  let t = twoSub(a.y, b.y);
  s.y = prevent_fp64_optimization(s.y + t.x);
  s = quickTwoSum(s.x, s.y);
  s.y = prevent_fp64_optimization(s.y + t.y);
  s = quickTwoSum(s.x, s.y);
  return s;
}

fn mul_fp64(a: vec2f, b: vec2f) -> vec2f {
  var prod = twoProd(a.x, b.x);
  let crossProduct1 = prevent_fp64_optimization(a.x * b.y);
  prod.y = prevent_fp64_optimization(prod.y + crossProduct1);
#ifdef LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND
  prod = split2(prod);
#endif
  prod = quickTwoSum(prod.x, prod.y);
  let crossProduct2 = prevent_fp64_optimization(a.y * b.x);
  prod.y = prevent_fp64_optimization(prod.y + crossProduct2);
#ifdef LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND
  prod = split2(prod);
#endif
  prod = quickTwoSum(prod.x, prod.y);
  return prod;
}

#ifndef LUMA_FP64_PREDICATE_ONLY
fn div_fp64(a: vec2f, b: vec2f) -> vec2f {
  let xn = prevent_fp64_optimization(1.0 / b.x);
  let yn = mul_fp64(a, vec2f(xn, fp64_runtime_zero()));
  let diff = prevent_fp64_optimization(sub_fp64(a, mul_fp64(b, yn)).x);
  let prod = twoProd(xn, diff);
  return sum_fp64(yn, prod);
}

fn sqrt_fp64(a: vec2f) -> vec2f {
  if (a.x == 0.0 && a.y == 0.0) {
    return vec2f(0.0, 0.0);
  }
  if (a.x < 0.0) {
    let nanValue = fp64_nan(a.x);
    return vec2f(nanValue, nanValue);
  }

  let x = prevent_fp64_optimization(1.0 / sqrt(a.x));
  let yn = prevent_fp64_optimization(a.x * x);
#ifdef LUMA_FP64_CODE_ELIMINATION_WORKAROUND
  let ynSqr = twoSqr(yn) * fp64arithmetic.ONE;
#else
  let ynSqr = twoSqr(yn);
#endif
  let diff = prevent_fp64_optimization(sub_fp64(a, ynSqr).x);
  let prod = twoProd(prevent_fp64_optimization(x * 0.5), diff);
#ifdef LUMA_FP64_HIGH_BITS_OVERFLOW_WORKAROUND
  return sum_fp64(split(yn), prod);
#else
  return sum_fp64(vec2f(yn, 0.0), prod);
#endif
}
#endif
#endif
#endif

#ifndef LUMA_FP64_PREDICATE_ONLY
fn fp64_f32_bits_is_nan(bits: u32) -> bool {
  return (bits & 0x7fffffffu) > 0x7f800000u;
}

fn fp64_f32_bits_is_inf(bits: u32) -> bool {
  return (bits & 0x7fffffffu) == 0x7f800000u;
}

fn fp64_compare_f32_bits(aBits: u32, bBits: u32) -> i32 {
  let aMagnitude = aBits & 0x7fffffffu;
  let bMagnitude = bBits & 0x7fffffffu;
  if (aMagnitude == 0u && bMagnitude == 0u) {
    return 0;
  }
  let aSign = aBits >> 31u;
  let bSign = bBits >> 31u;
  if (aSign != bSign) {
    return select(1, -1, aSign == 1u);
  }
  if (aMagnitude == bMagnitude) {
    return 0;
  }
  let magnitudeComparison = select(-1, 1, aMagnitude > bMagnitude);
  return select(magnitudeComparison, -magnitudeComparison, aSign == 1u);
}

// Normalize an arbitrary pair of finite f32 limbs with integer accumulation.
// This is independent of LUMA_FP64_INTEGER_ARITHMETIC and canonicalizes every
// representation of zero to vec2f(+0.0, +0.0).
fn normalize_fp64(value: vec2f) -> vec2f {
  let resultBits = fp64_add_raw_f32_bits(bitcast<u32>(value.x), bitcast<u32>(value.y));
  return vec2f(bitcast<f32>(resultBits.x), bitcast<f32>(resultBits.y));
}

fn is_nan_fp64(value: vec2f) -> bool {
  let normalized = normalize_fp64(value);
  return fp64_f32_bits_is_nan(bitcast<u32>(normalized.x)) ||
    fp64_f32_bits_is_nan(bitcast<u32>(normalized.y));
}

fn is_finite_fp64(value: vec2f) -> bool {
  let normalized = normalize_fp64(value);
  let highBits = bitcast<u32>(normalized.x);
  let lowBits = bitcast<u32>(normalized.y);
  return !fp64_f32_bits_is_nan(highBits) && !fp64_f32_bits_is_nan(lowBits) &&
    !fp64_f32_bits_is_inf(highBits) && !fp64_f32_bits_is_inf(lowBits);
}

// Returns -1, 0, or 1. NaN is unordered and returns 0; call is_nan_fp64 or
// is_finite_fp64 first when 0 must mean a finite zero.
fn sign_fp64(value: vec2f) -> i32 {
  let normalized = normalize_fp64(value);
  let highBits = bitcast<u32>(normalized.x);
  let lowBits = bitcast<u32>(normalized.y);
  if (fp64_f32_bits_is_nan(highBits) || fp64_f32_bits_is_nan(lowBits)) {
    return 0;
  }
  if ((highBits & 0x7fffffffu) != 0u) {
    return select(1, -1, (highBits >> 31u) == 1u);
  }
  if ((lowBits & 0x7fffffffu) != 0u) {
    return select(1, -1, (lowBits >> 31u) == 1u);
  }
  return 0;
}

// Compares double-single values and returns -1, 0, or 1. NaN is unordered
// and returns 0; callers that require equality semantics must first check
// is_nan_fp64 or is_finite_fp64.
fn compare_fp64(a: vec2f, b: vec2f) -> i32 {
  let normalizedA = normalize_fp64(a);
  let normalizedB = normalize_fp64(b);
  let aHighBits = bitcast<u32>(normalizedA.x);
  let aLowBits = bitcast<u32>(normalizedA.y);
  let bHighBits = bitcast<u32>(normalizedB.x);
  let bLowBits = bitcast<u32>(normalizedB.y);
  if (fp64_f32_bits_is_nan(aHighBits) || fp64_f32_bits_is_nan(aLowBits) ||
      fp64_f32_bits_is_nan(bHighBits) || fp64_f32_bits_is_nan(bLowBits)) {
    return 0;
  }
  let highComparison = fp64_compare_f32_bits(aHighBits, bHighBits);
  if (highComparison != 0) {
    return highComparison;
  }
  return fp64_compare_f32_bits(aLowBits, bLowBits);
}

// Scale by 2^exponent under either arithmetic. The classic path repacks each limb with
// integer operations and no floating-point arithmetic, so hardware that flushes subnormal
// results cannot zero a subnormal limb. Its result has the value of the integer path's,
// which also renormalizes the limbs; that renormalization would flush them here.
fn fp64_scale_fp64(value: vec2f, exponent: i32) -> vec2f {
#ifdef LUMA_FP64_INTEGER_ARITHMETIC
  return fp64_scale_fp64_integer(value, exponent);
#else
  let high = fp64_decode_raw_f32_bits(bitcast<u32>(value.x));
  let low = fp64_decode_raw_f32_bits(bitcast<u32>(value.y));
  var scaledHigh = value.x;
  if (!(high.isZero || high.isInf || high.isNan)) {
    scaledHigh = bitcast<f32>(
      fp64_make_f32_bits_from_u64(high.sign, vec2u(0u, high.significand), high.baseExponent + exponent)
    );
  }
  var scaledLow = value.y;
  if (!(low.isZero || low.isInf || low.isNan)) {
    scaledLow = bitcast<f32>(
      fp64_make_f32_bits_from_u64(low.sign, vec2u(0u, low.significand), low.baseExponent + exponent)
    );
  }
  return vec2f(scaledHigh, scaledLow);
#endif
}
#endif
`,fs:n,vs:n,defaultUniforms:{ONE:1,SPLIT:4097},uniformTypes:{ONE:"f32",SPLIT:"f32"},fp64ify:r,fp64LowPart:function(e){return e-Math.fround(e)},fp64ifyMatrix4:function(e){let t=new Float32Array(32);for(let i=0;i<4;++i)for(let n=0;n<4;++n){let a=4*i+n;r(e[4*n+i],t,2*a)}return t}}},92767(e,t,i){var r,n,a,s,o,l;i.d(t,{Cx:()=>z,uq:()=>U,Cp:()=>R,EU:()=>er,h1:()=>$}),(s=r||(r={}))[s.Start=1]="Start",s[s.Move=2]="Move",s[s.End=4]="End",s[s.Cancel=8]="Cancel",(o=n||(n={}))[o.None=0]="None",o[o.Left=1]="Left",o[o.Right=2]="Right",o[o.Up=4]="Up",o[o.Down=8]="Down",o[o.Horizontal=3]="Horizontal",o[o.Vertical=12]="Vertical",o[o.All=15]="All",(l=a||(a={}))[l.Possible=1]="Possible",l[l.Began=2]="Began",l[l.Changed=4]="Changed",l[l.Ended=8]="Ended",l[l.Recognized=8]="Recognized",l[l.Cancelled=16]="Cancelled",l[l.Failed=32]="Failed";let u="manipulation";class f{constructor(e,t){this.actions="",this.manager=e,this.set(t)}set(e){"compute"===e&&(e=this.compute()),this.manager.element&&(this.manager.element.style.touchAction=e,this.actions=e)}update(){this.set(this.manager.options.touchAction)}compute(){let e=[];for(let t of this.manager.recognizers)t.options.enable&&(e=e.concat(t.getTouchAction()));var t=e.join(" ");if(t.includes("none"))return"none";let i=t.includes("pan-x"),r=t.includes("pan-y");return i&&r?"none":i||r?i?"pan-x":"pan-y":t.includes(u)?u:"auto"}}function c(e){return e.trim().split(/\s+/g)}function d(e,t,i){if(e)for(let r of c(t))e.addEventListener(r,i,!1)}function p(e,t,i){if(e)for(let r of c(t))e.removeEventListener(r,i,!1)}function h(e){return(e.ownerDocument||e).defaultView}function _(e){let t=e.length;if(1===t)return{x:Math.round(e[0].clientX),y:Math.round(e[0].clientY)};let i=0,r=0,n=0;for(;n<t;)i+=e[n].clientX,r+=e[n].clientY,n++;return{x:Math.round(i/t),y:Math.round(r/t)}}function g(e){let t=[],i=0;for(;i<e.pointers.length;)t[i]={clientX:Math.round(e.pointers[i].clientX),clientY:Math.round(e.pointers[i].clientY)},i++;return{timeStamp:Date.now(),pointers:t,center:_(t),deltaX:e.deltaX,deltaY:e.deltaY}}function m(e,t){let i=t.x-e.x,r=t.y-e.y;return Math.sqrt(i*i+r*r)}function b(e,t){let i=t.clientX-e.clientX,r=t.clientY-e.clientY;return Math.sqrt(i*i+r*r)}function v(e,t){let i=t.clientX-e.clientX;return 180*Math.atan2(t.clientY-e.clientY,i)/Math.PI}function y(e,t){return e===t?n.None:Math.abs(e)>=Math.abs(t)?e<0?n.Left:n.Right:t<0?n.Up:n.Down}function w(e,t,i){return{x:t/e||0,y:i/e||0}}function x(e,t){return"pointerId"in e?e.pointerId:t}function E(e,t){e.movementOrigin=new Map(t.map((e,t)=>[x(e,t),{clientX:e.clientX,clientY:e.clientY}])),e.firstMovementTime=void 0}class A{constructor(e){this.evEl="",this.evWin="",this.evTarget="",this.domHandler=e=>{this.manager.options.enable&&this.handler(e)},this.manager=e,this.element=e.element,this.target=e.options.inputTarget||e.element}callback(e,t){var i;let n,a,s,o,l;i=this.manager,n=t.pointers.length,a=t.changedPointers.length,s=e&r.Start&&n-a==0,o=e&(r.End|r.Cancel)&&n-a==0,t.isFirst=!!s,t.isFinal=!!o,s&&(i.session={}),t.eventType=e,l=function(e,t){var i,n;let a,s,o,l,u,{session:f}=e,{pointers:c}=t,{length:d}=c;f.firstInput||(f.firstInput=g(t)),d>1&&!f.firstMultiple?f.firstMultiple=g(t):1===d&&(f.firstMultiple=!1);let{firstInput:p,firstMultiple:h}=f,A=h?h.center:p.center,S=t.center=_(c);t.timeStamp=Date.now(),t.deltaTime=t.timeStamp-p.timeStamp;let B=t.pointers.map(x);if(f.movementOrigin?.size===B.length&&B.every(e=>f.movementOrigin.has(e))||E(f,t.pointers),t.distancePerPointer=t.pointers.map((e,t)=>b(f.movementOrigin.get(B[t]),e)),t.eventType&r.Move&&t.distancePerPointer.some(e=>e>0)&&(f.firstMovementTime??(f.firstMovementTime=t.timeStamp)),t.movementDeltaTime=void 0===f.firstMovementTime?0:t.timeStamp-f.firstMovementTime,t.eventType&(r.End|r.Cancel)){let e=t.changedPointers.map(e=>x(e,t.pointers.indexOf(e)));E(f,t.pointers.filter((t,i)=>!e.includes(B[i])))}a=S.x-A.x,t.angle=180*Math.atan2(S.y-A.y,a)/Math.PI,t.distance=m(A,S);let{deltaX:T,deltaY:I}=(s=t.center,o=f.offsetDelta,l=f.prevDelta,u=f.prevInput,(t.eventType===r.Start||u?.eventType===r.End)&&(l=f.prevDelta={x:u?.deltaX||0,y:u?.deltaY||0},o=f.offsetDelta={x:s.x,y:s.y}),{deltaX:l.x+(s.x-o.x),deltaY:l.y+(s.y-o.y)});t.deltaX=T,t.deltaY=I,t.offsetDirection=y(t.deltaX,t.deltaY);let k=w(t.deltaTime,t.deltaX,t.deltaY);t.overallVelocityX=k.x,t.overallVelocityY=k.y,t.overallVelocity=Math.abs(k.x)>Math.abs(k.y)?k.x:k.y,t.scale=h?(i=h.pointers,b(c[0],c[1])/b(i[0],i[1])):1,t.rotation=h?(n=h.pointers,v(c[1],c[0])-v(n[1],n[0])):0,t.maxPointers=f.prevInput?t.pointers.length>f.prevInput.maxPointers?t.pointers.length:f.prevInput.maxPointers:t.pointers.length;let O=e.element;return function(e,t){let i=e;for(;i;){if(i===t)return!0;i=i.parentNode}return!1}(t.srcEvent.target,O)&&(O=t.srcEvent.target),t.target=O,!function(e,t){let i,n,a,s,o=e.lastInterval||t,l=t.timeStamp-o.timeStamp;if(t.eventType!==r.Cancel&&(l>25||void 0===o.velocity)){let r=t.deltaX-o.deltaX,u=t.deltaY-o.deltaY,f=w(l,r,u);n=f.x,a=f.y,i=Math.abs(f.x)>Math.abs(f.y)?f.x:f.y,s=y(r,u),e.lastInterval=t}else i=o.velocity,n=o.velocityX,a=o.velocityY,s=o.direction;t.velocity=i,t.velocityX=n,t.velocityY=a,t.direction=s}(f,t),t}(i,t),i.emit("hammer.input",l),i.recognize(l),i.session.prevInput=l}init(){d(this.element,this.evEl,this.domHandler),d(this.target,this.evTarget,this.domHandler),d(h(this.element),this.evWin,this.domHandler)}destroy(){p(this.element,this.evEl,this.domHandler),p(this.target,this.evTarget,this.domHandler),p(h(this.element),this.evWin,this.domHandler)}}let S={pointerdown:r.Start,pointermove:r.Move,pointerup:r.End,pointercancel:r.Cancel,pointerout:r.Cancel};class B extends A{constructor(e){super(e),this.evEl="pointerdown",this.evWin="pointermove pointerup pointercancel",this.store=this.manager.session.pointerEvents=[],this.init()}handler(e){let{store:t}=this,i=!1,n=S[e.type],a=e.pointerType,s="touch"===a,o=t.findIndex(t=>t.pointerId===e.pointerId);n&r.Start&&(e.buttons||s)?o<0&&(t.push(e),o=t.length-1):n&(r.End|r.Cancel)&&(i=!0),!(o<0)&&(t[o]=e,this.callback(n,{pointers:t,changedPointers:[e],eventType:n,pointerType:a,srcEvent:e}),i&&t.splice(o,1))}}let T=["","webkit","Moz","MS","ms","o"],I={touchAction:"compute",enable:!0,inputTarget:null,cssProps:{userSelect:"none",userDrag:"none",touchCallout:"none",tapHighlightColor:"rgba(0,0,0,0)"}};class k{constructor(e,t){this.options={...I,...t,cssProps:{...I.cssProps,...t.cssProps},inputTarget:t.inputTarget||e},this.handlers={},this.session={},this.recognizers=[],this.oldCssProps={},this.element=e,this.input=new B(this),this.touchAction=new f(this,this.options.touchAction),this.toggleCssProps(!0)}set(e){return Object.assign(this.options,e),e.touchAction&&this.touchAction.update(),e.inputTarget&&(this.input.destroy(),this.input.target=e.inputTarget,this.input.init()),this}stop(e){this.session.stopped=e?2:1}recognize(e){let t,{session:i}=this;if(i.stopped)return;this.session.prevented&&e.srcEvent.preventDefault();let{recognizers:r}=this,{curRecognizer:n}=i;(!n||n&&n.state&a.Recognized)&&(n=i.curRecognizer=null);let s=0;for(;s<r.length;)t=r[s],2!==i.stopped&&(!n||t===n||t.canRecognizeWith(n))?t.recognize(e):t.reset(),!n&&t.state&(a.Began|a.Changed|a.Ended)&&(n=i.curRecognizer=t),s++}get(e){let{recognizers:t}=this;for(let i=0;i<t.length;i++)if(t[i].options.event===e)return t[i];return null}add(e){if(Array.isArray(e)){for(let t of e)this.add(t);return this}let t=this.get(e.options.event);return t&&this.remove(t),this.recognizers.push(e),e.manager=this,this.touchAction.update(),e}remove(e){if(Array.isArray(e)){for(let t of e)this.remove(t);return this}let t="string"==typeof e?this.get(e):e;if(t){let{recognizers:e}=this,i=e.indexOf(t);-1!==i&&(e.splice(i,1),this.touchAction.update())}return this}on(e,t){if(!e||!t)return;let{handlers:i}=this;for(let r of c(e))i[r]=i[r]||[],i[r].push(t)}off(e,t){if(!e)return;let{handlers:i}=this;for(let r of c(e))t?i[r]&&i[r].splice(i[r].indexOf(t),1):delete i[r]}emit(e,t){let i=this.handlers[e]&&this.handlers[e].slice();if(!i||!i.length)return;t.type=e,t.preventDefault=function(){t.srcEvent.preventDefault()};let r=0;for(;r<i.length;)i[r](t),r++}destroy(){this.toggleCssProps(!1),this.handlers={},this.session={},this.input.destroy(),this.element=null}toggleCssProps(e){let{element:t}=this;if(t){for(let[i,r]of Object.entries(this.options.cssProps)){let n=function(e,t){let i=t[0].toUpperCase()+t.slice(1);for(let r of T){let n=r?r+i:t;if(n in e)return n}}(t.style,i);e?(this.oldCssProps[n]=t.style[n],t.style[n]=r):t.style[n]=this.oldCssProps[n]||""}e||(this.oldCssProps={})}}}let O=1;function P(e){return e&a.Cancelled?"cancel":e&a.Ended?"end":e&a.Changed?"move":e&a.Began?"start":""}class L{constructor(e){this.options=e,this.id=O++,this.state=a.Possible,this.simultaneous={},this.requireFail=[]}set(e){return Object.assign(this.options,e),this.manager.touchAction.update(),this}recognizeWith(e){let t;if(Array.isArray(e)){for(let t of e)this.recognizeWith(t);return this}if("string"==typeof e){if(!(t=this.manager.get(e)))throw Error(`Cannot find recognizer ${e}`)}else t=e;let{simultaneous:i}=this;return i[t.id]||(i[t.id]=t,t.recognizeWith(this)),this}dropRecognizeWith(e){let t;if(Array.isArray(e)){for(let t of e)this.dropRecognizeWith(t);return this}return(t="string"==typeof e?this.manager.get(e):e)&&delete this.simultaneous[t.id],this}requireFailure(e){let t;if(Array.isArray(e)){for(let t of e)this.requireFailure(t);return this}if("string"==typeof e){if(!(t=this.manager.get(e)))throw Error(`Cannot find recognizer ${e}`)}else t=e;let{requireFail:i}=this;return -1===i.indexOf(t)&&(i.push(t),t.requireFailure(this)),this}dropRequireFailure(e){let t;if(Array.isArray(e)){for(let t of e)this.dropRequireFailure(t);return this}if(t="string"==typeof e?this.manager.get(e):e){let e=this.requireFail.indexOf(t);e>-1&&this.requireFail.splice(e,1)}return this}hasRequireFailures(){return!!this.requireFail.find(e=>e.options.enable)}canRecognizeWith(e){return!!this.simultaneous[e.id]}emit(e){if(!e)return;let{state:t}=this;t<a.Ended&&this.manager.emit(this.options.event+P(t),e),this.manager.emit(this.options.event,e),e.additionalEvent&&this.manager.emit(e.additionalEvent,e),t>=a.Ended&&this.manager.emit(this.options.event+P(t),e)}tryEmit(e){this.canEmit()?this.emit(e):this.state=a.Failed}canEmit(){let e=0;for(;e<this.requireFail.length;){if(!(this.requireFail[e].state&(a.Failed|a.Possible)))return!1;e++}return!0}recognize(e){let t={...e};if(!this.options.enable){this.reset(),this.state=a.Failed;return}this.state&(a.Recognized|a.Cancelled|a.Failed)&&(this.state=a.Possible),this.state=this.process(t),this.state&(a.Began|a.Changed|a.Ended|a.Cancelled)&&this.tryEmit(t)}getEventNames(){return[this.options.event]}reset(){}}class M extends L{attrTest(e){let t=this.options.pointers;return 0===t||e.pointers.length===t}coherentTest(e){let t=this.options.coherent;return!t?.length||t.some(t=>{var i,r;return i=e,(void 0===(r=t).distance||i.distance>=r.distance)&&(void 0===r.distancePerPointer||i.distancePerPointer.length>0&&i.distancePerPointer.every(e=>e>=r.distancePerPointer))&&(void 0===r.movementDeltaTime||i.movementDeltaTime>=r.movementDeltaTime)&&(void 0===r.rotation||Math.abs(((i.rotation+180)%360+360)%360-180)>=r.rotation)&&(void 0===r.scale||Math.abs(i.scale-1)>=r.scale)})}process(e){let{state:t}=this,{eventType:i}=e,n=t&(a.Began|a.Changed),s=this.attrTest(e);return n&&(i&r.Cancel||!s)?t|a.Cancelled:n||s?i&r.End?t|a.Ended:t&a.Began?t|a.Changed:a.Began:a.Failed}}let C=["","start","move","end","cancel"];class R extends L{constructor(e={}){super({enable:!0,event:"doubleclickdrag",pointers:1,interval:500,time:350,threshold:28,dragThreshold:1,pixelsPerScale:120,...e}),this._tapStart=null,this._lastTap=null,this._drag=null,this._emittedStart=!1}getTouchAction(){return[u]}getEventNames(){return C.map(e=>this.options.event+e)}process(e){let{options:t}=this;return e.pointers.length!==t.pointers?(this.reset(),a.Failed):e.eventType&r.Start?this._handleStart(e):e.eventType&r.Move?this._handleMove(e):e.eventType&r.Cancel?this._handleEnd(e,!0):e.eventType&r.End?this._handleEnd(e,!1):a.Failed}reset(){this._tapStart=null,this._lastTap=null,this._drag=null,this._emittedStart=!1}emit(e){if(e){if(this.state===a.Began){if(!this._drag?.active||this._emittedStart)return;this._emittedStart=!0,this.manager.emit(`${this.options.event}start`,e),this.manager.emit(this.options.event,e);return}if(this.state===a.Changed){if(!this._emittedStart)return;this.manager.emit(`${this.options.event}move`,e),this.manager.emit(this.options.event,e);return}if(this.state===a.Ended){if(!this._emittedStart)return;this.manager.emit(this.options.event,e),this.manager.emit(`${this.options.event}end`,e),this._emittedStart=!1;return}if(this.state===a.Cancelled){if(!this._emittedStart)return;this.manager.emit(this.options.event,e),this.manager.emit(`${this.options.event}cancel`,e),this._emittedStart=!1}}}_handleStart(e){let t=this._getPointerId(e);return this._lastTap&&this._isTapMatch(e,this._lastTap)?(this._tapStart=null,this._lastTap=null,this._drag={startCenter:e.center,pointerId:t,active:!1},this._emittedStart=!1,a.Began):(this._tapStart={center:e.center,timeStamp:e.timeStamp,pointerId:t},this._lastTap=null,this._drag=null,this._emittedStart=!1,a.Failed)}_handleMove(e){if(!this._drag||!this._isSamePointer(e,this._drag.pointerId))return a.Failed;let t=this._drag.startCenter.y-e.center.y;return!this._drag.active&&Math.abs(t)<this.options.dragThreshold?a.Began:(this._drag.active=!0,e.scale=Math.pow(2,t/this.options.pixelsPerScale),this._emittedStart?a.Changed:a.Began)}_handleEnd(e,t){if(this._drag&&this._isSamePointer(e,this._drag.pointerId)){let{active:i,startCenter:r}=this._drag;if(this._drag=null,this._tapStart=null,this._lastTap=null,!i)return this._emittedStart=!1,a.Failed;let n=r.y-e.center.y;return e.scale=Math.pow(2,n/this.options.pixelsPerScale),t?a.Cancelled:a.Ended}return this._tapStart&&this._isSamePointer(e,this._tapStart.pointerId)?(this._isValidTap(e)?this._lastTap={center:e.center,timeStamp:e.timeStamp,pointerId:this._tapStart.pointerId}:this._lastTap=null,this._tapStart=null):t&&this.reset(),a.Failed}_isTapMatch(e,t){return e.timeStamp-t.timeStamp<=this.options.interval&&m(e.center,t.center)<=this.options.threshold}_isValidTap(e){return e.deltaTime<=this.options.time&&e.distance<=this.options.threshold}_getPointerId(e){return"pointerId"in e.srcEvent?e.srcEvent.pointerId:null}_isSamePointer(e,t){return null===t||this._getPointerId(e)===t}}class z extends L{constructor(e={}){super({enable:!0,event:"tap",pointers:1,taps:1,interval:300,time:250,threshold:9,posThreshold:10,...e}),this.pTime=null,this.pCenter=null,this._timer=null,this._input=null,this.count=0}getTouchAction(){return[u]}process(e){let{options:t}=this,i=e.pointers.length===t.pointers,n=e.distance<t.threshold,s=e.deltaTime<t.time;if(this.reset(),e.eventType&r.Start&&0===this.count)return this.failTimeout();if(n&&s&&i){if(e.eventType!==r.End)return this.failTimeout();let i=!this.pTime||e.timeStamp-this.pTime<t.interval,n=!this.pCenter||m(this.pCenter,e.center)<t.posThreshold;if(this.pTime=e.timeStamp,this.pCenter=e.center,n&&i?this.count+=1:this.count=1,this._input=e,0==this.count%t.taps)return this.hasRequireFailures()?(this._timer=setTimeout(()=>{this.state=a.Recognized,this.tryEmit(this._input)},t.interval),a.Began):a.Recognized}return a.Failed}failTimeout(){return this._timer=setTimeout(()=>{this.state=a.Failed},this.options.interval),a.Failed}reset(){clearTimeout(this._timer)}emit(e){this.state===a.Recognized&&(e.tapCount=this.count,this.manager.emit(this.options.event,e))}}class N extends M{constructor(){super(...arguments),this.wheelSession=null,this.wheelSessionUnsubscribe=null,this.handleWheelSessionEvent=e=>{"trackpad"===e.device&&this.handleTrackpadEvent(e)}}set(e){let{wheelSession:t,...i}=e;return t&&t!==this.wheelSession&&(this.wheelSessionUnsubscribe?.(),this.wheelSessionUnsubscribe=null,this.wheelSession=t),super.set(i),this.updateWheelSessionSubscription(),this}getTrackpadInput(e,t={}){let{srcEvent:i}=e,r=t.deltaX??e.deltaX,n=t.deltaY??e.deltaY,a=y(r,n),s=Math.sqrt(e.deltaX*e.deltaX+e.deltaY*e.deltaY);return{pointers:[i,i],changedPointers:[i,i],pointerType:"trackpad",srcEvent:i,eventType:e.eventType,timeStamp:e.timeStamp,deltaTime:e.deltaTime,center:e.center,deltaX:r,deltaY:n,angle:180*Math.atan2(n,r)/Math.PI,distance:Math.sqrt(r*r+n*n),distancePerPointer:[s,s],movementDeltaTime:e.deltaTime,scale:1,rotation:0,direction:a,offsetDirection:a,velocity:e.velocity,velocityX:e.velocityX,velocityY:e.velocityY,overallVelocity:e.overallVelocity,overallVelocityX:e.overallVelocityX,overallVelocityY:e.overallVelocityY,maxPointers:2,target:i.target||this.manager.element,additionalEvent:"",...t}}updateWheelSessionSubscription(){let e=!!(this.wheelSession&&this.options.enable&&this.options.trackpad&&2===this.options.pointers);e&&!this.wheelSessionUnsubscribe?this.wheelSessionUnsubscribe=this.wheelSession.on(this.handleWheelSessionEvent):!e&&this.wheelSessionUnsubscribe&&(this.wheelSessionUnsubscribe(),this.wheelSessionUnsubscribe=null)}}let F=["","start","move","end","cancel","up","down","left","right"];class U extends N{constructor(e={}){super({enable:!0,pointers:1,event:"pan",threshold:10,direction:n.All,trackpad:!1,coherent:[],...e}),this.trackpadGesture=!1,this.pX=null,this.pY=null}getTouchAction(){let{options:{direction:e}}=this,t=[];return e&n.Horizontal&&t.push("pan-y"),e&n.Vertical&&t.push("pan-x"),t}getEventNames(){return F.map(e=>this.options.event+e)}directionTest(e){let{options:t}=this,i=!0,{distance:r}=e,{direction:a}=e,s=e.deltaX,o=e.deltaY;return a&t.direction||(t.direction&n.Horizontal?(a=0===s?n.None:s<0?n.Left:n.Right,i=s!==this.pX,r=Math.abs(e.deltaX)):(a=0===o?n.None:o<0?n.Up:n.Down,i=o!==this.pY,r=Math.abs(e.deltaY))),e.direction=a,i&&r>t.threshold&&!!(a&t.direction)}attrTest(e){let t=!!(this.state&a.Began),i=!(this.options.coherent?.length&&e.eventType&(r.End|r.Cancel));return super.attrTest(e)&&(t||i&&this.coherentTest(e)&&this.directionTest(e))}emit(e){this.pX=e.deltaX,this.pY=e.deltaY;let t=n[e.direction].toLowerCase();t&&(e.additionalEvent=this.options.event+t),super.emit(e)}handleTrackpadEvent(e){e.isFirst&&(this.trackpadGesture=!e.srcEvent.ctrlKey,!this.trackpadGesture&&this.state&(a.Recognized|a.Cancelled|a.Failed)&&(this.state=a.Possible)),this.trackpadGesture&&(this.recognize(this.getTrackpadInput(e,{deltaX:-e.deltaX,deltaY:-e.deltaY,velocity:-e.velocity,velocityX:-e.velocityX,velocityY:-e.velocityY,overallVelocity:-e.overallVelocity,overallVelocityX:-e.overallVelocityX,overallVelocityY:-e.overallVelocityY})),e.isFinal&&(this.trackpadGesture=!1))}}let D=["","start","move","end","cancel","in","out"];class $ extends N{constructor(e={}){super({enable:!0,event:"pinch",threshold:0,pointers:2,trackpad:!1,coherent:[],...e}),this.trackpadGesture=!1}getTouchAction(){return["none"]}getEventNames(){return D.map(e=>this.options.event+e)}attrTest(e){let t=!!this.options.coherent?.length,i=!!(this.state&a.Began),n=!(t&&e.eventType&(r.End|r.Cancel));return super.attrTest(e)&&(i||n&&(t?this.coherentTest(e):Math.abs(e.scale-1)>this.options.threshold))}emit(e){if(1!==e.scale){let t=e.scale<1?"in":"out";e.additionalEvent=this.options.event+t}super.emit(e)}handleTrackpadEvent(e){e.isFirst&&(this.trackpadGesture=e.srcEvent.ctrlKey,!this.trackpadGesture&&this.state&(a.Recognized|a.Cancelled|a.Failed)&&(this.state=a.Possible)),this.trackpadGesture&&(this.recognize(this.getTrackpadInput(e,{deltaX:0,deltaY:0,velocity:0,velocityX:0,velocityY:0,overallVelocity:0,overallVelocityX:0,overallVelocityY:0,scale:Math.exp(-e.deltaY/100)})),e.isFinal&&(this.trackpadGesture=!1))}}class q{constructor(e,t,i){this.element=e,this.callback=t,this.options=i}listen(e,t){t?this.element.addEventListener(e,this.handleEvent,{passive:!1}):this.element.removeEventListener(e,this.handleEvent)}}let j=-1!==("u">typeof navigator&&navigator.userAgent?navigator.userAgent.toLowerCase():"").indexOf("firefox");class W extends q{constructor(e,t,i){i.enable=i.enable??!1,super(e,t,i),this.handleEvent=e=>{if(!this.options.enable)return;let t=e.deltaY;globalThis.WheelEvent&&(j&&e.deltaMode===globalThis.WheelEvent.DOM_DELTA_PIXEL&&(t/=globalThis.devicePixelRatio),e.deltaMode===globalThis.WheelEvent.DOM_DELTA_LINE&&(t*=40)),e.shiftKey&&t&&(t*=.25),this.callback({type:"wheel",center:{x:e.clientX,y:e.clientY},delta:-t,device:this.options.wheelSession?.device??"unknown",srcEvent:e,pointerType:"mouse",target:e.target})},i.enable&&(this.wheelSessionUnsubscribe=this.options.wheelSession?.on(()=>{}),this.listen("wheel",!0))}destroy(){this.listen("wheel",!1),this.wheelSessionUnsubscribe?.(),this.wheelSessionUnsubscribe=void 0}enableEventType(e,t){"wheel"===e&&this.options.enable!==t&&(this.options.enable=t,t&&!this.wheelSessionUnsubscribe&&(this.wheelSessionUnsubscribe=this.options.wheelSession?.on(()=>{})),this.listen("wheel",t),t||(this.wheelSessionUnsubscribe?.(),this.wheelSessionUnsubscribe=void 0))}}let V={classificationDelay:32,endDelay:80};class H{constructor(e,t={}){this.subscriptions=new Map,this.session=null,this.classificationTimer=null,this.endTimer=null,this.pressedControlKeys=new Set,this.listeningForControlKeys=!1,this.handleEvent=e=>{var t,i;let r,n;if(!this.hasSubscribers)return"unknown";let a=(t=e,i=this.pressedControlKeys.size>0,r=t.deltaX,n=t.deltaY,1===t.deltaMode&&(r*=40,n*=40),{event:t,timeStamp:t.timeStamp,deltaX:r,deltaY:n,isControlKeyDown:i}),s=this.session;if(s&&a.timeStamp-s.lastTimeStamp>=this.options.endDelay){if(this.end(),!this.hasSubscribers)return"unknown";s=null}s?(this.scheduleEnd(),this.addSample(s,a)):(s=this.startPendingSession(a),this.scheduleEnd());let{device:o}=s;return"unknown"===o&&"unknown"!==(o=Y(s.samples,!1))&&this.begin(s,o),o},this.finishClassification=()=>{if(this.classificationTimer=null,!this.session||"unknown"!==this.session.device)return;let e=this.session,t=Y(e.samples,!0);this.begin(e,"unknown"===t?"mouse":t)},this.end=()=>{if(!this.session)return;if("unknown"===this.session.device){let e=this.session,t=Y(e.samples,!0);this.begin(e,"unknown"===t?"mouse":t)}if(!this.session)return;let e=this.session;this.emit(r.End,e.lastEvent),this.reset()},this.handleKeyDown=e=>{"Control"===e.key&&this.pressedControlKeys.add(e.code||e.key)},this.handleKeyUp=e=>{"Control"===e.key&&(e.code?this.pressedControlKeys.delete(e.code):this.pressedControlKeys.clear())},this.handleWindowBlur=()=>{this.pressedControlKeys.clear()},this.element=e,this.options={...V,...t},this.element?.addEventListener("wheel",this.handleEvent,{passive:!0})}get hasSubscribers(){return this.subscriptions.size>0}get device(){return this.session?.device??"unknown"}on(e){let t={listener:e};return this.subscriptions.set(e,t),this.updateControlKeyEventListeners(),()=>{this.subscriptions.get(e)===t&&this.off(e)}}off(e){this.subscriptions.delete(e),this.updateControlKeyEventListeners(),this.hasSubscribers||this.reset()}cancel(){let e=this.session;e&&"unknown"!==e.device&&this.emit(r.Cancel,e.lastEvent),this.reset()}destroy(){this.cancel(),this.subscriptions.clear(),this.updateControlKeyEventListeners(),this.element?.removeEventListener("wheel",this.handleEvent)}startPendingSession(e){let t={samples:[e],device:"unknown",firstTimeStamp:e.timeStamp,lastTimeStamp:e.timeStamp,totalDeltaX:e.deltaX,totalDeltaY:e.deltaY,velocityX:0,velocityY:0,lastEvent:e.event};return this.session=t,this.classificationTimer=globalThis.setTimeout(this.finishClassification,this.options.classificationDelay),t}addSample(e,t){if(e.samples.push(t),e.lastTimeStamp=t.timeStamp,e.lastEvent=t.event,e.totalDeltaX+=t.deltaX,e.totalDeltaY+=t.deltaY,"unknown"!==e.device){let i=e.samples[e.samples.length-2],n=t.timeStamp-i.timeStamp;e.velocityX=n>0?t.deltaX/n:0,e.velocityY=n>0?t.deltaY/n:0,this.emit(r.Move,t.event,{velocityX:e.velocityX,velocityY:e.velocityY})}}begin(e,t){e.device=t,this.clearClassificationTimer(),this.emit(r.Start,e.samples[0].event);let i=e.lastTimeStamp-e.firstTimeStamp;e.velocityX=i>0?e.totalDeltaX/i:0,e.velocityY=i>0?e.totalDeltaY/i:0,this.emit(r.Move,e.lastEvent,{velocityX:e.velocityX,velocityY:e.velocityY})}scheduleEnd(){this.clearEndTimer(),this.endTimer=globalThis.setTimeout(this.end,this.options.endDelay)}emit(e,t,i){let n=this.session;if(!n||"unknown"===n.device)return;let a=e===r.Start,s=e===r.End||e===r.Cancel,o=a?n.firstTimeStamp:n.lastTimeStamp,l=a?0:Math.max(0,o-n.firstTimeStamp),u=a?0:n.totalDeltaX,f=a?0:n.totalDeltaY,c=l>0?u/l:0,d=l>0?f/l:0,p=a?0:i?.velocityX??n.velocityX,h=a?0:i?.velocityY??n.velocityY,_={eventType:e,device:n.device,srcEvent:t,timeStamp:o,center:{x:t.clientX,y:t.clientY},deltaX:u,deltaY:f,deltaTime:l,velocity:Math.abs(p)>Math.abs(h)?p:h,velocityX:p,velocityY:h,overallVelocity:Math.abs(c)>Math.abs(d)?c:d,overallVelocityX:c,overallVelocityY:d,isFirst:a,isFinal:s};for(let{listener:e}of[...this.subscriptions.values()])e(_)}reset(){this.clearClassificationTimer(),this.clearEndTimer(),this.session=null}clearClassificationTimer(){null!==this.classificationTimer&&(globalThis.clearTimeout(this.classificationTimer),this.classificationTimer=null)}clearEndTimer(){null!==this.endTimer&&(globalThis.clearTimeout(this.endTimer),this.endTimer=null)}updateControlKeyEventListeners(){let e=this.hasSubscribers,t="u">typeof window?window:globalThis.document?.defaultView;t&&e!==this.listeningForControlKeys&&(this.listeningForControlKeys=e,e?(t.addEventListener("keydown",this.handleKeyDown,!0),t.addEventListener("keyup",this.handleKeyUp,!0),t.addEventListener("blur",this.handleWindowBlur)):(t.removeEventListener("keydown",this.handleKeyDown,!0),t.removeEventListener("keyup",this.handleKeyUp,!0),t.removeEventListener("blur",this.handleWindowBlur),this.pressedControlKeys.clear()))}}function Y(e,t){return e.some(({event:e,isControlKeyDown:t})=>e.ctrlKey&&!t)?"trackpad":e.some(({event:e})=>0!==e.deltaMode)||e.some(X)||e.every(({event:e})=>{let t=e.wheelDelta;return void 0!==t&&Math.abs(t)%40==0})?"mouse":e.some(({deltaX:e})=>0!==e)||e.length>1&&function(e){for(let t=0;t<e.length;t++){let i=e[t];if(Math.abs(i.deltaX)>40||Math.abs(i.deltaY)>40||t>0&&i.timeStamp-e[t-1].timeStamp>40)return!1}return!0}(e)?"trackpad":t?"mouse":"unknown"}function X({event:e,deltaX:t,deltaY:i}){if(0!==t||0===i)return!1;if(Number.isInteger(Math.abs(i/4.000244140625)))return!0;let r=e.wheelDelta;return"number"==typeof r&&0!==r&&r%120==0}let Z=["mousedown","mousemove","mouseup","mouseover","mouseout","mouseenter","mouseleave"];class G extends q{constructor(e,t,i){super(e,t,{enable:!0,...i}),this.handleEvent=e=>{this.handleOverEvent(e),this.handleOutEvent(e),this.handleEnterEvent(e),this.handleLeaveEvent(e),this.handleMoveEvent(e)},this.pressed=!1;let{enable:r=!1}=this.options;this.enableMoveEvent=r,this.enableLeaveEvent=r,this.enableEnterEvent=r,this.enableOutEvent=r,this.enableOverEvent=r,r&&Z.forEach(e=>this.listen(e,!0))}destroy(){Z.forEach(e=>this.listen(e,!1))}enableEventType(e,t){switch(e){case"pointermove":this.enableMoveEvent!==t&&(this.enableMoveEvent=t,this.listen("mousedown",t),this.listen("mousemove",t),this.listen("mouseup",t));break;case"pointerover":this.enableOverEvent!==t&&(this.enableOverEvent=t,this.listen("mouseover",t));break;case"pointerout":this.enableOutEvent!==t&&(this.enableOutEvent=t,this.listen("mouseout",t));break;case"pointerenter":this.enableEnterEvent!==t&&(this.enableEnterEvent=t,this.listen("mouseenter",t));break;case"pointerleave":this.enableLeaveEvent!==t&&(this.enableLeaveEvent=t,this.listen("mouseleave",t))}}handleOverEvent(e){this.enableOverEvent&&"mouseover"===e.type&&this._emit("pointerover",e)}handleOutEvent(e){this.enableOutEvent&&"mouseout"===e.type&&this._emit("pointerout",e)}handleEnterEvent(e){this.enableEnterEvent&&"mouseenter"===e.type&&this._emit("pointerenter",e)}handleLeaveEvent(e){this.enableLeaveEvent&&"mouseleave"===e.type&&this._emit("pointerleave",e)}handleMoveEvent(e){if(this.enableMoveEvent)switch(e.type){case"mousedown":e.button>=0&&(this.pressed=!0);break;case"mousemove":0===e.buttons&&(this.pressed=!1),this.pressed||this._emit("pointermove",e);break;case"mouseup":this.pressed=!1}}_emit(e,t){this.callback({type:e,center:{x:t.clientX,y:t.clientY},srcEvent:t,pointerType:"mouse",target:t.target})}}let K=["keydown","keyup"];class Q extends q{constructor(e,t,i){super(e,t,{enable:!0,tabIndex:0,...i}),this.handleEvent=e=>{let t=e.target||e.srcElement;("INPUT"!==t.tagName||"text"!==t.type)&&"TEXTAREA"!==t.tagName&&(this.enableDownEvent&&"keydown"===e.type&&this.callback({type:"keydown",srcEvent:e,key:e.key,target:e.target}),this.enableUpEvent&&"keyup"===e.type&&this.callback({type:"keyup",srcEvent:e,key:e.key,target:e.target}))};let{enable:r=!1}=this.options;this.enableDownEvent=r,this.enableUpEvent=r,e.tabIndex=this.options.tabIndex,e.style.outline="none",r&&K.forEach(e=>this.listen(e,!0))}destroy(){K.forEach(e=>this.listen(e,!1))}enableEventType(e,t){"keydown"===e&&this.enableDownEvent!==t&&(this.enableDownEvent=t,this.listen(e,t)),"keyup"===e&&this.enableUpEvent!==t&&(this.enableUpEvent=t,this.listen(e,t))}}class J extends q{constructor(e,t,i){i.enable=i.enable??!1,super(e,t,i),this.handleEvent=e=>{this.options.enable&&this.callback({type:"contextmenu",center:{x:e.clientX,y:e.clientY},srcEvent:e,pointerType:"mouse",target:e.target})},i.enable&&this.listen("contextmenu",!0)}destroy(){this.listen("contextmenu",!1)}enableEventType(e,t){"contextmenu"===e&&this.options.enable!==t&&(this.options.enable=t,this.listen("contextmenu",t))}}let ee={pointerdown:1,pointermove:2,pointerup:4,mousedown:1,mousemove:2,mouseup:4},et={srcElement:"root",priority:0};class ei{constructor(e,t){this.handleEvent=e=>{if(this.isEmpty())return;let t=this._normalizeEvent(e),i=e.srcEvent.target;for(;i&&i!==t.rootElement;){if(this._emit(t,i),t.handled)return;i=i.parentNode}this._emit(t,"root")},this.eventManager=e,this.recognizerName=t,this.handlers=[],this.handlersByElement=new Map,this._active=!1}isEmpty(){return!this._active}add(e,t,i,r=!1,n=!1){let{handlers:a,handlersByElement:s}=this,o={...et,...i},l=s.get(o.srcElement);l||(l=[],s.set(o.srcElement,l));let u={type:e,handler:t,srcElement:o.srcElement,priority:o.priority};r&&(u.once=!0),n&&(u.passive=!0),a.push(u),this._active=this._active||!u.passive;let f=l.length-1;for(;f>=0&&!(l[f].priority>=u.priority);)f--;l.splice(f+1,0,u)}remove(e,t){let{handlers:i,handlersByElement:r}=this;for(let n=i.length-1;n>=0;n--){let a=i[n];if(a.type===e&&a.handler===t){i.splice(n,1);let e=r.get(a.srcElement);e.splice(e.indexOf(a),1),0===e.length&&r.delete(a.srcElement)}}this._active=i.some(e=>!e.passive)}_emit(e,t){let i=this.handlersByElement.get(t);if(i){let t=!1,r=()=>{e.handled=!0},n=()=>{e.handled=!0,t=!0},a=[];for(let s=0;s<i.length;s++){let{type:o,handler:l,once:u}=i[s];if(l({...e,type:o,stopPropagation:r,stopImmediatePropagation:n}),u&&a.push(i[s]),t)break}for(let e=0;e<a.length;e++){let{type:t,handler:i}=a[e];this.remove(t,i)}}}_normalizeEvent(e){let t=this.eventManager.getElement();return{...e,...function(e){let t=ee[e.srcEvent.type];if(!t)return null;let{buttons:i,button:r}=e.srcEvent,n=!1,a=!1,s=!1;return 2===t?(n=!!(1&i),a=!!(4&i),s=!!(2&i)):(n=0===r,a=1===r,s=2===r),{leftButton:n,middleButton:a,rightButton:s}}(e),...function(e,t){let i=e.center;if(!i)return null;let r=t.getBoundingClientRect(),n=r.width/t.offsetWidth||1,a=r.height/t.offsetHeight||1,s={x:(i.x-r.left-t.clientLeft)/n,y:(i.y-r.top-t.clientTop)/a};return{center:i,offsetCenter:s}}(e,t),preventDefault:()=>{e.srcEvent.preventDefault()},stopImmediatePropagation:null,stopPropagation:null,handled:!1,rootElement:t}}}class er{constructor(e=null,t={}){if(this._onBasicInput=e=>{this.manager.emit(e.srcEvent.type,e)},this._onOtherEvent=e=>{this.manager.emit(e.type,e)},this.options={recognizers:[],events:{},touchAction:"compute",tabIndex:0,cssProps:{},...t},this.events=new Map,this.element=e,this.wheelSession=new H(e),!e)return;for(let t of(this.manager=new k(e,this.options),this.options.recognizers)){let{recognizer:e,recognizeWith:i,requireFailure:r}=function(e){let t;if("recognizer"in e)return e;let i=Array.isArray(e)?[...e]:[e];return{recognizer:t="function"==typeof i[0]?new(i.shift())(i.shift()||{}):i.shift(),recognizeWith:"string"==typeof i[0]?[i[0]]:i[0],requireFailure:"string"==typeof i[1]?[i[1]]:i[1]}}(t);this.manager.add(e),i&&e.recognizeWith(i),r&&e.requireFailure(r)}this.manager.on("hammer.input",this._onBasicInput),this.wheelInput=new W(e,this._onOtherEvent,{enable:!1,wheelSession:this.wheelSession}),this.moveInput=new G(e,this._onOtherEvent,{enable:!1}),this.keyInput=new Q(e,this._onOtherEvent,{enable:!1,tabIndex:t.tabIndex}),this.contextmenuInput=new J(e,this._onOtherEvent,{enable:!1}),this.on(this.options.events)}getElement(){return this.element}destroy(){this.element?(this.wheelInput.destroy(),this.wheelSession.destroy(),this.moveInput.destroy(),this.keyInput.destroy(),this.contextmenuInput.destroy(),this.manager.destroy()):this.wheelSession.destroy()}on(e,t,i){this._addEventHandler(e,t,i,!1)}once(e,t,i){this._addEventHandler(e,t,i,!0)}watch(e,t,i){this._addEventHandler(e,t,i,!1,!0)}off(e,t){this._removeEventHandler(e,t)}emit(e){this.manager?.emit(e.type,e)}_toggleRecognizer(e,t){let{manager:i}=this;if(!i)return;let r=i.get(e);r&&(r.set({enable:t,wheelSession:this.wheelSession}),i.touchAction.update()),this.wheelInput?.enableEventType(e,t),this.moveInput?.enableEventType(e,t),this.keyInput?.enableEventType(e,t),this.contextmenuInput?.enableEventType(e,t)}_addEventHandler(e,t,i,r,n){if("string"!=typeof e){for(let[a,s]of(i=t,Object.entries(e)))this._addEventHandler(a,s,i,r,n);return}let{manager:a,events:s}=this;if(!a)return;let o=s.get(e);!o&&(o=new ei(this,this._getRecognizerName(e)||e),s.set(e,o),a&&a.on(e,o.handleEvent)),o.add(e,t,i,r,n),o.isEmpty()||this._toggleRecognizer(o.recognizerName,!0)}_removeEventHandler(e,t){if("string"!=typeof e){for(let[t,i]of Object.entries(e))this._removeEventHandler(t,i);return}let{events:i}=this,r=i.get(e);if(r&&(r.remove(e,t),r.isEmpty())){let{recognizerName:e}=r,t=!1;for(let r of i.values())if(r.recognizerName===e&&!r.isEmpty()){t=!0;break}t||this._toggleRecognizer(e,!1)}}_getRecognizerName(e){return this.manager.recognizers.find(t=>t.getEventNames().includes(e))?.options.event}}}}]);