import type {PlanetQuestion} from '@keling/shared';

/** Fixed validator messages only: actionable repair feedback without generated text. */
export const questionMediaValidationReasons = [
 '题面图示格式无效','题面材料文字长度无效','题面图示坐标超出画布','题面图示配色无效','题面图示参数无效','题面链接最多两条','题面链接须引用实际检索资料和连续原文','题面图示须包含1至32个图形元素','题面矩形超出画布','题面椭圆超出画布','题面折线须包含2至12个点','题面图示文字样式无效','题面图示类型无效','题面材料不能为空',
] as const;

export const planetQuestionMediaInstructions=`题面可以选用materials展示作答所需外链摘录和简单示意图，不是答案或全套参考资料列表。按教学价值选择，不为凑数量每题都画；适合观察结构、比较或位置推理时优先配1至2幅图，并与图提出的问题相互对应。用户要求图或链接时，在来源和内容支持的范围内提供。
materials.links最多2条，每条{sourceId,label,excerpt}，sourceId必须属于本题实际research，label为中性短标题(≤60字)，excerpt为该source.snippet中的连续逐字原文(≤600字)，不拼接改写。网址由程序按sourceId生成，绝不生成url或其他网址字段。必需条件必须同时在摘录、题干或图中给足，不要求用户打开页面才能猜答案；链接仅供查看原文，不声称已经读过全文。
materials.diagram={title,description,elements}，title≤80字，description≤800字，客观说明可见信息作为文字替代，不给正确选项、解题步骤或答案。elements最多32项，画布固定600宽×360高，所有图形在边界内，留20像素边距。只能以下五种安全元素：{kind:'rect',x,y,width,height,tone}；{kind:'ellipse',cx,cy,rx,ry,tone}；{kind:'line',x1,y1,x2,y2,tone,arrow?:boolean}；{kind:'polyline',points:[{x,y}],tone,closed?:boolean}（2至12点）；{kind:'text',x,y,text,tone,size,align}。tone仅ink/mint/gold/paper，size仅small/normal/large（16/20/26像素），align仅start/middle/end。text每项≤30字，坐标表示文字基线锚点，要根据字数与字号留足横向空间，中文按每字一字号估算，不重叠或越界；长说明放description而非塞进图。图层按数组顺序，先面后线再文字，主文字用ink深色，paper仅用于深色底。矩形/椭圆填充主题色；polyline只描边不填充；arrow:true是线终点的箭头。
不要输出SVG/HTML/脚本、图片网址、base64或额外类型。图形只表达实际来源或题面明确给定的示意条件，比例不代表真实量值时须写“不按比例”。不要画无依据的运动标线、球门或把本方/对方颠倒；图中文字、箭头方向、数量和尺寸必须与题干、选项、解析一致，不能靠图泄露正确答案。没有需要时整个materials省略，不输出空对象。`;

export const planetQuestionMediaReviewInstructions=`同时审核每题materials：links的excerpt必须忠实于来源并在题面可见，链接标签不能误称官方或泄露答案。diagram是程序绘制的数据而非图片来源：逐项检查坐标、文字、线的箭头终点、相对位置/数量与description、题干及解析是否一致。不能只读文字替代而忽略元素数据；没有按比例的图不得用于直接测量推断。题面图与摘录须给足作答条件，但不要预先写正确选项或解析。发现矛盾按question报告ANSWER_EXPLANATION_CONFLICT，缺依据报SOURCE_SUPPORT_MISSING，关键条件丢失报UNCERTAINTY_DROPPED。question类evidence也允许逐字引用该题materials中的link label/excerpt、diagram title/description、text元素text；不把序列化JSON或自行推算的数字当原文。`;

export function questionMediaTextFields(question:Pick<PlanetQuestion,'materials'>):string[]{
 const m=question.materials;if(!m)return[];return[...(m.links??[]).flatMap(link=>[link.label,link.excerpt]),...(m.diagram?[m.diagram.title,m.diagram.description,...m.diagram.elements.flatMap(e=>e.kind==='text'?[e.text]:[])]:[])];
}
