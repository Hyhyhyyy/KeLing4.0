const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const file=require.resolve('../src/learning/topicResearch.ts'),mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;
mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,file);
const {researchTopic,topicQueries,safeSourceUrl,normalizeSearchResults,registerTopicResearchProvider}=mod.exports;
const input={subject:'某个新词',level:'入门',goal:'了解用法',contextMode:'auto'};
const rows=[1,2].map(i=>({title:'来源'+i,url:`https://example.org/article/${i}`,summary:'这是来源中的实际摘要，用于验证引用保留，不代表任何真实知识。',publish_time:'2026-11-28'}));
test('only original search rows become stable source IDs; merge and deduplicate two queries',async()=>{
 const queries=[];const result=await researchTopic(input,undefined,async q=>{queries.push(q);return {results:rows};});
 assert.equal(queries.length,2);assert.equal(result.status,'grounded');assert.deepEqual(result.sources.map(x=>x.id),['s1','s2']);assert.equal(result.sources[0].snippet,rows[0].summary);assert.equal(result.sources[0].url,rows[0].url);assert.equal(result.sources[0].publishedAt,'2026-11-28');
});
test('unconfigured, failed, malformed, empty and insufficient searches remain distinct',async()=>{
 registerTopicResearchProvider(undefined);assert.equal((await researchTopic(input)).status,'unavailable');
 for(const f of [async()=>{throw new Error('secret dependency detail');},async()=>({summary:'Model prose is not a source list'})])assert.equal((await researchTopic(input,undefined,f)).status,'unavailable');
 assert.equal((await researchTopic(input,undefined,async()=>({results:[]}))).status,'insufficient');
 assert.equal((await researchTopic(input,undefined,async()=>({results:[rows[0]]}))).status,'insufficient');
});
test('rank interleaving considers both query intents, deduplicates overlaps and fills from the available query',async()=>{
 const make=(label,count)=>Array.from({length:count},(_,i)=>({...rows[0],title:label+i,url:`https://example.org/${label}/${i}`}));
 let call=0;const mixed=await researchTopic(input,undefined,async()=>({results:make(call++===0?'meaning':'context',10)}));
 assert.deepEqual(mixed.sources.map(s=>new URL(s.url).pathname),Array.from({length:5},(_,i)=>[`/meaning/${i}`,`/context/${i}`]).flat());
 assert.deepEqual(mixed.sources.map(s=>s.id),Array.from({length:10},(_,i)=>'s'+(i+1)));
 call=0;const overlap=await researchTopic(input,undefined,async()=>({results:call++===0?make('shared',8):[...make('shared',3),...make('context',8)]}));
 assert.equal(overlap.sources.length,10);assert.equal(new Set(overlap.sources.map(s=>s.url)).size,10);assert.ok(overlap.sources.some(s=>s.url.includes('/context/')));
 for(const missing of ['empty','failed']){call=0;const filled=await researchTopic(input,undefined,async()=>{if(call++===0){if(missing==='failed')throw new Error('test search failure');return {results:[]};}return {results:make('available',12)};});assert.equal(filled.status,'grounded');assert.equal(filled.sources.length,10);}
});
test('source URLs exclude executable schemes, credentials, localhost and literal IP addresses',()=>{
 for(const url of ['javascript:alert(1)','file:///etc/passwd','https://user:pass@example.com/a','http://127.0.0.1/a','http://2130706433/a','https://[::1]/','http://localhost','http://a.internal/','https://a.local/'])assert.equal(safeSourceUrl(url),undefined,url);
 assert.equal(safeSourceUrl('https://example.org/a#top'),'https://example.org/a');
 assert.equal(normalizeSearchResults({results:[...rows,{title:'empty',url:'https://example.org/b',summary:''},{title:'private',url:'http://127.0.0.1/a',summary:'x'.repeat(50)}]}).length,2);
});
test('topic analysis is general, preserves an abstract term and respects explicit context',()=>{
 assert.ok(topicQueries({...input,subject:'奶龙学'}).queries.every(q=>q.includes('奶龙学')));
 assert.match(topicQueries({...input,subject:'奶龙学'}).intent,/网络语境/);assert.match(topicQueries({...input,subject:'奶龙学'}).queries.join(' '),/网络用法/);
 assert.match(topicQueries({...input,subject:'苹果'}).intent,/常见含义.*专业用法.*网络语境/);
 assert.ok(topicQueries({...input,subject:'苹果',contextMode:'internet_culture'}).queries[0].includes('网络流行语'));
 assert.ok(topicQueries({...input,subject:'经济学',contextMode:'general'}).queries[0].includes('可靠资料'));
 assert.ok(!topicQueries({...input,subject:'经济学',contextMode:'general'}).queries[0].includes('流行语'));
 for(const subject of ['抽象代数','抽象概念','计算机网络'])assert.ok(!topicQueries({...input,subject}).queries[0].includes('网络流行语'),subject);
 assert.ok(topicQueries({...input,subject:'抽象文化'}).queries[0].includes('网络流行语'));
});
test('caller cancellation stops uncooperative search without generating fake fallback sources',async()=>{
 const c=new AbortController();const work=researchTopic(input,c.signal,async()=>new Promise(()=>{}));c.abort();await assert.rejects(work);
});
test('only unanimous known search failures expose a safe cause; mixed or opaque failures do not invent one',async()=>{
 for(const [provider,code]of [[async()=>{throw {status:429,message:'private-search-key'};},'PROVIDER_LIMIT'],[async()=>{throw {name:'TimeoutError',message:'private-search-key'};},'TIMEOUT'],[async()=>({wrong:true}),'INVALID_RESPONSE']]){
  const result=await researchTopic(input,undefined,provider);assert.equal(result.status,'unavailable');assert.equal(result.failure.code,code);assert.equal(result.failure.stage,'research');assert.ok(!JSON.stringify(result).includes('private-search-key'));
 }
 let calls=0;const mixed=await researchTopic(input,undefined,async()=>{throw {status:++calls===1?429:403};});assert.equal(mixed.failure,undefined);assert.equal(mixed.status,'unavailable');
});
test('sports and theatre use relevant original sources without narrowing all learning to papers',()=>{
 const sport=topicQueries({...input,subject:'飞盘',goal:'了解不同玩法与2026赛季'});assert.match(sport.intent,/不同玩法/);assert.match(sport.queries.join(' '),/协会.*官方规则/);assert.match(sport.queries.join(' '),/主办方.*规则版本.*日期/);
 const theatre=topicQueries({...input,subject:'音乐剧',goal:'了解舞台表演'});assert.match(theatre.intent,/不缩减为普通音乐作品/);assert.match(theatre.queries.join(' '),/剧院.*制作方/);assert.match(theatre.queries.join(' '),/主创访谈.*节目册/);
 assert.match(topicQueries({...input,subject:'音乐剧梗学',contextMode:'internet_culture'}).queries[0],/网络流行语/);
 assert.match(topicQueries({...input,subject:'陶艺'}).queries.join(' '),/创作者.*可靠媒体.*实践/);
 assert.ok(topicQueries({...input,subject:'计算机',purpose:'artwork'}).queries.every(q=>!q.includes('角色')));
});
test('empty or narrow results receive at most one distinct fallback query and retain actual sources',async()=>{
 const calls=[];const result=await researchTopic(input,undefined,async q=>{calls.push(q);return {results:calls.length<3?[rows[0]]:rows};});
 assert.equal(calls.length,3);assert.equal(new Set(calls).size,3);assert.deepEqual(result.queries,calls);assert.equal(result.status,'grounded');assert.deepEqual(result.sources.map(s=>s.url),rows.map(s=>s.url));
 let count=0;const empty=await researchTopic(input,undefined,async()=>{count++;return{results:[]};});assert.equal(count,3);assert.equal(empty.status,'insufficient');assert.equal(empty.sources.length,0);
});
test('network and timeout recovery is bounded; auth, rate limit, malformed and opaque failures are not blindly retried',async()=>{
 for(const error of [{code:'ECONNRESET'},{name:'TimeoutError'}]){let count=0;const result=await researchTopic(input,undefined,async()=>{if(++count<3)throw error;return{results:rows};});assert.equal(count,3);assert.equal(result.status,'grounded');}
 for(const error of [{status:401},{status:403},{status:429},new Error('opaque-secret')]){let count=0;const result=await researchTopic(input,undefined,async()=>{count++;throw error;});assert.equal(count,2);assert.equal(result.status,'unavailable');assert.ok(!JSON.stringify(result).includes('opaque-secret'));}
 let count=0;await researchTopic(input,undefined,async()=>{count++;return{wrong:true};});assert.equal(count,2);
});
test('one substantial excerpt remains a narrow uncorroborated candidate, never an invented second source',async()=>{
 let count=0;const row={...rows[0],summary:'仅用于测试单一来源长度和范围说明，不代表权威事实。'.repeat(30)};
 const result=await researchTopic(input,undefined,async()=>{count++;return{results:[row]};});assert.equal(count,3);assert.equal(result.status,'grounded');assert.equal(result.sources.length,1);assert.equal(result.sources[0].snippet,row.summary);assert.match(result.summary,/没有独立交叉来源/);assert.match(result.summary,/不代表权威/);assert.match(result.summary,/有限范围/);
 const short=await researchTopic(input,undefined,async()=>({results:[rows[0]]}));assert.equal(short.status,'insufficient');assert.equal(short.summary,undefined);
});
test('cancellation during fallback ends the bounded search without a fourth call',async()=>{
 const c=new AbortController();let calls=0;const work=researchTopic(input,c.signal,async()=>{if(++calls===3){c.abort();return new Promise(()=>{});}return{results:[]};});await assert.rejects(work);assert.equal(calls,3);
});

