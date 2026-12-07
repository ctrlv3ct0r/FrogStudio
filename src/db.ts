import type {Asset,Project} from "./types";
const DB_NAME="frogstudio-workspace"; const DB_VERSION=1;
function openDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("projects"))db.createObjectStore("projects",{keyPath:"id"});if(!db.objectStoreNames.contains("assets"))db.createObjectStore("assets",{keyPath:"id"});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function request<T>(store:string,mode:IDBTransactionMode,run:(s:IDBObjectStore)=>IDBRequest):Promise<T>{return openDB().then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);const req=run(tx.objectStore(store));req.onsuccess=()=>resolve(req.result as T);req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error);}));}
export const saveProject=(p:Project)=>request<void>("projects","readwrite",s=>s.put(p));
export const getProject=(id:string)=>request<Project|undefined>("projects","readonly",s=>s.get(id));
export const saveAsset=(a:Asset)=>request<void>("assets","readwrite",s=>s.put(a));
export const getAsset=(id:string)=>request<Asset|undefined>("assets","readonly",s=>s.get(id));
export const listAssets=()=>request<Asset[]>("assets","readonly",s=>s.getAll());
export const deleteAsset=(id:string)=>request<void>("assets","readwrite",s=>s.delete(id));
export function blobToDataURL(blob:Blob):Promise<string>{return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});}
export async function dataURLToBlob(url:string):Promise<Blob>{const r=await fetch(url);return r.blob();}
export async function exportWorkspace(project:Project,assets:Asset[]){const serialized=[];for(const a of assets){serialized.push({...a,blob:a.blob?await blobToDataURL(a.blob):undefined});}return JSON.stringify({format:"frogstudio-project",version:1,project,assets:serialized},null,2);}
export async function importWorkspace(text:string):Promise<{project:Project;assets:Asset[]}>{const raw=JSON.parse(text);if(raw.format!=="frogstudio-project"||!raw.project||!Array.isArray(raw.assets))throw new Error("Это не файл проекта FrogStudio.");const assets:Asset[]=[];for(const a of raw.assets){assets.push({...a,blob:typeof a.blob==="string"?await dataURLToBlob(a.blob):undefined});}return {project:raw.project as Project,assets};}