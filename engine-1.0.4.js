export const VERSION='1.0.4';
export const TYPES=new Set(['single','multiple','boolean','order']);
export function answerControl(q){
 switch(q?.type){case 'single':case 'boolean':return 'radio';case 'multiple':return 'checkbox';case 'order':return 'order';default:throw Error('Unsupported question format. Update the application; typed answers are not supported.');}
}
export function answerReady(q, selected){
 const mode=answerControl(q);const n=mode==='order'?q.options.length:mode==='checkbox'?q.answer.length:1;
 return Array.isArray(selected)&&selected.length===n&&new Set(selected).size===n&&selected.every(v=>q.options.includes(v));
}
export function gradeAnswer(q,selected){
 if(!answerReady(q,selected))throw Error('Select the required number of options.');
 return answerControl(q)==='order'?q.answer.every((v,i)=>selected[i]===v):q.answer.every(v=>selected.includes(v));
}
const normalize=x=>String(x??'').trim().replace(/\s+/g,' ').toLowerCase();
export const isBinary=q=>q.type==='boolean'||(q.type==='single'&&q.options.length===2);
export function validateContent(data){
 if(data?.version!==VERSION||data.exam!=='004'||data.terraform!=='1.12'||data.schema!==1)throw Error('App and question database versions do not match. Reload the app online. Your progress has not been deleted.');
 const concepts=new Map(data.concepts.map(c=>[c.id,c])), objectives=new Set(data.objectives.map(o=>o.id)), ids=new Set(), prompts=new Set();
 if(objectives.size!==37||concepts.size!==185||data.levels.length!==48)throw Error('Incomplete certification content.');
 for(const q of data.questions){
  const prompt=normalize(q.prompt)+(q.code?'\n'+normalize(q.code):'');
  if(ids.has(q.id)||prompts.has(prompt)||!TYPES.has(q.type)||!objectives.has(q.objective)||concepts.get(q.concept)?.objective!==q.objective||!q.evidenceGroup||!q.category||!q.prompt||!q.explanation||!q.source?.startsWith('https://developer.hashicorp.com/')||!Array.isArray(q.options)||!q.options.every(v=>typeof v==='string'&&v.trim())||new Set(q.options.map(normalize)).size!==q.options.length||q.options.length<2||!Array.isArray(q.answer)||!q.answer.every(v=>typeof v==='string'&&v.trim())||!q.answer.length||new Set(q.answer).size!==q.answer.length||!q.answer.every(a=>q.options.includes(a))||(['single','boolean'].includes(q.type)&&q.answer.length!==1)||(q.type==='multiple'&&(q.answer.length<2||q.answer.length>=q.options.length))||(q.type==='order'&&q.answer.length!==q.options.length)||(q.type==='boolean'&&(q.options.length!==2||!q.options.includes('True')||!q.options.includes('False'))))throw Error('Invalid question: '+q.id);
  ids.add(q.id);prompts.add(prompt);
 }
 for(const [id,q] of Object.entries(data.retiredQuestions??{})){const replacement=data.questions.find(x=>x.id===q.replacementId);if(ids.has(id)||!replacement||replacement.concept!==q.concept||replacement.objective!==q.objective)throw Error('Invalid legacy mapping: '+id);}
 for(const l of data.levels)if(data.questions.filter(q=>l.objectiveIds.includes(q.objective)).length<15)throw Error('Insufficient questions for level '+l.id);
 return data;
}
export function questionIndex(data){const m=new Map(data.questions.map(q=>[q.id,q]));for(const [id,v] of Object.entries(data.retiredQuestions??{}))m.set(id,{id,...v,retired:true});return m;}
export function validateProgress(x,data){
 if(!x||x.schema!==1||!Array.isArray(x.attempts))throw Error('Invalid backup format.');
 const qm=questionIndex(data), levels=new Set(data.levels.map(l=>l.id));
 if(!x.attempts.every(a=>a&&qm.has(a.id)&&typeof a.ok==='boolean'&&typeof a.at==='string'&&!isNaN(Date.parse(a.at))))throw Error('Invalid or unknown answers.');
 const completed=x.completed??{},rounds=x.rounds??[];
 if(typeof completed!=='object'||completed===null||Array.isArray(completed)||!Object.entries(completed).every(([k,v])=>levels.has(k)&&Number.isInteger(v)&&v>=12&&v<=15))throw Error('Invalid completed levels.');
 if(!Array.isArray(rounds)||!rounds.every(r=>r&&Number.isInteger(r.total)&&r.total>0&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.total&&typeof r.at==='string'&&!isNaN(Date.parse(r.at))&&(r.questionIds===undefined||(Array.isArray(r.questionIds)&&r.questionIds.every(id=>qm.has(id))))))throw Error('Invalid round history.');
 return {schema:1,attempts:x.attempts.map(a=>{const q=qm.get(a.id);return {id:a.id,objective:q.objective,concept:q.concept,ok:a.ok,at:a.at}}),completed,rounds};
}
export function latestAnswers(data,progress){const qm=questionIndex(data),result=new Map();for(const a of progress.attempts){const q=qm.get(a.id);if(!q)continue;const id=q.replacementId??q.id;const prev=result.get(id);if(!prev||Date.parse(a.at)>=Date.parse(prev.at))result.set(id,a);}return result;}
export function consolidated(data,progress){
 const qm=questionIndex(data),groups=new Map();
 for(const a of progress.attempts){const legacy=qm.get(a.id);if(!legacy)continue;const q=legacy.retired?qm.get(legacy.replacementId):legacy;
  const group=legacy.retired?q.concept+':foundation':q.evidenceGroup;
  if(!groups.has(q.concept))groups.set(q.concept,new Map());const g=groups.get(q.concept),prev=g.get(group);
  if(!prev||Date.parse(a.at)>=Date.parse(prev.at))g.set(group,a);
 }
 return new Set([...groups].filter(([cid,g])=>g.get(cid+':foundation')?.ok===true&&g.get(cid+':application')?.ok===true&&[...g.values()].every(a=>a.ok)).map(([cid])=>cid));
}
export function selectRound(pool,requested,progress={attempts:[],rounds:[]},rng=Math.random){
 const unique=new Map(),ids=new Set();for(const q of pool){if(!TYPES.has(q.type)||ids.has(q.id))continue;const k=normalize(q.prompt)+(q.code?'\n'+normalize(q.code):'');if(!unique.has(k)){unique.set(k,q);ids.add(q.id);}}
 const candidates=[...unique.values()];const n=Math.min(Math.max(0,Math.trunc(requested)||0),candidates.length);if(!n)return [];
 const seen=new Map();progress.attempts.forEach((a,i)=>seen.set(a.id,i));
 const previous=new Set(progress.rounds?.at(-1)?.questionIds??[]),recent=new Set(progress.attempts.slice(-n).map(a=>a.id));
 const availableMulti=candidates.filter(q=>q.type==='multiple').length, nonBinary=candidates.filter(q=>!isBinary(q)).length;
 const binaryCap=Math.max(Math.ceil(n*2/15),n-nonBinary),multiTarget=Math.min(availableMulti,Math.ceil(n*3/15));
 const objectiveCount=new Map(),conceptCount=new Map(),categoryCount=new Map(),out=[];let binary=0,multi=0;
 const multiObjective=new Set(candidates.map(q=>q.objective)).size>1;
 while(out.length<n){
  const remaining=n-out.length;
  let eligible=candidates.filter(q=>!isBinary(q)||binary<binaryCap);
  if(!eligible.length)eligible=candidates;
  const needMulti=multiTarget-multi;if(needMulti>=remaining&&eligible.some(q=>q.type==='multiple'))eligible=eligible.filter(q=>q.type==='multiple');
  const prev=out.at(-1)?.concept;if(eligible.some(q=>q.concept!==prev))eligible=eligible.filter(q=>q.concept!==prev);
  const score=q=>{
   const v=seen.get(q.id);const novelty=v===undefined?80:Math.min(20,(progress.attempts.length-v)/Math.max(n,1)*4);
   const category=q.category??'theory';
   return novelty-(previous.has(q.id)?70:0)-(recent.has(q.id)?35:0)-(conceptCount.get(q.concept)??0)*65-(multiObjective?(objectiveCount.get(q.objective)??0)*30:0)-(categoryCount.get(category)??0)*5+(q.type==='multiple'?(needMulti>0?35:-24):0)+(category!=='theory'?9:0)+rng()*8;
  };
  let chosen=eligible[0],best=-Infinity;for(const q of eligible){const value=score(q);if(value>best){chosen=q;best=value;}}
  out.push(chosen);candidates.splice(candidates.indexOf(chosen),1);if(isBinary(chosen))binary++;if(chosen.type==='multiple')multi++;
  for(const [map,key] of [[objectiveCount,chosen.objective],[conceptCount,chosen.concept],[categoryCount,chosen.category??'theory']])map.set(key,(map.get(key)??0)+1);
 }
 return out;
}