test('recovery uses clarification in real queries and requires every exact anchored page with a snippet',async()=>{
 const anchors=['https://rules.example.org/2026/ultimate/#travel','https://rules.example.org/beach'];
 const recovery={clarification:'只看团队项目的本赛季正式规则',anchorUrls:anchors};
 const calls=[],matching=[{title:'实际规则页',url:'https://rules.example.org/2026/ultimate',summary:'实际规则摘录仅用于合成匹配验证，不是权威认证。'},{title:'实际另一规则页',url:anchors[1],summary:'另一条实际搜索摘录，保留项目与版本适用范围。'}];
 const result=await researchTopic({...input,subject:'飞盘',recovery},undefined,async query=>{calls.push(query);return{results:[...rows,...matching]};});
 assert.equal(calls.length,3);assert.ok(calls[0].includes(recovery.clarification));assert.equal(result.status,'grounded');assert.deepEqual(result.sources.slice(0,2).map(s=>s.url),matching.map(s=>s.url));
 assert.match(result.intent,/不是权威证据/);assert.ok(result.sources.every(s=>s.snippet));
 for(const replacement of [{...matching[0],url:'https://rules.example.org/2026/other'},{...matching[0],summary:''}]){
  let count=0;const missing=await researchTopic({...input,subject:'飞盘',recovery},undefined,async()=>{count++;return{results:[...rows,replacement,matching[1]]};});
  assert.equal(count,3);assert.equal(missing.status,'insufficient');assert.match(missing.summary,/未被本次搜索命中原页面/);assert.ok(!missing.sources.some(s=>s.url==='https://rules.example.org/2026/ultimate'));
 }
});

