import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CapabilityService, FileService } from '@lark-apaas/fullstack-nestjs-core';
import { registerTeachbackFileParser, publicTeachbackAttachmentError } from '../../../vendor/keling-server.cjs';
import type { TeachbackFileParseInput } from '../../../vendor/keling-server.cjs';

function record(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value);}
export function nativeTeachingFileContent(output:unknown,format:TeachbackFileParseInput['format']):string {
  if(format==='DOCX'){
    // ai-doc-parser 1.0.16 runtime returns {content}; no textual JSON guessing.
    if(!record(output)||typeof output.content!=='string')throw publicTeachbackAttachmentError({code:'INVALID_RESPONSE'});
    if(!output.content.trim())throw publicTeachbackAttachmentError({code:'NO_TEXT'});
    if(output.content.length>100_000)throw publicTeachbackAttachmentError({code:'CONTENT_TOO_LARGE'});
    return output.content;
  }
  if(!record(output)||typeof output.readable!=='boolean'||typeof output.visibleText!=='string'||typeof output.diagramDescription!=='string'||typeof output.uncertainties!=='string')throw publicTeachbackAttachmentError({code:'INVALID_RESPONSE'});
  if(!output.readable||!output.visibleText.trim()&&!output.diagramDescription.trim())throw publicTeachbackAttachmentError({code:'NO_TEXT'});
  const text=[output.visibleText.trim()&&'【图中文字】\n'+output.visibleText.trim(),output.diagramDescription.trim()&&'【图示结构】\n'+output.diagramDescription.trim(),output.uncertainties.trim()&&'【辨认不确定处】\n'+output.uncertainties.trim()].filter(Boolean).join('\n\n');
  if(text.length>100_000)throw publicTeachbackAttachmentError({code:'CONTENT_TOO_LARGE'});return text;
}

@Injectable()
export class NativeTeachbackFilesService implements OnModuleInit {
  private readonly logger=new Logger(NativeTeachbackFilesService.name);
  constructor(@Inject(CapabilityService)private readonly capabilities:CapabilityService,@Inject(FileService)private readonly files:FileService){}
  onModuleInit():void {registerTeachbackFileParser({formats:['DOCX','PNG','JPEG'],publicEnabled:true,parse:(input,signal)=>this.parse(input,signal)});}
  async parse(input:TeachbackFileParseInput,signal:AbortSignal):Promise<{text:string;parserVersion:string;extraction:'text'|'vision'}>{
    const document=input.format==='DOCX',instance=document?'keling-teachback-document':'keling-teachback-image',action=document?'parseDocToMarkdown':'imageToJson';
    let storedPath='',bucket='';
    try{
      signal.throwIfAborted();
      bucket=await this.files.getDefaultBucket();
      if(!bucket||bucket.endsWith('_static'))throw publicTeachbackAttachmentError({code:'NOT_CONFIGURED'});
      const extension=document?'docx':input.format==='PNG'?'png':'jpg';
      const path='teachback-private/'+randomUUID()+'.'+extension;
      const uploaded=await this.files.from(bucket).upload(input.bytes,{filePath:path,fileName:'teaching-reference.'+extension,contentType:document?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':input.format==='PNG'?'image/png':'image/jpeg',upsert:false,contentDisposition:'attachment'});
      if(uploaded.filePath!==path||uploaded.bucketID!==bucket)throw publicTeachbackAttachmentError({code:'INVALID_RESPONSE'});
      storedPath=path;
      signal.throwIfAborted();
      const signed=await this.files.from(bucket).createSignedUrl(storedPath,3600);
      let url:URL;try{url=new URL(signed);}catch{throw publicTeachbackAttachmentError({code:'INVALID_RESPONSE'});}
      if(url.protocol!=='https:'||url.username||url.password)throw publicTeachbackAttachmentError({code:'INVALID_RESPONSE'});
      signal.throwIfAborted();
      const output:unknown=await this.capabilities.load(instance).call(action,document?{fileUrl:[signed]}:{images:[signed]});
      signal.throwIfAborted();
      return {text:nativeTeachingFileContent(output,input.format),parserVersion:document?'miaoda-ai-doc-parser-1.0.16':'miaoda-ai-image-to-json-1.0.18',extraction:document?'text':'vision'};
    }catch(error){
      const safe=publicTeachbackAttachmentError(signal.aborted?signal.reason:error);
      this.logger.warn({event:'TEACHBACK_FILE_PARSE_FAILED',pluginInstanceId:instance,actionKey:action,code:safe.code});throw safe;
    }finally{
      // The source file is retained in the owned attachment record; this capability input is temporary.
      if(storedPath&&bucket)try{await this.files.from(bucket).remove([storedPath]);}catch{this.logger.warn({event:'TEACHBACK_TEMP_FILE_CLEANUP_FAILED'});}
    }
  }
}
