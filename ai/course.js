(() => {
  'use strict';
  const {lessons,roadmap,glossary}=window.K0P1Course;
  const scenes=window.K0P1Scenes,escape=scenes.escape;
  const activities=window.K0P1Activities;
  const $=id=>document.getElementById(id);
  const key='k0p1-ai-course-v1';
  const compact=matchMedia('(max-width: 650px)'),mobileMenu=matchMedia('(max-width: 1099px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let stored={};try{stored=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
  const ids=new Set(lessons.map(l=>l.id));
  const completed=new Set(Array.isArray(stored.completed)?stored.completed.filter(id=>ids.has(id)):[]);
  let lessonIndex=0,stepIndex=0,paused=reduced.matches,activeRun=null;
  const defaults=()=>({component:null,historyMode:'rules',weight:.5,trainingInput:2,trainingSteps:0,trainingRemaining:0,playbackSpeed:1,activityRunning:false,tokenText:'The robot is learning.',bankContext:'river',temperature:1,generated:[],ended:false,lastSample:null});
  const demos=new Map(lessons.map(l=>[l.id,{...defaults(),...activities.defaults(l.scene)}]));
  const vocab=new Map([['The',11],['robot',24],['is',7],['learn',35],['ing',36],['.',2]]);
  let nextTokenId=100;
  function tokenize(value){
    const words=value.match(/[\p{L}]+|[\p{N}]+|[^\s\p{L}\p{N}]/gu)||[];
    const pieces=words.flatMap(word=>{if(word.toLowerCase()==='learning')return [word.slice(0,5),word.slice(5)];const chars=Array.from(word);return chars.length>7?Array.from({length:Math.ceil(chars.length/4)},(_,i)=>chars.slice(i*4,i*4+4).join('')):[word]});
    return pieces.map(text=>{if(!vocab.has(text))vocab.set(text,nextTokenId++);return {text,id:vocab.get(text)}});
  }
  function choices(s){
    if(s.generated.length===0)return [['blue',2.4],['clear',1.7],['green',.2],['banana',-.8]];
    if(s.generated.length===1)return [['today',1.8],['and',1.1],['.',.8],['quietly',.3]];
    if(s.generated.length===2)return [['.',2.4],['bright',1.1],['outside',.6],['again',-.2]];
    return [['<end>',1],['.',-Infinity],['today',-Infinity],['and',-Infinity]];
  }
  function distribution(s){const input=choices(s),max=Math.max(...input.map(([,score])=>score));const weights=input.map(([,score])=>Math.exp((score-max)/s.temperature));const sum=weights.reduce((a,b)=>a+b,0);return input.map(([token,score],i)=>({token,score,p:weights[i]/sum}))}
  const current=()=>lessons[lessonIndex];
  const demo=()=>demos.get(current().id);
  function save(){try{localStorage.setItem(key,JSON.stringify({lesson:current().id,step:stepIndex,completed:[...completed]}))}catch{}}
  function route(){
    try{const [id,raw]=decodeURIComponent(location.hash.slice(1)).split('/');const index=lessons.findIndex(l=>l.id===id);if(index<0)return null;const step=Math.max(0,Math.min(lessons[index].steps.length-1,(Number.parseInt(raw,10)||1)-1));return {index,step}}catch{return null}
  }
  function updateRoute(){try{history.replaceState(null,'',`#${current().id}/${stepIndex+1}`)}catch{}save()}
  function renderSidebar(){
    $('chapter-list').innerHTML=lessons.map((lesson,i)=>`<button type="button" class="chapter-link" data-lesson="${lesson.id}" ${i===lessonIndex?'aria-current="page"':''}><span class="chapter-number">${String(i+1).padStart(2,'0')}</span><span><span class="chapter-name">${escape(lesson.title)}</span><small>${escape(lesson.short)}</small></span><span class="chapter-done" aria-label="${completed.has(lesson.id)?'Completed':'Not completed'}">${completed.has(lesson.id)?'✓':''}</span></button>`).join('');
    $('progress-label').textContent=`${completed.size} of ${lessons.length} completed`;
    $('course-progress').max=lessons.length;
    $('course-progress').value=completed.size;
    $('chapter-summary').textContent=`${lessons.length} available`;
  }
  const componentDescriptions={user:'You supply a question or instruction.',app:'The app prepares the request, manages the interface, and displays the response.',model:'The trained language model calculates possible outputs from the supplied context.',answer:'The response is generated output. It still needs to be checked when accuracy matters.'};
  function renderControls(){
    const l=current(),s=demo();
    $('explore-title').textContent=l.exploreTitle;$('explore-description').textContent=l.exploreText;
    const controls={
      system:()=>Object.entries({user:'You',app:'Chat app',model:'Model',answer:'Response'}).map(([id,label])=>`<button type="button" data-component="${id}" aria-pressed="${s.component===id}">${label}</button>`).join(''),
      history:()=>`<button type="button" data-history="rules" aria-pressed="${s.historyMode==='rules'}">Handwritten rules</button><button type="button" data-history="learned" aria-pressed="${s.historyMode==='learned'}">Learned model</button>`,
      training:()=>`<label><span>Input <output id="training-input-label">${s.trainingInput}</output></span><input class="bottom-slider" type="range" id="training-input" min="1" max="4" step="1" value="${s.trainingInput}"></label><div class="playback-controls"><button type="button" id="train-model">Train model</button><button type="button" id="train-once">One update</button><label for="training-speed">Playback speed<select id="training-speed">${[[.5,'0.5×'],[1,'1×'],[2,'2×'],[4,'4×']].map(([v,label])=>`<option value="${v}" ${s.playbackSpeed===v?'selected':''}>${label}</option>`).join('')}</select></label><button type="button" id="reset-training">Reset</button></div>`,
      tokens:()=>`<label class="input-wide" for="token-input">Your sentence<input type="text" id="token-input" maxlength="80" value="${escape(s.tokenText)}" spellcheck="false"></label><button type="button" data-text-preset="The robot is learning.">Original sentence</button>`,
      attention:()=>`<button type="button" data-bank="river" aria-pressed="${s.bankContext==='river'}">River context</button><button type="button" data-bank="money" aria-pressed="${s.bankContext==='money'}">Money context</button>`,
      generation:()=>`<label><span>Temperature <output id="temperature-label">${s.temperature.toFixed(1)}</output></span><input class="bottom-slider" type="range" id="temperature" min="0.2" max="2" step="0.1" value="${s.temperature}"></label><button type="button" id="sample-token">Sample next token</button><button type="button" id="reset-generation">Reset</button>`
    };
    $('explore-controls').innerHTML=controls[l.scene]?controls[l.scene]():activities.controls(l.scene,s);
  }
  function stopDemoRun(){
    if(!activeRun)return;
    clearTimeout(activeRun.timer);activeRun.state.activityRunning=false;activeRun=null;
  }
  function trainingUpdate(s){
    s.weight-=.05*(2*14/3)*(s.weight-2);s.trainingSteps++;
    if(s.trainingRemaining>0)s.trainingRemaining--;
  }
  function queueDemoTick(run){run.timer=setTimeout(run.advance,(run.kind==='training'?600:run.kind==='runtime'?250:3000)/run.state.playbackSpeed)}
  function toggleDemoRun(kind){
    const s=demo();
    if(s.activityRunning){stopDemoRun();updateVisuals();return}
    stopDemoRun();
    if(kind==='training'&&!s.trainingRemaining)s.trainingRemaining=10;
    if(kind==='runtime'&&s.runtimeTicks>=40)s.runtimeTicks=0;
    if(kind==='agent'&&s.agentPhase>=5)activities.click(kind,s,{id:'agent-reset',dataset:{}});
    const run={kind,state:s,lesson:current().id,timer:null,advance:null};
    activeRun=run;s.activityRunning=true;
    run.advance=()=>{
      if(activeRun!==run||current().id!==run.lesson)return;
      if(kind==='training')trainingUpdate(s);else activities.click(kind,s,{id:kind==='runtime'?'runtime-once':'agent-advance',dataset:{}});
      if(kind==='training'?s.trainingRemaining===0:kind==='runtime'?s.runtimeTicks>=40:s.agentBlocked||s.agentPhase>=5){s.activityRunning=false;activeRun=null}
      updateVisuals();
      if(activeRun===run&&!reduced.matches)queueDemoTick(run);
    };
    if(reduced.matches){while(activeRun===run)run.advance()}else if(kind==='runtime'){updateVisuals();queueDemoTick(run)}else run.advance();
  }
  function fitDemoFrame(){
    const panel=$('scene-panel');
    if(panel.classList.contains('integrated-scene')){panel.style.removeProperty('--demo-ui-height');return}
    const navigation=$('lesson-controls');
    const height=panel.querySelector('.scene-toolbar').getBoundingClientRect().height+$('demo-footer').getBoundingClientRect().height+(getComputedStyle(navigation).position==='fixed'?navigation.getBoundingClientRect().height:0);
    panel.style.setProperty('--demo-ui-height',Math.ceil(height+2)+'px');
  }
  function updateVisuals(){
    const l=current(),s=demo();s.tokens=tokenize(s.tokenText);s.distribution=distribution(s);
    const collectionOpen=l.scene==='retrieval'?$('scene').querySelector('.rag-library')?.open:undefined;
    const scrollPositions=l.scene==='retrieval'?['.rag-document-list','.rag-ranking','#rag-answer'].map(selector=>[selector,$('scene').querySelector(selector)?.scrollTop||0]):[];
    activities.prepare(l.scene,s,stepIndex);
    const rendered=scenes.render(l.scene,stepIndex,s,compact.matches,!reduced.matches);
    $('scene').innerHTML=rendered.markup;
    if(typeof collectionOpen==='boolean')$('scene').querySelector('.rag-library').open=collectionOpen;
    for(const [selector,top] of scrollPositions){const node=$('scene').querySelector(selector);if(node)node.scrollTop=top}
    const svg=$('scene').querySelector('svg');if(svg&&typeof svg.pauseAnimations==='function'){if(paused||reduced.matches)svg.pauseAnimations();else svg.unpauseAnimations()}
    $('pause-scene').setAttribute('aria-pressed',String(paused||reduced.matches));
    $('pause-scene').innerHTML=reduced.matches?'Motion off':paused?'▶ <span>Play</span>':'Ⅱ <span>Pause</span>';
    $('pause-scene').disabled=reduced.matches;$('replay-scene').disabled=reduced.matches;
    $('pause-scene').title=reduced.matches?'Animation disabled by your reduced-motion preference':paused?'Play the diagram animation':'Pause the diagram animation';
    const result=$('explore-result');
    if(l.scene==='system')result.textContent=componentDescriptions[s.component||['user','app','model','answer','model'][stepIndex]];
    if(l.scene==='history')result.textContent=s.historyMode==='rules'?'A programmer writes the matching rule and response.':'A learning algorithm adjusts parameters using example messages. It still needs evaluation.';
    if(l.scene==='training'){
      $('training-input-label').value=s.trainingInput;$('training-input').style.setProperty('--slider-fill',`${(s.trainingInput-1)/3*100}%`);
      $('train-model').textContent=s.activityRunning?'Pause training':s.trainingRemaining?'Continue training':s.trainingSteps?'Train again':'Train model';
      const progress=s.trainingRemaining?`${s.activityRunning?'Training':'Paused'}: ${10-s.trainingRemaining}/10 updates. `:'';
      result.textContent=progress+`Weight ${s.weight.toFixed(2)} × input ${s.trainingInput} = prediction ${(s.weight*s.trainingInput).toFixed(2)}. Target ${s.trainingInput*2}; example loss ${((s.weight*s.trainingInput-s.trainingInput*2)**2).toFixed(2)}.`;
    }
    if(l.scene==='tokens')result.textContent=`${s.tokens.length} token${s.tokens.length===1?'':'s'}${s.tokens.length>6?' (first 6 shown in the diagram)':''}.`;
    if(l.scene==='attention')result.textContent=s.bankContext==='river'?'“We sat by the river bank.” Earlier words such as “river” give useful context.':'“I deposited cash at the bank.” Earlier words such as “cash” give useful context.';
    if(l.scene==='generation'){
      $('temperature-label').value=s.temperature.toFixed(1);$('temperature').style.setProperty('--slider-fill',`${(s.temperature-.2)/1.8*100}%`);$('sample-token').disabled=s.ended;
      result.textContent=s.ended?'End token reached. Reset to try another continuation.':s.generated.length?`Generated: ${s.generated.join(' ')}. These tokens now join the context for the next choice.`:'No tokens generated yet. Change the temperature to inspect the probabilities, then sample.';
    }
    $('explore-controls').querySelectorAll('[data-component]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.component===s.component)));
    $('explore-controls').querySelectorAll('[data-history]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.history===s.historyMode)));
    $('explore-controls').querySelectorAll('[data-bank]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bank===s.bankContext)));
    if(activities.has(l.scene)){
      result.textContent=activities.status(l.scene,s);
      activities.sync(l.scene,s,$('explore-controls'));
    }
    fitDemoFrame();
  }
  function renderStep(){
    const l=current(),step=l.steps[stepIndex];
    if(l.scene==='runtime'&&stepIndex===3)stopDemoRun();
    $('step-list').innerHTML=l.steps.map((s,i)=>`<li><button type="button" data-step="${i}" ${i===stepIndex?'aria-current="step"':''} aria-label="Step ${i+1}: ${escape(s.label)}"><span>${i+1}</span><span>${escape(s.label)}</span></button></li>`).join('');
    $('step-title').textContent=step.title;$('step-description').textContent=step.text;
    $('step-counter').textContent=`Step ${stepIndex+1} of ${l.steps.length}`;
    $('previous-step').disabled=stepIndex===0;
    $('next-step').textContent=stepIndex===l.steps.length-1?'Quick check →':'Next step →';
    updateVisuals();updateRoute();
  }
  function selectLesson(index,step=0){
    stopDemoRun();
    const enteringChapter=index!==lessonIndex;
    lessonIndex=index;stepIndex=Math.min(Math.max(0,step),current().steps.length-1);demo().component=null;
    const l=current();
    if(l.scene==='evaluation'&&enteringChapter)paused=reduced.matches;
    const integrated=['context','retrieval'].includes(l.scene),panel=$('scene-panel'),activity=$('activity-panel');
    panel.classList.toggle('integrated-scene',integrated);panel.dataset.scene=l.scene;
    $('scene').classList.toggle('workbench-mount',integrated);
    const rail=$('workbench-rail'),navigation=$('lesson-controls'),footer=$('demo-footer');
    rail.hidden=!integrated;footer.hidden=integrated;
    footer.classList.toggle('compact-demo-footer',['system','history','tokens','attention','assistant','multimodal'].includes(l.scene));
    navigation.classList.toggle('workbench-navigation',integrated);
    document.body.classList.add('demo-navigation-active');
    if(integrated)rail.append(activity,navigation);else footer.append(activity,navigation);
    document.title=l.title+' | AI & LLM Fundamentals | K0P1';
    $('chapter-position').textContent=`Chapter ${index+1} of ${lessons.length}`;
    $('lesson-title').textContent=l.title;$('lesson-summary').textContent=l.summary;$('scene-label').textContent=l.sceneLabel;
    $('term-list').innerHTML=l.terms.map(term=>`<button type="button" data-term="${escape(term)}" aria-label="Define ${escape(term)}">${escape(term)}</button>`).join('');
    $('lesson-takeaways').innerHTML=l.takeaways.map(t=>`<li>${escape(t)}</li>`).join('');
    $('lesson-sources').innerHTML=l.sources.map(([label,url])=>`<li><a href="${escape(url)}" target="_blank" rel="noopener">${escape(label)}</a></li>`).join('');
    $('check-question').textContent=l.question;
    $('check-answers').innerHTML=l.answers.map((a,i)=>`<label class="answer-choice"><input type="radio" name="answer" value="${i}"><span>${escape(a)}</span></label>`).join('');
    $('check-feedback').textContent='';$('check-feedback').className='';$('knowledge-check').hidden=true;$('next-chapter').hidden=true;
    $('next-chapter').textContent=index===lessons.length-1?'Review first chapter →':'Next chapter →';
    if(mobileMenu.matches)$('chapter-picker').open=false;
    renderSidebar();renderControls();renderStep();
    if(!mobileMenu.matches){const list=$('chapter-list'),active=list.querySelector('[aria-current="page"]');const a=active.getBoundingClientRect(),b=list.getBoundingClientRect();if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+12;else if(a.top<b.top)list.scrollTop-=b.top-a.top+12}
  }
  function moveStep(index){stepIndex=Math.min(Math.max(0,index),current().steps.length-1);demo().component=null;renderStep()}
  function showCheck(){
    $('knowledge-check').hidden=false;$('check-heading').focus({preventScroll:true});
    $('knowledge-check').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
  }
  $('chapter-list').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b){selectLesson(lessons.findIndex(l=>l.id===b.dataset.lesson));$('main-content').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})}});
  $('step-list').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)moveStep(Number(b.dataset.step))});
  $('previous-step').addEventListener('click',()=>moveStep(stepIndex-1));
  $('next-step').addEventListener('click',()=>stepIndex===current().steps.length-1?showCheck():moveStep(stepIndex+1));
  $('next-chapter').addEventListener('click',()=>{selectLesson((lessonIndex+1)%lessons.length);$('main-content').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})});
  $('pause-scene').addEventListener('click',()=>{stopDemoRun();paused=!paused;updateVisuals()});
  $('replay-scene').addEventListener('click',()=>{const svg=$('scene').querySelector('svg');if(svg&&typeof svg.setCurrentTime==='function')svg.setCurrentTime(0)});
  $('scene').addEventListener('click',e=>{const node=e.target.closest('[data-component]');if(node){demo().component=node.dataset.component;updateVisuals();return}const b=e.target.closest('button[data-rag-source]');if(b){const id=b.dataset.ragSource,citation=b.hasAttribute('data-rag-citation');activities.click(current().scene,demo(),b);updateVisuals();
      const collection=$('scene').querySelector('.rag-library'),list=$('scene').querySelector('.rag-document-list'),source=$('scene').querySelector(`[data-rag-document="${id}"]`);
      if(collection&&list&&source){collection.open=true;const item=source.getBoundingClientRect(),area=list.getBoundingClientRect();if(item.top<area.top||item.bottom>area.bottom)list.scrollTop+=item.top-area.top}
      $('scene').querySelector(citation?`[data-rag-citation="${id}"]`:`button[data-rag-source="${id}"]`)?.focus({preventScroll:true})}});
  $('explore-controls').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const s=demo();
    if(b.dataset.component)s.component=b.dataset.component;
    if(b.dataset.history)s.historyMode=b.dataset.history;
    if(b.dataset.bank)s.bankContext=b.dataset.bank;
    if(b.dataset.textPreset){s.tokenText=b.dataset.textPreset;$('token-input').value=s.tokenText}
    if(b.id==='train-model'){toggleDemoRun('training');return}
    if(b.id==='agent-play'){toggleDemoRun('agent');return}
    if(b.id==='runtime-play'){toggleDemoRun('runtime');return}
    if(['train-once','reset-training','agent-advance','agent-reset','runtime-once','runtime-reset'].includes(b.id))stopDemoRun();
    if(current().scene==='runtime'&&b.dataset.deployment)stopDemoRun();
    if(b.id==='train-once')trainingUpdate(s);
    if(b.id==='reset-training'){s.weight=.5;s.trainingSteps=0;s.trainingRemaining=0}
    if(b.id==='sample-token'&&!s.ended){let r=Math.random(),selected=s.distribution[s.distribution.length-1].token;for(const choice of s.distribution){r-=choice.p;if(r<=0){selected=choice.token;break}}s.generated.push(selected);s.lastSample=selected;s.ended=selected==='<end>'}
    if(b.id==='reset-generation'){s.generated=[];s.lastSample=null;s.ended=false}
    activities.click(current().scene,s,b);
    updateVisuals();
  });
  $('explore-controls').addEventListener('input',e=>{
    const s=demo();if(e.target.id==='training-input')s.trainingInput=Number(e.target.value);
    if(e.target.id==='token-input')s.tokenText=e.target.value;
    if(e.target.id==='temperature')s.temperature=Number(e.target.value);
    if(e.target.id==='training-speed')s.playbackSpeed=Number(e.target.value);
    activities.input(current().scene,s,e.target);
    if(['training-speed','agent-speed','runtime-speed'].includes(e.target.id)&&activeRun){clearTimeout(activeRun.timer);queueDemoTick(activeRun)}
    updateVisuals();
  });
  $('check-form').addEventListener('submit',e=>{
    e.preventDefault();const answer=new FormData(e.currentTarget).get('answer');
    if(answer===null){$('check-feedback').textContent='Choose an answer first.';return}
    const correct=Number(answer)===current().correct;
    $('check-feedback').textContent=(correct?'Correct. ':'Try again. ')+current().explanation;
    $('check-feedback').className=correct?'correct':'';
    $('next-chapter').hidden=!correct;
    if(correct){completed.add(current().id);save();renderSidebar()}
  });
  function renderGlossary(){
    const query=$('glossary-search').value.toLocaleLowerCase().trim();
    const entries=glossary.filter(([term,definition])=>(term+' '+definition).toLocaleLowerCase().includes(query)).sort((a,b)=>a[0].localeCompare(b[0]));
    $('glossary-results').innerHTML=entries.map(([term,definition,chapter])=>`<section class="glossary-entry"><h3>${escape(term)}</h3><p>${escape(definition)}</p><button type="button" data-glossary-chapter="${chapter}">See in chapter</button></section>`).join('');
    $('glossary-empty').hidden=entries.length>0;
  }
  function openGlossary(term=''){$('glossary-search').value=term;renderGlossary();$('glossary-dialog').showModal();$('glossary-search').focus()}
  $('open-glossary').addEventListener('click',()=>openGlossary());
  $('term-list').addEventListener('click',e=>{const b=e.target.closest('[data-term]');if(b)openGlossary(b.dataset.term)});
  $('close-glossary').addEventListener('click',()=>$('glossary-dialog').close());
  $('glossary-search').addEventListener('input',renderGlossary);
  $('glossary-results').addEventListener('click',e=>{const b=e.target.closest('[data-glossary-chapter]');if(b){$('glossary-dialog').close();selectLesson(lessons.findIndex(l=>l.id===b.dataset.glossaryChapter))}});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||$('glossary-dialog').open||e.target.closest('input,textarea,select,button,a,[contenteditable]'))return;
    if(e.key==='ArrowRight'){e.preventDefault();if(stepIndex<current().steps.length-1)moveStep(stepIndex+1);else showCheck()}
    if(e.key==='ArrowLeft'){e.preventDefault();moveStep(stepIndex-1)}
    if(e.key===' '){e.preventDefault();if(!reduced.matches){paused=!paused;updateVisuals()}}
    if(e.key.toLowerCase()==='r')$('replay-scene').click();
  });
  compact.addEventListener('change',updateVisuals);
  mobileMenu.addEventListener('change',()=>{$('chapter-picker').open=!mobileMenu.matches});
  reduced.addEventListener('change',()=>{stopDemoRun();paused=reduced.matches;updateVisuals()});
  window.addEventListener('hashchange',()=>{const match=route();if(match)selectLesson(match.index,match.step)});
  $('roadmap-list').innerHTML=roadmap.map(title=>`<li>${escape(title)}</li>`).join('');
  document.querySelector('.course-roadmap summary span').textContent=`${roadmap.length} planned`;
  document.querySelector('.course-roadmap').hidden=roadmap.length===0;
  window.addEventListener('pagehide',stopDemoRun);
  const demoLayoutObserver=new ResizeObserver(fitDemoFrame);
  [document.querySelector('.scene-toolbar'),$('activity-panel'),$('lesson-controls'),$('demo-footer')].forEach(node=>demoLayoutObserver.observe(node));
  const initial=route();
  const storedIndex=lessons.findIndex(l=>l.id===stored.lesson);
  selectLesson(initial?initial.index:storedIndex>=0?storedIndex:0,initial?initial.step:Number.isInteger(stored.step)?stored.step:0);
})();
