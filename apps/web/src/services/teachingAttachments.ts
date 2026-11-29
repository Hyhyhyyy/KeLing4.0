import type { TeachbackAttachment, TeachbackAttachmentCapabilities, TeachbackAttachmentFormat, TeachbackAttachmentInput, TeachbackAttachmentSelection, TeachbackAttachmentSnapshot } from '@keling/shared';

export const attachmentExtensions:Record<TeachbackAttachmentFormat,string[]>={TEXT:['.txt'],MARKDOWN:['.md','.markdown'],PDF:['.pdf'],DOCX:['.docx'],PNG:['.png'],JPEG:['.jpg','.jpeg']};
export const attachmentFormatNames:Record<TeachbackAttachmentFormat,string>={TEXT:'TXT',MARKDOWN:'Markdown',PDF:'文字 PDF',DOCX:'Word',PNG:'PNG 图片',JPEG:'JPEG 图片'};
export function attachmentFormat(name:string):TeachbackAttachmentFormat|undefined{return (Object.keys(attachmentExtensions) as TeachbackAttachmentFormat[]).find(format=>attachmentExtensions[format].some(extension=>name.toLowerCase().endsWith(extension)));}
export async function attachmentFileInput(file:File,capabilities:TeachbackAttachmentCapabilities,clientRequestId:string):Promise<TeachbackAttachmentInput>{
  const format=attachmentFormat(file.name);
  if(!format||!capabilities.formats.includes(format))throw new Error('当前服务暂不支持这个文件格式。');
  if(!file.size)throw new Error('文件是空的，请选择有内容的文件。');
  if(file.size>capabilities.maxFileBytes)throw new Error(`文件超过 ${Math.floor(capabilities.maxFileBytes/1024)} KB，请缩小后重试。`);
  const base={clientRequestId,name:file.name,format};
  if(format==='TEXT'||format==='MARKDOWN')return {...base,text:await file.text()};
  const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let start=0;start<bytes.length;start+=8192)binary+=String.fromCharCode(...bytes.subarray(start,start+8192));return {...base,base64:btoa(binary)};
}
export function attachmentSpanText(attachment:TeachbackAttachment,id:string):string{const span=attachment.spans.find(item=>item.id===id);return span?(attachment.content||'').slice(span.startUtf16,span.endUtf16):'';}
export function selectedAttachmentChars(attachments:TeachbackAttachment[],selection:TeachbackAttachmentSelection[]):number{return selection.reduce((total,item)=>{const attachment=attachments.find(file=>file.id===item.attachmentId&&file.contentHash===item.contentHash);return total+(attachment?item.spanIds.reduce((sum,id)=>sum+attachmentSpanText(attachment,id).length,0):0);},0);}
export function snapshotSelections(snapshots:TeachbackAttachmentSnapshot[]=[]):TeachbackAttachmentSelection[]{return snapshots.map(snapshot=>({attachmentId:snapshot.attachmentId,contentHash:snapshot.contentHash,spanIds:snapshot.spans.map(span=>span.id)}));}
