// Keep the current source-scope checks in hosted capability prompts as well as BYOK.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function paragraph(file,prefix){const lines=fs.readFileSync(path.join(root,file),'utf8').split(/\r?\n/).filter(s=>s.startsWith(prefix));if(lines.length!==1)throw Error('Ambiguous source guidance');return lines[0];}
const generation=['资料的适用范围必须','恢复输入recovery'].map(prefix=>paragraph('apps/server/src/learning/planetEnhancement.ts',prefix));
const review=['逐段复核概述','检查相对方位时','规则纠正必须有实际条款'].map(prefix=>paragraph('apps/server/src/learning/planetReview.ts',prefix));
const list=[...['keling-learning-planet','keling-learning-question','keling-learning-similar-questions'].map(id=>[id,generation]),['keling-planet-content-review',review]];
for(const[id,rules]of list){const file=path.join(root,'deploy/miaoda/server/capabilities',id+'.json'),value=JSON.parse(fs.readFileSync(file,'utf8'));for(const rule of rules){if(process.argv.includes('--check')){if(!value.formValue.prompt.includes(rule))throw Error('Hosted guidance drift: '+id);}else{const prefix=rule.slice(0,10);value.formValue.prompt=value.formValue.prompt.split('\n').filter(line=>!line.startsWith(prefix)).join('\n')+'\n'+rule;}}if(!process.argv.includes('--check'))fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');}
console.log(process.argv.includes('--check')?'Hosted scope guidance matches source.':'Updated hosted scope guidance.');
