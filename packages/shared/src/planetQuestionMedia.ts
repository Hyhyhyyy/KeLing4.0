/** Safe drawing data: fixed 600 x 360 canvas; no model-authored SVG, HTML or remote images. */
export type PlanetDiagramTone = 'ink'|'mint'|'gold'|'paper';
export type PlanetDiagramPoint = {x:number;y:number};
export type PlanetDiagramElement =
 | {kind:'rect';x:number;y:number;width:number;height:number;tone:PlanetDiagramTone}
 | {kind:'ellipse';cx:number;cy:number;rx:number;ry:number;tone:PlanetDiagramTone}
 | {kind:'line';x1:number;y1:number;x2:number;y2:number;tone:PlanetDiagramTone;arrow?:boolean}
 | {kind:'polyline';points:PlanetDiagramPoint[];tone:PlanetDiagramTone;closed?:boolean}
 | {kind:'text';x:number;y:number;text:string;tone:PlanetDiagramTone;size:'small'|'normal'|'large';align:'start'|'middle'|'end'};
export type PlanetQuestionDiagram = {title:string;description:string;elements:PlanetDiagramElement[]};
export type PlanetQuestionMaterials = {
 links?:{sourceId:string;label:string;excerpt:string}[];
 diagram?:PlanetQuestionDiagram;
};
export const PLANET_DIAGRAM_WIDTH=600;
export const PLANET_DIAGRAM_HEIGHT=360;
export const PLANET_DIAGRAM_COLORS:Record<PlanetDiagramTone,string>={ink:'#18354A',mint:'#71BDA7',gold:'#EBC769',paper:'#FFF6DF'};
export const PLANET_DIAGRAM_TEXT_SIZES={small:16,normal:20,large:26} as const;
const obj=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('题面图示格式无效');return v as Record<string,unknown>;};
const str=(v:unknown,max:number)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw new Error('题面材料文字长度无效');return v.trim();};
const num=(v:unknown,max:number,min=0)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw new Error('题面图示坐标超出画布');return v;};
const tone=(v:unknown):PlanetDiagramTone=>{if(!Object.prototype.hasOwnProperty.call(PLANET_DIAGRAM_COLORS,String(v)))throw new Error('题面图示配色无效');return v as PlanetDiagramTone;};
const flag=(v:unknown)=>{if(v!==undefined&&typeof v!=='boolean')throw new Error('题面图示参数无效');return v as boolean|undefined;};
export function validatePlanetQuestionMaterials(raw:unknown,sources:{id:string;snippet:string}[]):PlanetQuestionMaterials{
 const m=obj(raw),out:PlanetQuestionMaterials={};
 if(m.links!==undefined){
  if(!Array.isArray(m.links)||!m.links.length||m.links.length>2)throw new Error('题面链接最多两条');
  const seen=new Set<string>();out.links=m.links.map(value=>{const link=obj(value),sourceId=str(link.sourceId,100),source=sources.find(s=>s.id===sourceId),excerpt=str(link.excerpt,600);if(!source||seen.has(sourceId)||!source.snippet.includes(excerpt))throw new Error('题面链接须引用实际检索资料和连续原文');seen.add(sourceId);return{sourceId,label:str(link.label,60),excerpt};});
 }
 if(m.diagram!==undefined){
  const d=obj(m.diagram);if(!Array.isArray(d.elements)||d.elements.length<1||d.elements.length>32)throw new Error('题面图示须包含1至32个图形元素');
  const elements:PlanetDiagramElement[]=d.elements.map(value=>{
   const e=obj(value),t=tone(e.tone);
   if(e.kind==='rect'){const x=num(e.x,600),y=num(e.y,360),width=num(e.width,600,1),height=num(e.height,360,1);if(x+width>600||y+height>360)throw new Error('题面矩形超出画布');return{kind:'rect',x,y,width,height,tone:t};}
   if(e.kind==='ellipse'){const cx=num(e.cx,600),cy=num(e.cy,360),rx=num(e.rx,300,1),ry=num(e.ry,180,1);if(cx-rx<0||cx+rx>600||cy-ry<0||cy+ry>360)throw new Error('题面椭圆超出画布');return{kind:'ellipse',cx,cy,rx,ry,tone:t};}
   if(e.kind==='line')return{kind:'line',x1:num(e.x1,600),y1:num(e.y1,360),x2:num(e.x2,600),y2:num(e.y2,360),tone:t,...(e.arrow!==undefined?{arrow:flag(e.arrow)}:{})};
   if(e.kind==='polyline'){if(!Array.isArray(e.points)||e.points.length<2||e.points.length>12)throw new Error('题面折线须包含2至12个点');return{kind:'polyline',points:e.points.map(p=>{const point=obj(p);return{x:num(point.x,600),y:num(point.y,360)};}),tone:t,...(e.closed!==undefined?{closed:flag(e.closed)}:{})};}
   if(e.kind==='text'){if(!['small','normal','large'].includes(String(e.size))||!['start','middle','end'].includes(String(e.align)))throw new Error('题面图示文字样式无效');return{kind:'text',x:num(e.x,580,20),y:num(e.y,338,22),text:str(e.text,30),tone:t,size:e.size as 'small'|'normal'|'large',align:e.align as 'start'|'middle'|'end'};}
   throw new Error('题面图示类型无效');
  });
  out.diagram={title:str(d.title,80),description:str(d.description,800),elements};
 }
 if(!out.links&&!out.diagram)throw new Error('题面材料不能为空');return out;
}