test('three anchors are bounded to four searches, precede broad results and never invoke a fallback',async()=>{
 const anchorUrls=[1,2,3].map(i=>'https://rules.example.org/section/'+i),matching=anchorUrls.map((url,i)=>({title:'已命中规则'+i,url,summary:'一条真实返回的合成检索摘录，不是模型生成的网站。'}));
 let count=0;const result=await researchTopic({...input,recovery:{clarification:'',anchorUrls}},undefined,async()=>{count++;return{results:[...Array.from({length:12},(_,i)=>({...rows[0],url:'https://wide.example.org/'+i})),...matching]};});
 assert.equal(count,4);assert.equal(result.sources.length,10);assert.deepEqual(result.sources.slice(0,3).map(s=>s.url),anchorUrls);assert.equal(result.status,'grounded');
 count=0;const empty=await researchTopic({...input,recovery:{clarification:'',anchorUrls}},undefined,async()=>{count++;return{results:[]};});assert.equal(count,4);assert.equal(empty.status,'insufficient');
});

test('recovery preserves automatic internet meanings and safe anchor normalization excludes private URLs',()=>{
 const {normalizeResearchAnchor}=require('../src/learning/topicResearch');
 const query=topicQueries({...input,subject:'奶龙学',recovery:{clarification:'希望了解社群二创语境，不把二创当原作设定',anchorUrls:[]}});
 assert.match(query.intent,/网络流行语/);assert.ok(query.queries.some(q=>q.includes('社群二创')));
 for(const url of ['http://localhost/path','http://127.0.0.1/','https://user:secret@example.org/a','file:///a','https://private.invalid/a','https://private.internal/a'])assert.equal(normalizeResearchAnchor(url),undefined);
 assert.equal(normalizeResearchAnchor('https://EXAMPLE.org/rule/#section'),'https://example.org/rule');
});

test('anchor searches retain proven transport or authorization failures without inventing missing-content causes',async()=>{
 const recovery={clarification:'',anchorUrls:['https://example.org/rules']};
 for(const [error,code]of [[{code:'ECONNRESET',message:'private'},'NETWORK'],[{status:403,message:'private'},'PROVIDER_AUTH']]){
  let count=0;const result=await researchTopic({...input,recovery},undefined,async()=>{count++;throw error;});
  assert.equal(count,2);assert.equal(result.status,'unavailable');assert.equal(result.failure.code,code);assert.ok(!JSON.stringify(result).includes('private'));
 }
 const completed=await researchTopic({...input,recovery},undefined,async()=>({results:rows}));assert.equal(completed.status,'insufficient');assert.equal(completed.failure,undefined);
});
