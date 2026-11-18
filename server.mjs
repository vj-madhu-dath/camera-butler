import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {allowed} from './routes.js';
const root=fileURLToPath(new URL('.',import.meta.url));
const types={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',wasm:'application/wasm',tflite:'application/octet-stream',jpg:'image/jpeg',xml:'application/xml',txt:'text/plain'};
const port=Number(process.env.PORT||4173);
http.createServer(async(req,res)=>{try{if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end('Method not allowed');}const path=new URL(req.url,'http://localhost').pathname;const file=allowed[path];if(!file){res.writeHead(404);return res.end('Not found');}const body=await readFile(root+file);res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','Content-Length':body.length,'Referrer-Policy':'no-referrer'});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(500);res.end('Unable to load app');}}).listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`Camera Butler: http://localhost:${port}`));
