import {Client,handle_file} from "@gradio/client";
export const WAN_SPACE="zerogpu-aoti/wan2-2-fp8da-aoti-faster";
export interface GenerationOptions {image:Blob;prompt:string;negativePrompt:string;steps:number;duration:number;guidance:number;guidance2:number;seed:number;randomize:boolean;onStatus:(message:string)=>void}
export interface GenerationResult {video:Blob;seed:number;fileName:string}
let clientCache:{space:string;client:Client}|null=null;
function directSpaceUrl(space:string){
  if(/^https?:\/\//i.test(space)) return space.replace(/\/$/,"");
  const parts=space.split("/").filter(Boolean);
  if(parts.length!==2) throw new Error("Space ID должен иметь формат owner/name или быть полным HTTPS URL.");
  return "https://"+parts[0]+"-"+parts[1]+".hf.space";
}
async function getClient(space:string){
  if(clientCache?.space===space) return clientCache.client;
  const url=directSpaceUrl(space);
  try{
    const client=await Client.connect(url,{events:["data","status"]});
    clientCache={space,client};
    return client;
  }catch(error:any){
    const detail=String(error?.message??error);
    throw new Error("Не удалось подключиться к Gradio Space напрямую ("+url+"). "+detail+" Проверь доступность Space и сетевой доступ к hf.space.");
  }
}
function extractVideo(data:any):any{if(typeof data==="string")return /\.(mp4|webm|mov)(\?|$)/i.test(data)?data:null;if(Array.isArray(data)){for(const item of data){const found=extractVideo(item);if(found)return found;}return null;}if(!data||typeof data!=="object")return null;if(data.mime_type?.startsWith("video/")||data.mimeType?.startsWith("video/")||/\.(mp4|webm|mov)(\?|$)/i.test(String(data.path??data.url??"")))return data;for(const value of Object.values(data)){const found=extractVideo(value);if(found)return found;}return null;}
async function toBlob(file:any,space:string):Promise<Blob>{if(file instanceof Blob)return file;const raw=typeof file==="string"?file:(file?.url??file?.path??file?.name);if(!raw)throw new Error("Gradio вернул ответ без видеофайла.");const host=space.replace("/","-")+".hf.space";const url=/^https?:\/\//i.test(raw)?raw:raw.startsWith("/file=")?"https://"+host+raw:raw.startsWith("/")?"https://"+host+"/file="+encodeURIComponent(raw):"https://"+host+"/file="+encodeURIComponent(raw);const response=await fetch(url);if(!response.ok)throw new Error("Не удалось скачать видео из Space: HTTP "+response.status);return await response.blob();}
export async function generateWan(space:string,options:GenerationOptions):Promise<GenerationResult>{const c=await getClient(space);const image=handle_file(new File([options.image],"start-frame.png",{type:options.image.type||"image/png"}));options.onStatus("Отправка стартового кадра и промпта в очередь…");const submission=c.submit("/generate_video",[image,options.prompt,options.steps,options.negativePrompt,options.duration,options.guidance,options.guidance2,options.seed,options.randomize]);let resultData:any=null;for await(const event of submission as any){if(event.type==="status"){const s=event;const stage=String(s.stage??"").toLowerCase();if(stage==="pending")options.onStatus(s.position!=null?"В очереди Hugging Face · позиция "+(s.position+1):"Ожидание свободной GPU…");else if(stage==="generating")options.onStatus("Модель выполняет генерацию…"+(s.progress_data?.length?" Обновление прогресса получено.":""));else if(stage==="error")throw new Error(s.message||"Gradio сообщил об ошибке задания.");}if(event.type==="data")resultData=event.data;}if(!resultData)throw new Error("Задание завершилось без события с результатом.");options.onStatus("Скачивание и сохранение готового видео…");const videoFile=extractVideo(resultData);if(!videoFile)throw new Error("Space завершил запрос, но не вернул распознаваемый видеофайл. Ответ: "+JSON.stringify(resultData).slice(0,800));const blob=await toBlob(videoFile,space);if(!blob.type.startsWith("video/")&&blob.size<1000)throw new Error("Полученный файл не похож на видео.");const seed=Number(Array.isArray(resultData)?resultData[1]:undefined);return {video:blob,seed:Number.isFinite(seed)?seed:options.seed,fileName:"scene-"+Date.now()+".mp4"};}
export function clearWanConnection(){clientCache=null;}
