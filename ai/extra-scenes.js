// Responsive visual explanations for chapters 7–14. No network calls or audio.
(() => {
  const {text,surface,path,wrap,svg,flow,device}=window.K0P1Scenes.helpers;
  const lines=(x,y,value,limit,cls='',anchor='start',spacing=24)=>wrap(value,limit).map((line,i)=>text(x,y+i*spacing,line,cls,anchor)).join('');
  const view=(w,h,body,description)=>({markup:svg(w,h,body,description),description});
  function assistant(step,s,compact,motion){
    const w=compact?400:900,h=compact?535:420;
    const stages=[['paper','Pretraining'],['network','Examples'],['paper','Preferences'],['app','Template'],['app','Application']];
    let body='';
    if(compact){stages.forEach(([,label],i)=>{const x=40+i*80;body+=surface(x-25,28,50,34,i===step?'svg-selected':'svg-surface',5)+text(x,51,String(i+1),'svg-mono')});body+=device(stages[step][0],200,155,stages[step][1],'', 'active');body+=flow('M200 280V310',true,motion)}
    else{stages.forEach(([kind,label],i)=>{const x=90+i*180;if(i<4)body+=flow(`M${x+65} 115H${x+110}`,i===Math.max(0,step-1),motion);body+=device(kind,x,115,label,'',i===step?'active':'')})}
    const y=compact?325:272;
    body+=surface(20,y,w-40,compact?193:130)+text(40,y+28,s.assistantMode==='base'?'Base-style example':'Assistant-style example','svg-label','start');
    body+=lines(40,y+59,s.example,compact?33:90,'', 'start',25);
    return view(w,h,body,'Training shapes a model; a chat template and application package its use.');
  }
  function context(step,s,compact,motion){
    const esc=window.K0P1Scenes.escape;
    const desc=s.allocations.map(p=>p.label+': '+p.units+' units').join('. ');
    let bar='<svg viewBox="0 0 900 30" role="img" aria-label="'+esc(desc)+'" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="context-output-hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 8L8 0M6 10L10 6" stroke="var(--paper)" stroke-width="1.5" opacity=".35"/></pattern></defs>';
    let cursor=0;
    for(const part of s.allocations){if(!part.units)continue;const width=900*part.units/s.budget;bar+=`<g data-context-part="${part.key}" data-units="${part.units}"><title>${esc(part.label)}: ${part.units} units</title><rect x="${cursor}" y="0" width="${width}" height="30" fill="var(--context-${part.key})" class="context-segment"/>${part.key==='output'?`<rect x="${cursor}" y="0" width="${width}" height="30" class="context-reserve"/>`:''}</g>`;cursor+=width}
    bar+='</svg>';
    const legend=s.allocations.map(p=>`<li><i style="--part-color:var(--context-${p.key})" class="${p.key==='output'?'reserved-swatch':''}" aria-hidden="true"></i><span>${esc(p.label)} <strong>${p.units}</strong></span></li>`).join('');
    const turns=s.contextTurns.map(t=>`<li style="--turn-colour:${t.compacted?'var(--context-summary)':t.kept?'var(--context-history)':'var(--line)'}"><span class="turn-number">${t.id}</span><span>${esc(t.text)}</span><span class="turn-state">${t.compacted?'Summarized':t.kept?'Included':'Outside'}<br>4 units</span></li>`).join('');
    const available=s.metricAvailable?(s.memory?'Available through the saved note.':s.summaryIncluded?'Available through the summary.':'Available in an included turn.'):'Outside the current request.';
    const markup=`<section class="context-budget" aria-label="Context-window allocation"><div class="context-total"><h3>Context window</h3><strong><span data-context-used>${s.used}</span> / ${s.budget} units allocated</strong></div><p class="context-equation"><strong>${s.inputUsed} input</strong> + <strong>4 output reserved</strong> <span>· ${s.free} free</span></p>${bar}<ul class="context-legend">${legend}</ul></section>
      <section class="context-details" aria-label="Information available to the model"><div class="context-cards">
      <section class="context-card context-history"><h4>Conversation <span>${s.turns} turns</span></h4><ol id="context-turn-list" class="context-turn-list" aria-label="Original conversation turns">${turns}</ol></section>
      <section class="context-card" data-context-card="summary" style="--card-colour:var(--context-summary)"><h4>Compacted summary</h4><p class="context-card-state">${s.compactCount?`${s.compactCount} turns · ${s.compactCount*4} → 4 units`:'No summary yet'}</p><p>${esc(s.summaryText||'Compact the earlier turns to replace them with a shorter summary.')}</p><strong class="context-card-state">${s.compactCount?(s.summaryIncluded?'Included in request':'Outside this request'):'0 units in request'}</strong></section>
      <section class="context-card" data-context-card="memory" style="--card-colour:var(--context-memory)"><h4>Saved note <span>${s.memory?'2 units':'0 units'}</span></h4><p>“Use metric units.”</p><strong class="context-card-state">${s.memory?'Inserted into the request':'Not inserted'}</strong></section>
      <section class="context-card context-availability"><h4>Metric preference</h4><p>${available}</p><p>Output space stays reserved as inputs change.</p></section>
      </div></section>`;
    return {markup,description:desc};
  }
  function retrieval(step,s,compact,motion){
    const esc=window.K0P1Scenes.escape,activity=window.K0P1Activities;
    const supplied=new Set(s.retrieved.map(d=>d.id));
    const highlight=(value,matched)=>value.split(/([a-z0-9]+)/i).map(piece=>[...activity.words(piece)].some(w=>matched.includes(w))?`<mark>${esc(piece)}</mark>`:esc(piece)).join('');
    const sourceButton=(id,label,citation=false)=>`<button type="button" class="${citation?'rag-citation':'rag-source-button'}" data-rag-source="${id}" ${citation?`data-rag-citation="${id}"`:''} aria-label="Inspect source ${id}">${esc(label)}</button>`;
    const library=activity.handbook.map(doc=>{const ranked=s.ranked.find(d=>d.id===doc.id);return `<li data-rag-document="${doc.id}" class="rag-document ${supplied.has(doc.id)?'is-supplied':''} ${s.ragInspect===doc.id?'is-inspected':''}"><h4>${sourceButton(doc.id,'['+doc.id+']')} ${esc(doc.title)}</h4><p>${s.ragSearched?highlight(doc.text,ranked.matched):esc(doc.text)}</p></li>`}).join('');
    const top=s.ranked[0]?.score||1;
    const ranking=s.ragSearched?s.ranked.map((doc,i)=>`<li class="${supplied.has(doc.id)?'is-supplied':''} ${s.ragDrop&&i===0?'is-excluded':''}"><div>${sourceButton(doc.id,'['+doc.id+']')}<span>${doc.score} match${doc.score===1?'':'es'}${s.ragDrop&&i===0?' · excluded':supplied.has(doc.id)?' · supplied':''}</span></div><div class="rag-score-track"><span style="width:${doc.score/top*100}%"></span></div><p>${doc.matched.length?esc(doc.matched.join(', ')):'No shared keywords'}</p></li>`).join(''):'<li>Search to compare the chunks.</li>';
    const answer=s.ragComposed?s.claims.map(f=>`<p class="rag-claim" data-claim-source="${f.source}">${esc(f.text)} ${sourceButton(f.source,'['+f.source+']',true)}</p>`).join('')+s.gaps.map(g=>`<p class="rag-gap">${esc(g)}</p>`).join(''):`<p>${esc(s.ragAnswer)}</p>`;
    const matched=s.ragSearched?s.ranked.filter(d=>d.score>0).length:0;
    const markup=`<section class="rag-workspace" aria-label="Retrieval and answer composition"><h3 class="rag-question">${esc(activity.questions[s.ragQuestion])}</h3><div class="rag-columns"><details class="rag-library" open><summary>1. Collection <span id="rag-selection-count" title="${matched} chunks share keywords; ${s.retrieved.length} selected for the answer">${s.retrieved.length} of ${activity.handbook.length} selected</span></summary><ol class="rag-document-list">${library}</ol></details><section class="rag-ranking-panel"><h3>2. Ranked matches</h3><ol class="rag-ranking">${ranking}</ol></section><section class="rag-answer-panel"><h3>3. Composed answer</h3><div class="rag-answer-body"><div id="rag-answer">${answer}</div></div></section></div></section>`;
    return {markup,description:'Seven overlapping handbook chunks are ranked by keyword matches. Supplied chunks support separate claims in a composed answer, with inspectable citations.'};
  }
  function agent(step,s,compact,motion){
    const w=compact?400:900,h=compact?678:503,event=window.K0P1Activities.agentEvent(s),phase=s.agentPhase;
    const centers=compact?[68,200,332]:[150,450,750],cardY=compact?76:54,cardW=compact?112:252,cardH=compact?180:160;
    const activeRoles=phase<=1?[0]:phase===2?[1]:phase===3?[2]:phase===4?[0,1]:[0];
    const bodies=compact?[
      ['Has question','Call ready','Waiting','Waiting','Has result','Reply ready'][phase],
      ['Waiting','Has request',s.agentBlocked?'Blocked':'Allowed','Sent call','Sent result','Finished'][phase],
      phase>=3?`Count: ${s.toolValue}`:'Not run'
    ]:[
      ['Question received','Tool request prepared','Waiting for the lookup','Waiting for the result',`Result received: ${s.toolValue}`,'Answer ready'][phase],
      ['Waiting for a request','Request received',s.agentBlocked?'Permission blocked':'Permission approved','Approved call dispatched','Result forwarded to model','Route complete'][phase],
      phase>=3?`Lookup complete: ${s.toolValue}`:'Not executed'
    ];
    let body=`<g class="agent-diagram ${compact?'agent-compact':''}">`+lines(20,compact?25:26,`Question: How many ${s.item} are left?`,compact?33:86,'agent-question','start',24);
    (compact?['Model','Harness','Lookup']:['Language model','Harness','Inventory lookup']).forEach((title,i)=>{
      const x=centers[i]-cardW/2,active=activeRoles.includes(i),blocked=i===1&&s.agentBlocked;
      body+=`<g data-agent-actor="${i}" class="agent-actor ${active?'is-current':''} ${blocked?'is-blocked':''}">`+surface(x,cardY,cardW,cardH,'agent-actor-surface',7);
      body+=text(centers[i],cardY+27,title,'agent-actor-title');
      const iconY=compact?155:125,iconScale=compact?.65:.64,kind=['chip','rules','paper'][i];
      body+=`<g class="agent-actor-icon" data-icon="${kind}" transform="translate(${centers[i]} ${iconY}) scale(${iconScale})">`+device(kind,0,0,'','',active?'active':'')+'</g>';
      body+=lines(centers[i],cardY+(compact?148:143),bodies[i],compact?11:29,'agent-actor-state','middle',22);
      body+='</g>';
    });
    const outY=compact?328:288,backY=compact?393:346,request=`M${centers[0]} ${outY}H${centers[1]}`,call=`M${centers[1]} ${outY}H${centers[2]}`,backRight=`M${centers[2]} ${backY}H${centers[1]}`,backLeft=`M${centers[1]} ${backY}H${centers[0]}`;
    const transfer=(d,active,done)=>`<path d="${d}" class="svg-wire agent-transfer ${active?'active':done?'is-complete':''}" marker-end="url(#${active||done?'scene-arrow-active':'scene-arrow'})"/>`;
    body+=transfer(request,phase===1,phase>=2)+transfer(call,phase===3,phase>=4)+transfer(backRight,phase===4,phase>=5)+transfer(backLeft,phase===4,phase>=5);
    body+=text((centers[0]+centers[1])/2,outY-21,'1. Tool request','agent-route-label')+text((centers[1]+centers[2])/2,outY-21,s.agentBlocked?'Blocked: no call':'3. Approved call','agent-route-label');
    body+=text(w/2,backY-22,compact?'4. Result returns':'4. Tool result returns through the harness','agent-route-label');
    const packet=(label,d,start,end,y)=>{
      const pw=compact?76:96,ph=24,description=`${label} sent along ${event.route}`;
      const content=surface(-pw/2,-ph/2,pw,ph,'agent-packet-surface',4)+text(0,5,label,'agent-packet-label');
      if(motion)return `<g class="agent-packet" aria-label="${window.K0P1Scenes.escape(description)}">${content}<animateMotion dur="${1.5/s.playbackSpeed}s" path="${d}" repeatCount="1" fill="freeze"/></g>`;
      return `<g class="agent-packet" transform="translate(${(start+end)/2} ${y})">${content}</g>`;
    };
    if(phase===1)body+=packet('Request',request,centers[0],centers[1],outY);
    if(phase===3)body+=packet('Call',call,centers[1],centers[2],outY);
    if(phase===4)body+=packet(`${s.toolValue} items`,`M${centers[2]} ${backY}H${centers[0]}`,centers[2],centers[0],backY);
    const panelY=compact?443:393,panelH=compact?215:94;
    body+=`<g data-agent-stage="${phase}" class="agent-event ${s.agentBlocked?'is-blocked':''}">`+surface(compact?12:24,panelY,w-(compact?24:48),panelH,'agent-event-surface',7);
    const title=(phase?`Demo stage ${phase}/5: `:'')+event.title;
    body+=lines(compact?28:40,panelY+26,title,compact?28:78,'agent-event-title','start',25);
    body+=lines(compact?28:40,panelY+(compact?83:51),event.route,compact?31:85,'agent-event-route','start',21);
    body+=lines(compact?28:40,panelY+(compact?137:78),event.payload,compact?28:82,'agent-event-payload','start',25);
    body+='</g></g>';
    return view(w,h,body,`${event.title}. ${event.route}. ${event.payload}. ${event.explanation}`);
  }
  function multimodal(step,s,compact,motion){
    const w=compact?400:900,h=compact?620:410;
    const inputX=compact?100:140,inputY=compact?130:160,processedX=compact?290:460,processedY=compact?130:160;
    let body=text(inputX,40,'Input','svg-label')+text(processedX,40,s.mediaLabel,'svg-label');
    const image=(cx,cy,n,coarse)=>{let output='';const size=120/n;for(let row=0;row<n;row++)for(let col=0;col<n;col++){const filled=coarse ? .25 : (row===1||row===2)&&(col===1||col===2)?1:0;output+=`<rect x="${cx-60+col*size}" y="${cy-60+row*size}" width="${size-2}" height="${size-2}" rx="2" fill="${filled?'#cf7e76':'var(--surface-soft)'}" fill-opacity="${filled||1}" stroke="var(--control-line)"/>`}return output};
    const waveform=(cx,cy,count)=>{let output='';const amplitudes=[.2,.5,.9,.4,.6,1,.6,.25];for(let i=0;i<count;i++){const height=amplitudes[Math.floor(i*8/count)]*100;output+=surface(cx-65+i*130/count,cy-height/2,Math.max(5,110/count),height,'svg-blue',2)}return output};
    if(s.modality==='image'){body+=image(inputX,inputY,4,false)+image(processedX,processedY,s.detail,s.detail===2)}
    if(s.modality==='audio'){body+=waveform(inputX,inputY,8)+waveform(processedX,processedY,s.units)}
    if(s.modality==='text'){body+=surface(inputX-75,inputY-42,150,84)+text(inputX,inputY,'A red square.','svg-mono');['A','red','square','.'].forEach((v,i)=>{const x=processedX-67+(i%2)*74,y=processedY-45+Math.floor(i/2)*50;body+=surface(x,y,66,39,'token-cell',4)+text(x+33,y+25,v,'svg-mono')})}
    body+=text(inputX,inputY+96,s.modality==='audio'?'Silent illustration':s.modality==='image'?'16 synthetic pixels':'Visible text','svg-small');
    body+=text(processedX,processedY+96,`${s.units} units`,'svg-small');
    body+=flow(compact?'M170 130H210':'M225 160H365',step>=1,motion);
    if(compact){body+=flow('M290 260C290 290 200 280 200 310',step>=2,motion)+device('chip',200,380,'Compatible model','Numerical representations','active');body+=text(200,570,'Output type depends on the model.','svg-small')}
    else{body+=flow('M550 160H655',step>=2,motion)+device('chip',745,160,'Compatible model','Numerical representations','active');body+=text(450,360,'Example text output: a description or transcription','svg-small')}
    return view(w,h,body,`${s.modality} input becomes ${s.units} illustrative numerical units. The model must support the chosen input type.`);
  }
  function runtimeLocation(s){
    const local=s.deployment==='local';
    const icon=kind=>`<svg class="runtime-icon" viewBox="0 0 130 135" aria-hidden="true"><g transform="translate(65 61) scale(.7)">${device(kind,0,0,'','','active')}</g></svg>`;
    const engine=`<div class="hosting-engine" data-runtime-engine="${local?'local':'cloud'}">${icon('chip')}<div><strong>Model weights + inference engine</strong><span>Runs on a CPU or GPU here</span></div></div>`;
    const empty='<div class="hosting-empty">No model runs here for this request.</div>';
    const link=local?'<div class="hosting-no-api">No API request to this server</div>':`<svg class="hosting-api hosting-api-wide" viewBox="0 0 160 170" role="img" aria-label="API request goes to the server; the generated reply returns"><defs><marker id="hosting-arrow-wide" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1 1L11 6L1 11Z" fill="var(--accent)"/></marker></defs><text x="80" y="40" text-anchor="middle">API request</text><path d="M10 60H150" fill="none" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#hosting-arrow-wide)"/><text x="80" y="113" text-anchor="middle">Generated reply</text><path d="M150 133H10" fill="none" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#hosting-arrow-wide)"/></svg><svg class="hosting-api hosting-api-compact" viewBox="0 0 360 100" role="img" aria-label="API request goes down to the server; the reply returns up"><defs><marker id="hosting-arrow-compact" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1 1L11 6L1 11Z" fill="var(--accent)"/></marker></defs><text x="105" y="55" text-anchor="end">API request</text><path d="M130 8V92" fill="none" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#hosting-arrow-compact)"/><text x="255" y="55">Reply</text><path d="M230 92V8" fill="none" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#hosting-arrow-compact)"/></svg>`;
    const message=local?'The engine and model weights stay on your computer. Its CPU or GPU generates the reply.':'The app sends your prompt through an API. The server runs the model, then sends the generated reply back.';
    const markup=`<section class="runtime-demo runtime-location-view" data-runtime-location-view="${s.deployment}" aria-label="Where the model runs"><h3>${local?'The model runs on your computer':'The model runs on the hosted server'}</h3><div class="hosting-layout"><section class="hosting-machine ${local?'is-computing':''}" data-runtime-host="local"><h4>Your computer</h4><div class="hosting-client">${icon('app')}<strong>Chat app</strong></div>${local?engine:empty}<p class="hosting-role">${local?'Generates the answer':'Sends the prompt and displays the reply'}</p></section><div class="hosting-link">${link}</div><section class="hosting-machine ${local?'':'is-computing'}" data-runtime-host="cloud"><h4>Hosted server</h4><div class="hosting-client">${icon('network')}<strong>Remote computer</strong></div>${local?empty:engine}<p class="hosting-role">${local?'Not used for this request':'Generates the answer'}</p></section></div><p class="hosting-explanation">${message}</p></section>`;
    return {markup,description:message};
  }
  function runtime(step,s,compact,motion){
    if(step===3)return runtimeLocation(s);
    const esc=window.K0P1Scenes.escape,local=s.deployment==='local';
    const routes=local?['Model weights','Inference engine','Your computer']:['Your app','API connection','Hosted engine'];
    const lane=(kind,capacity,tokens,done,blocked)=>{
      const cpu=kind==='CPU',status=blocked?'Cannot start: not enough VRAM':done?`Finished in ${cpu?'10.00':'2.50'} s`:s.runtimeTicks?'Generating':'Ready to generate';
      const memory=cpu?'System RAM':'VRAM';
      return `<section class="runtime-lane ${cpu?'runtime-cpu':'runtime-gpu'} ${blocked?'is-blocked':''}" data-runtime-processor="${kind.toLowerCase()}"><header><svg class="runtime-icon" viewBox="0 0 130 135" aria-hidden="true"><g transform="translate(65 61) scale(.7)">${device('chip',0,0,'','',blocked?'':'active')}</g></svg><div><h4>${kind}</h4><p>Uses ${memory}</p></div></header><dl class="runtime-memory"><dt>${memory}</dt><dd>${capacity} GiB</dd><dt>Memory needed</dt><dd>${s.memoryNeed} GiB</dd></dl><p class="runtime-rate">Example speed <strong>${cpu?'8':blocked?'Unavailable':'32'}${blocked?'':' tokens/sec'}</strong></p><div class="runtime-progress" role="progressbar" aria-label="${kind} generated tokens" aria-valuemin="0" aria-valuemax="80" aria-valuenow="${tokens}"><span style="width:${tokens/80*100}%"></span></div><p class="runtime-count"><strong>${tokens}</strong> / 80 tokens</p><p class="runtime-state ${done?'is-done':''}">${status}</p></section>`;
    };
    const markup=`<section class="runtime-demo" aria-label="CPU using system RAM compared with GPU using VRAM"><h3>Compare CPU and GPU generation for the same model and task</h3><ol class="runtime-route" aria-label="Engine route">${routes.map((label,i)=>`<li ${local&&i===Math.min(step,2)?'aria-current="step"':''}>${esc(label)}</li>`).join('')}</ol><div class="runtime-clock"><span>${local?'Your computer':'Hosted server'}: 80-token generation</span><strong>Clock ${s.runtimeElapsed.toFixed(2)} s</strong></div><div class="runtime-lanes">${lane('CPU',32,s.runtimeCpuTokens,s.runtimeCpuDone,false)}${lane('GPU',8,s.runtimeGpuTokens,s.runtimeGpuDone,!s.runtimeGpuFits)}</div></section>`;
    return {markup,description:`The CPU uses system RAM; the GPU uses VRAM. At ${s.runtimeElapsed.toFixed(2)} seconds the CPU has generated ${s.runtimeCpuTokens} of 80 tokens. `+(s.runtimeGpuFits?`The GPU has generated ${s.runtimeGpuTokens} of 80 tokens.`:'The GPU-only run cannot start because the memory need exceeds its VRAM.')};
  }
  function performance(step,s,compact,motion){
    const esc=window.K0P1Scenes.escape,number=v=>v.toFixed(1),seconds=v=>(Math.round((v+1e-9)*100)/100).toFixed(2)+' s';
    const timeline=(wait,writing,scale)=>`<div class="perf-timeline" aria-label="Initial wait ${seconds(wait)}, writing ${seconds(writing)}"><span class="perf-wait" style="width:${wait/scale*100}%"></span><span class="perf-writing" style="width:${writing/scale*100}%"></span></div>`;
    let content='',description='';
    if(step<3){
      const capacity=Math.max(s.totalGiB,s.vram),split=step===2;
      const parts=split?[[s.weightGiB,'Model weights','weights'],[s.cacheGiB,'Context cache','cache'],[s.overheadGiB,'Runtime allowance','runtime']]:[[s.weightGiB,'Model weights','weights'],[s.cacheGiB+s.overheadGiB,'Working memory','runtime']];
      const fits=s.totalGiB<=s.vram,remaining=Math.abs(s.vram-s.totalGiB),result=fits?`Fits with ${number(remaining)} GiB to spare`:`Needs ${number(remaining)} GiB more than the GPU has`;
      content=`<h3>${['Will this model fit?','Less space for the same model','Context uses memory too'][step]}</h3><p class="perf-setup">${s.billions}B parameters, ${s.bits}-bit weights, ${s.contextLength.toLocaleString('en-US')} context tokens.</p><div class="perf-memory-heading"><strong>${number(s.totalGiB)} GiB needed</strong><span><i class="perf-capacity-key" aria-hidden="true"></i>${s.vram} GiB GPU capacity</span></div><div class="perf-memory-bar" role="img" aria-label="${esc(parts.map(([size,label])=>label+' '+number(size)+' GiB').join(', ')+'. '+result)}">${parts.map(([size,,key])=>`<span class="perf-${key}" style="width:${size/capacity*100}%"></span>`).join('')}<i class="perf-capacity-marker" style="left:${Math.min(99.7,s.vram/capacity*100)}%" aria-hidden="true"></i></div><dl class="perf-memory-parts ${split?'is-split':''}">${parts.map(([size,label,key])=>`<div><dt><i class="perf-${key}" aria-hidden="true"></i>${label}</dt><dd>${number(size)} GiB</dd></div>`).join('')}</dl><p class="perf-conclusion ${fits?'is-fit':'is-over'}">${esc(result)}</p>`;
      description=`${number(s.totalGiB)} GiB estimated memory, ${s.vram} GiB capacity. ${result}.`;
    }else if(step===3){
      content=`<h3>The reply appears after an initial wait</h3><p class="perf-setup">This reply contains ${s.outputTokens} tokens and continues at ${s.tps} tokens per second after the first token.</p><dl class="perf-time-parts"><div><dt><i class="perf-wait" aria-hidden="true"></i>Initial wait</dt><dd>${seconds(s.ttft/1000)}</dd></div><div><dt><i class="perf-writing" aria-hidden="true"></i>Writing the rest</dt><dd>${seconds(s.writeDuration)}</dd></div></dl>${timeline(s.ttft/1000,s.writeDuration,s.duration)}<p class="perf-total">Estimated total <strong>${seconds(s.duration)}</strong></p>`;
      description=`Initial wait ${seconds(s.ttft/1000)}, writing ${seconds(s.writeDuration)}, total ${seconds(s.duration)}.`;
    }else{
      const c=s.comparison,total=v=>v.wait+(v.tokens-1)/v.tps,a=total(c.a),b=total(c.b),scale=Math.max(a,b),delta=Math.abs(a-b);
      const conclusion=s.compareCase===0?`B writes faster, but A finishes ${seconds(delta)} sooner.`:s.compareCase===1?`With the same initial wait and reply length, B finishes ${seconds(delta)} sooner.`:`B writes at the same speed, but its longer reply takes ${seconds(delta)} more.`;
      content=`<h3>Which reply finishes first?</h3><p class="perf-setup">${esc(c.label)}</p><div class="perf-compare-legend"><span><i class="perf-wait" aria-hidden="true"></i>Initial wait</span><span><i class="perf-writing" aria-hidden="true"></i>Writing</span></div><div class="perf-comparisons">${[['A',c.a,a],['B',c.b,b]].map(([label,v,t])=>`<section class="perf-comparison-row" aria-label="Request ${label}"><h4>Request ${label}<strong>${seconds(t)}</strong></h4>${timeline(v.wait,(v.tokens-1)/v.tps,scale)}<p>${v.wait.toFixed(1)} s initial wait, ${v.tps} tokens/sec, ${v.tokens} tokens.</p></section>`).join('')}</div><p class="perf-conclusion">${esc(conclusion)}</p>`;
      description=conclusion;
    }
    return {markup:`<section class="performance-demo" data-performance-view="${step<3?'memory':step===3?'timing':'compare'}" aria-label="${esc(description)}">${content}</section>`,description};
  }
  function evaluation(step,s,compact,motion){
    const w=compact?400:900,h=compact?660:475;let body='';
    const cards=[['Handbook source',s.audit.source,compact?20:25,30],['Reply to check',s.audit.reply,compact?20:475,compact?250:30]];
    cards.forEach(([title,value,x,y])=>{const ww=compact?360:400;body+=surface(x,y,ww,compact?190:235)+text(x+20,y+32,title,'svg-label','start')+lines(x+20,y+69,value,compact?31:35,'','start',26)});
    const verdict=s.verdict?{'supported':'Supported answer','unsupported':'Unsupported claim','uncertain':'Appropriate uncertainty'}[s.verdict]:'Your classification';
    const y=compact?530:355;
    body+=surface(compact?20:235,y,compact?360:430,86,s.verdict?'svg-selected':'svg-surface')+text(w/2,y+31,verdict,'svg-label')+text(w/2,y+60,`Practice score ${s.auditScore} / 4`,'svg-small');
    body+='<g data-evaluation-flow="true">'+(compact?flow('M200 230C200 245 390 235 390 260V480Q390 500 200 500V510',true,motion)+flow('M200 450V510',true,motion):flow('M225 283C225 318 450 302 450 337',true,motion)+flow('M675 283C675 318 450 302 450 337',true,motion))+'</g>';
    return view(w,h,body,'Read the reference and the reply separately. Classify the reply by whether it is supported, adds an unsupported claim, or identifies missing information.');
  }
  window.K0P1Scenes.register({assistant,context,retrieval,agent,multimodal,runtime,performance,evaluation});
})();
