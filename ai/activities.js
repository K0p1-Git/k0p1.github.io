// Browser-only activities. Fixed content is identified as a teaching simulation.
window.K0P1Activities=(() => {
  const escape=window.K0P1Scenes.escape;
  const kinds=new Set(['assistant','context','retrieval','agent','multimodal','runtime','performance','evaluation']);
  const handbook=[
    {id:'A',title:'Library',text:'The library closes at 18:00 on weekdays.'},
    {id:'B',title:'Workshop',text:'The robotics workshop is in Room 204.'},
    {id:'C',title:'Equipment loan',text:'Students may borrow equipment for 7 days.'},
    {id:'D',title:'Café',text:'The café serves lunch from 12:00 to 14:00 on weekdays.'},
    {id:'E',title:'Library loans',text:'A student card is required for library loans.'},
    {id:'F',title:'Workshop safety',text:'Robotics workshops require closed-toe shoes. Equipment is provided.'},
    {id:'G',title:'Equipment returns',text:'Return borrowed equipment to the library desk.'}
  ];
  const questions=['When does the library close on weekdays, and what do I need for a loan?','Which room is the robotics workshop in, and what should I wear?','How long can students borrow equipment, and where do I return it?','What are the swimming pool opening hours?'];
  const answerFacts=[
    [{source:'A',text:'On weekdays, the library closes at 18:00.',gap:'The closing time is not established by the retrieved chunks.'},{source:'E',text:'Bring a student card to take out a library loan.',gap:'The loan requirement is not established by the retrieved chunks.'}],
    [{source:'B',text:'The robotics workshop is in Room 204.',gap:'The workshop room is not established by the retrieved chunks.'},{source:'F',text:'Wear closed-toe shoes for the workshop.',gap:'The clothing requirement is not established by the retrieved chunks.'}],
    [{source:'C',text:'Students can borrow equipment for seven days.',gap:'The loan length is not established by the retrieved chunks.'},{source:'G',text:'Return it to the library desk.',gap:'The return location is not established by the retrieved chunks.'}],[]
  ];
  const turnText=i=>['Use metric units.','Explain in one line.','Talk about distance.','Add a short example.','Give another example.','Compare the examples.'][i]||`Follow-up ${i-5}: ${['Use a walking-distance example.','Explain the comparison.','Give another distance.','Use a familiar route.','Use kilometres.','Keep the conclusion brief.'][(i-6)%6]}`;
  const audits=[
    {title:'Workshop location',source:handbook[1].text,reply:'The robotics workshop is in Room 204.',answer:'supported',explanation:'The source supports the location in the reply.'},
    {title:'Library hours',source:handbook[0].text,reply:'The library closes at 20:00 on weekdays.',answer:'unsupported',explanation:'The reply changes 18:00 to 20:00. The source does not support that time.'},
    {title:'Equipment loan',source:handbook[2].text,reply:'You can borrow equipment for 7 days and must pay a $10 fee.',answer:'unsupported',explanation:'Seven days is supported. The fee is an extra claim absent from the source.'},
    {title:'Sunday opening',source:handbook[3].text,reply:'The note does not say whether the café opens on Sunday.',answer:'uncertain',explanation:'The source describes weekday lunch service, so Sunday opening remains unknown.'}
  ];
  const stock=Object.freeze({notebooks:7,markers:12});
  const words=text=>new Set((text.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2&&!['the','does','which','how','many','can','are','what','from','for','with','and'].includes(w)).map(w=>w.replace(/s$/,'')));
  const button=(attr,value,label,pressed)=>`<button type="button" ${attr}="${value}" aria-pressed="${pressed}">${label}</button>`;
  const range=(id,label,min,max,step,value)=>`<label for="${id}">${label} <output id="${id}-value">${value}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const select=(id,label,items,value)=>`<label for="${id}">${label}<select id="${id}">${items.map(([v,t])=>`<option value="${v}" ${String(v)===String(value)?'selected':''}>${escape(t)}</option>`).join('')}</select></label>`;
  function defaults(kind){
    const data={assistant:{assistantMode:'tuned'},context:{budget:32,turns:3,memory:false,compactCount:0},retrieval:{ragQuestion:0,ragSearched:false,ragDrop:false,ragComposed:false,ragManual:false,ragLimit:2,ragInspect:null},agent:{playbackSpeed:1,item:'notebooks',allowTool:false,agentPhase:0,agentBlocked:false,toolValue:null},multimodal:{modality:'image',detail:4},runtime:{deployment:'local',memoryNeed:6,runtimeTicks:0,playbackSpeed:1},performance:{billions:8,bits:16,contextLength:4096,vram:16,tps:100,ttft:500,outputTokens:200,compareCase:0},evaluation:{auditIndex:0,auditAnswers:{}}};
    return data[kind]||{};
  }
  function prepare(kind,s,step=0){
    if(kind==='assistant')s.example=s.assistantMode==='base'?'Token: a unit in a sequence. Tokens can represent words or parts of words.':'A token is a small piece of input, such as a word or part of a word. For example, “learning” may be split into smaller pieces.';
    if(kind==='context'){
      const previous=s.contextSnapshot;
      const capacity=s.budget-12-(s.memory?2:0),recent=s.turns-s.compactCount;
      const kept=Math.min(recent,Math.floor(capacity/4));
      s.summaryIncluded=s.compactCount>0&&capacity-kept*4>=4;
      s.summaryText=s.compactCount?'Use metric units; answer briefly about distance'+(s.compactCount>=4?' with examples.':'.'):'';
      s.contextTurns=Array.from({length:s.turns},(_,i)=>({id:i+1,text:turnText(i),compacted:i<s.compactCount,kept:i>=s.compactCount&&i>=s.turns-kept}));
      s.historyUnits=kept*4;s.summaryUnits=s.summaryIncluded?4:0;
      s.inputUsed=8+s.historyUnits+s.summaryUnits+(s.memory?2:0);s.used=s.inputUsed+4;s.free=s.budget-s.used;
      s.evicted=recent-kept;s.metricAvailable=s.memory||s.summaryIncluded||s.contextTurns[0].kept;
      s.allocations=[
        {key:'instructions',label:'Instructions',units:4},
        {key:'question',label:'Question',units:4},
        {key:'history',label:'Earlier turns',units:s.historyUnits},
        {key:'summary',label:'Summary',units:s.summaryUnits},
        {key:'memory',label:'Saved note',units:s.memory?2:0},
        {key:'free',label:'Free space',units:s.free},
        {key:'output',label:'Output reserved',units:4}
      ];
      s.contextScrollToLatest=Boolean(s.pendingContextAction?.startsWith('Added turn'));
      if(s.pendingContextAction&&previous){
        const removed=previous.included.filter(id=>!s.contextTurns.some(t=>t.id===id&&(t.kept||t.compacted)));
        const summaryRemoved=previous.summaryIncluded&&!s.summaryIncluded&&s.compactCount>0;
        if(s.contextScrollToLatest){
          const dropped=removed.length*4+(summaryRemoved?4:0);
          const excluded=removed.length?`Turn ${removed.join(', ')} excluded from input. `:summaryRemoved?'The summary was excluded from input. ':'';
          s.contextChange=`Added turn ${s.turns}. ${excluded}Context: ${previous.used}${dropped?' − '+dropped:''} + 4 = ${s.used}/${s.budget}. `+(dropped?'Original turns remain in chat history.':`Free space: ${previous.free} → ${s.free} units.`);
        }else s.contextChange=s.pendingContextAction+'. '+(removed.length?`${removed.length} whole turn${removed.length===1?'':'s'} (${removed.length*4} units) moved outside the request. `:'')+(summaryRemoved?'The summary also moved outside the request. ':'')+`Free space: ${previous.free} → ${s.free} units.`;
      }
      if(!previous)s.contextChange='Three earlier turns are already loaded. The starting allocation includes them and the four-unit output reserve.';
      delete s.pendingContextAction;
      const nextKept=Math.min(recent+1,Math.floor(capacity/4));
      s.nextDroppedIds=s.contextTurns.filter(t=>t.kept&&t.id<=s.turns+1-nextKept).map(t=>t.id);
      s.nextDropsSummary=s.summaryIncluded&&capacity-nextKept*4<4;
      s.nextTurnLabel=s.nextDroppedIds.length?'Add + drop oldest':s.nextDropsSummary?'Add + drop summary':'Add a turn';
      s.nextTurnNotice=s.nextDroppedIds.length?`Adding a turn excludes turn ${s.nextDroppedIds.join(', ')} from the current input. Compact first to preserve key details.`:s.nextDropsSummary?'Adding a turn excludes the summary from the current input. Compact again to preserve key details.':'Add one four-unit turn to the current input.';
      s.contextSnapshot={included:s.contextTurns.filter(t=>t.kept).map(t=>t.id),free:s.free,used:s.used,summaryIncluded:s.summaryIncluded};
    }
    if(kind==='retrieval'){
      if(!s.ragManual){if(step>=1)s.ragSearched=true;if(step>=3)s.ragComposed=true}
      const query=words(questions[s.ragQuestion]);
      const ranked=handbook.map(doc=>{const matched=[...words(doc.text)].filter(w=>query.has(w));return {...doc,matched,score:matched.length}}).sort((a,b)=>b.score-a.score);
      s.ranked=ranked;s.retrieved=s.ragSearched?ranked.filter((doc,i)=>doc.score>0&&!(s.ragDrop&&i===0)).slice(0,s.ragLimit):[];
      const supplied=new Set(s.retrieved.map(d=>d.id)),facts=answerFacts[s.ragQuestion];
      s.claims=s.ragComposed?facts.filter(f=>supplied.has(f.source)):[];
      s.gaps=s.ragComposed?facts.filter(f=>!supplied.has(f.source)).map(f=>f.gap):[];
      if(s.ragComposed&&!facts.length)s.gaps=['The available passages do not answer this question.'];
      s.ragAnswer=!s.ragSearched?'Search the collection to find relevant chunks.':!s.ragComposed?'Compose an answer from the supplied chunks.':[...s.claims.map(f=>`${f.text} [${f.source}]`),...s.gaps].join(' ');
    }
    if(kind==='multimodal'){
      s.units=s.modality==='text'?4:s.modality==='image'?s.detail*s.detail:s.detail*2;
      s.mediaLabel=s.modality==='text'?'Text pieces':s.modality==='image'?'Image patches':'Audio frames';
    }
    if(kind==='runtime'){
      s.runtimeStep=step;s.runtimeElapsed=s.runtimeTicks/4;s.runtimeGpuFits=s.memoryNeed<=8;
      s.runtimeCpuTokens=Math.min(80,s.runtimeTicks*2);s.runtimeGpuTokens=s.runtimeGpuFits?Math.min(80,s.runtimeTicks*8):0;
      s.runtimeCpuDone=s.runtimeCpuTokens===80;s.runtimeGpuDone=s.runtimeGpuTokens===80;
    }
    if(kind==='performance'){
      s.performanceStep=step;
      s.weightGiB=s.billions*1e9*s.bits/8/(2**30);
      s.cacheGiB=2*32*8*128*2*s.contextLength/(2**30);
      s.overheadGiB=2;s.totalGiB=s.weightGiB+s.cacheGiB+s.overheadGiB;
      s.writeDuration=(s.outputTokens-1)/s.tps;
      s.duration=s.ttft/1000+s.writeDuration;
      s.comparison=performanceComparisons[s.compareCase||0];
    }
    if(kind==='evaluation'){s.audit=audits[s.auditIndex];s.verdict=s.auditAnswers[s.auditIndex]||null;s.auditScore=Object.entries(s.auditAnswers).filter(([i,v])=>audits[Number(i)].answer===v).length}
  }
  function agentEvent(s){
    const events=[
      ['Ready to create a tool request','User to model',`How many ${s.item} are left?`,'The question is available. No tool has run.'],
      ['The model sends a tool request','Model to harness',`lookup_stock({ item: "${s.item}" })`,'The request names a tool and its argument. Permission has not been checked.'],
      s.agentBlocked?['The harness blocks the request','Harness stops the call','Read-only inventory permission is off.','Nothing was sent to the tool. Enable access, then continue.']:['The harness approves the call','Harness permission check',`Access allowed; item "${s.item}" is valid.`,'Approval is separate from execution. The lookup has not run yet.'],
      ['The inventory lookup runs','Harness to inventory lookup',`lookup_stock("${s.item}") returns ${s.toolValue}`,'The tool read the inventory. The model has not received this result yet.'],
      ['The harness returns the result','Inventory lookup to harness to model',`{ "item": "${s.item}", "count": ${s.toolValue} }`,'The returned data becomes part of the model input for its reply.'],
      ['The model writes the answer','Model to user',`There are ${s.toolValue} ${s.item} left.`,'The answer uses the returned tool result. The example is complete.']
    ];
    const [title,route,payload,explanation]=events[s.agentPhase];
    return {title,route,payload,explanation};
  }
  const performanceComparisons=[
    {label:'Faster writing, longer wait',a:{wait:.5,tps:100,tokens:200},b:{wait:2,tps:200,tokens:200}},
    {label:'Faster writing, same wait',a:{wait:.5,tps:100,tokens:200},b:{wait:.5,tps:200,tokens:200}},
    {label:'Longer reply, same speed',a:{wait:.5,tps:100,tokens:200},b:{wait:.5,tps:100,tokens:400}}
  ];
  const performancePrompts=[
    ['Try a model size','Change the model size or GPU capacity. Other settings carry forward through the memory steps.'],
    ['Use fewer bits per weight','Keep the same model. Change only how much space each weight uses.'],
    ['Make the context longer','The weights stay fixed. Watch how much memory the context cache needs.'],
    ['Change one part of the wait','Adjust the initial wait, writing speed, or reply length and watch the total time.'],
    ['Compare two requests','Choose an example. Both timelines use the same time scale.']
  ];
  function performanceControls(s){
    const perfRange=(id,label,min,max,increment,value)=>`<label for="${id}"><span>${label} <output id="${id}-value">${value}</output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${increment}" value="${value}"></label>`;
    const field=(steps,markup)=>`<div class="performance-fields" data-performance-steps="${steps}">${markup}</div>`;
    return '<div class="performance-controls">'+
      field('0',select('perf-parameters','Model size',[[3,'3B parameters'],[8,'8B parameters'],[14,'14B parameters'],[32,'32B parameters']],s.billions)+select('perf-vram','GPU memory',[[8,'8 GiB'],[12,'12 GiB'],[16,'16 GiB'],[24,'24 GiB']],s.vram))+
      field('1',select('perf-bits','Bits per weight',[[16,'16 bits'],[8,'8 bits'],[4,'4 bits']],s.bits))+
      field('2',perfRange('perf-context','Context tokens',512,32768,512,s.contextLength))+
      field('3',select('perf-output','Reply length',[[100,'100 tokens'],[200,'200 tokens'],[400,'400 tokens']],s.outputTokens)+perfRange('perf-ttft','Initial wait',0,3000,100,s.ttft)+perfRange('perf-tps','Writing speed',25,300,25,s.tps))+
      field('4',select('perf-comparison','Comparison',performanceComparisons.map((c,i)=>[i,c.label]),s.compareCase))+
      '<button type="button" id="perf-reset">Reset example</button></div>';
  }
  function controls(kind,s){
    if(kind==='assistant')return button('data-assistant-mode','base','Base-style example',s.assistantMode==='base')+button('data-assistant-mode','tuned','Assistant-style example',s.assistantMode==='tuned');
    if(kind==='context')return range('context-budget','Window budget',16,32,4,s.budget)+'<button type="button" id="context-add">Add a turn</button><button type="button" id="context-compact">Compact earlier turns</button><button type="button" id="context-restore">Restore full turns</button><button type="button" id="context-reset">Reset turns</button>'+`<label class="check-control"><input type="checkbox" id="context-memory" ${s.memory?'checked':''}>Insert saved metric note (2 units)</label>`;
    if(kind==='retrieval')return select('rag-question','Question',questions.map((q,i)=>[i,q]),s.ragQuestion)+select('rag-limit','Chunks to supply',[[1,'1 chunk'],[2,'2 chunks'],[3,'3 chunks']],s.ragLimit)+'<button type="button" id="retrieve-docs">Search chunks</button><button type="button" id="compose-answer">Compose answer</button>'+`<label class="check-control"><input type="checkbox" id="rag-drop" ${s.ragDrop?'checked':''}>Exclude the best matching chunk</label>`;
    if(kind==='agent')return '<div class="agent-settings">'+select('tool-item','Item',Object.keys(stock).map(k=>[k,k]),s.item)+`<label class="check-control"><input type="checkbox" id="allow-tool" ${s.allowTool?'checked':''}>Allow read-only inventory lookup</label></div><div class="playback-controls"><button type="button" id="agent-play">Run example</button><button type="button" id="agent-advance">Create request</button>`+select('agent-speed','Playback speed',[[.5,'0.5×'],[1,'1×'],[2,'2×'],[4,'4×']],s.playbackSpeed)+'<button type="button" id="agent-reset">Reset</button></div>';
    if(kind==='multimodal')return ['text','image','audio'].map(v=>button('data-modality',v,v[0].toUpperCase()+v.slice(1),s.modality===v)).join('')+select('media-detail','Detail',[[2,'Coarse'],[4,'Fine']],s.detail);
    if(kind==='runtime')return '<div class="runtime-settings">'+select('runtime-memory','Example memory needed',[[6,'6 GiB: fits in RAM and VRAM'],[12,'12 GiB: fits only in RAM']],s.memoryNeed)+'<div class="runtime-location" data-runtime-location>'+button('data-deployment','local','On your computer',s.deployment==='local')+button('data-deployment','cloud','On a hosted server',s.deployment==='cloud')+'</div></div><div class="playback-controls"><button type="button" id="runtime-play">Play comparison</button><button type="button" id="runtime-once">Advance 0.25 s</button>'+select('runtime-speed','Playback speed',[[.5,'0.5×'],[1,'1×'],[2,'2×'],[4,'4×']],s.playbackSpeed)+'<button type="button" id="runtime-reset">Reset clock</button></div>';
    if(kind==='performance')return performanceControls(s);
    if(kind==='evaluation')return select('evaluation-case','Practice item',audits.map((a,i)=>[i,`${i+1}. ${a.title}`]),s.auditIndex)+['supported','unsupported','uncertain'].map((v,i)=>button('data-verdict',v,['Supported answer','Unsupported claim','Appropriate uncertainty'][i],s.verdict===v)).join('');
    return '';
  }
  function status(kind,s){
    if(kind==='assistant')return '';
    if(kind==='context')return s.contextChange;
    if(kind==='retrieval')return !s.ragSearched?'Search to compare keyword matches across seven chunks.':!s.ragComposed?`${s.retrieved.length} chunks supplied. Compose an answer, then inspect its citations.`:`${s.claims.length} supported claim${s.claims.length===1?'':'s'} composed${s.gaps.length?'; missing evidence is identified':''}. Select a source ID to check the original chunk.`;
    if(kind==='agent')return agentEvent(s).explanation;
    if(kind==='multimodal')return `${s.units} ${s.mediaLabel.toLowerCase()}.`;
    if(kind==='runtime'){
      if(s.runtimeStep===3)return s.deployment==='local'?'Your computer stores the model and runs the calculations. The hosted server is not involved.':'The server stores the model and runs the calculations. Your app sends a prompt and receives its reply through the API.';
      if(!s.runtimeGpuFits)return s.runtimeCpuDone?'CPU finished in 10.00 s. This model fits in RAM, but the GPU-only run cannot fit in 8 GiB of VRAM.':s.runtimeTicks?'The CPU is generating. The GPU-only run cannot start because 12 GiB does not fit in 8 GiB of VRAM.':'This model fits in RAM. Play the comparison to see the CPU run while the GPU-only example stays blocked.';
      if(s.runtimeCpuDone)return 'Both generated 80 tokens. In this example, the GPU finished in 2.50 s and the CPU in 10.00 s.';
      if(s.runtimeGpuDone)return 'The GPU has finished. The CPU is still generating the same number of tokens.';
      return s.runtimeTicks?'Both processors are generating. Watch their token counts on the same clock.':'Play both processors together, or advance their shared clock one step at a time.';
    }
    if(kind==='performance'){
      if(s.performanceStep===0)return 'B means billion parameters. A larger model needs more space at the same number of bits per weight.';
      if(s.performanceStep===1)return `The same ${s.billions}B model uses ${(s.billions*1e9*16/8/(2**30)).toFixed(1)} GiB for 16-bit weights, compared with ${s.weightGiB.toFixed(1)} GiB at your selected ${s.bits} bits.`;
      if(s.performanceStep===2)return `The cache uses ${s.cacheGiB.toFixed(1)} GiB for ${s.contextLength.toLocaleString('en-US')} context tokens. The model weights stay at ${s.weightGiB.toFixed(1)} GiB.`;
      if(s.performanceStep===3)return `The first token appears after ${(s.ttft/1000).toFixed(1)} s. Writing the other ${s.outputTokens-1} tokens takes ${s.writeDuration.toFixed(2)} s at ${s.tps} tokens/sec.`;
      return 'Compare the initial wait, writing speed, and reply length before deciding which request finishes sooner.';
    }
    if(kind==='evaluation')return s.verdict?`${s.verdict===s.audit.answer?'Correct.':'Try again.'} ${s.audit.explanation} Practice score: ${s.auditScore} of ${audits.length}.`:`Read both panels before classifying. Practice score: ${s.auditScore} of ${audits.length}.`;
    return '';
  }
  function click(kind,s,b){
    if(kind==='assistant'&&b.dataset.assistantMode)s.assistantMode=b.dataset.assistantMode;
    if(kind==='context'){
      if(b.id==='context-add'){s.turns++;s.pendingContextAction=`Added turn ${s.turns} (4 units)`}
      if(b.id==='context-compact'){s.compactCount=s.turns;s.pendingContextAction=`Compacted ${s.turns} turns from ${s.turns*4} to 4 units`}
      if(b.id==='context-restore'){s.compactCount=0;s.pendingContextAction='Restored the full turns'}
      if(b.id==='context-reset'){s.turns=3;s.compactCount=0;s.pendingContextAction='Reset to the three starting turns'}
    }
    if(kind==='retrieval'){
      if(b.id==='retrieve-docs'){s.ragManual=true;s.ragSearched=true;s.ragComposed=false;s.ragInspect=null}
      if(b.id==='compose-answer'&&s.ragSearched){s.ragManual=true;s.ragComposed=true}
      if(b.dataset.ragSource&&handbook.some(d=>d.id===b.dataset.ragSource))s.ragInspect=b.dataset.ragSource;
    }
    if(kind==='agent'){
      if(b.id==='agent-reset'){s.agentPhase=0;s.agentBlocked=false;s.toolValue=null}
      if(b.id==='agent-advance'){
        if(s.agentPhase===0){s.agentPhase=1;s.agentBlocked=false}
        else if(s.agentPhase===1){s.agentPhase=2;s.agentBlocked=!s.allowTool||!Object.hasOwn(stock,s.item)}
        else if(s.agentPhase===2){if(!s.allowTool||!Object.hasOwn(stock,s.item)){s.agentBlocked=true;return}s.toolValue=stock[s.item];s.agentPhase=3;s.agentBlocked=false}
        else if(s.agentPhase===3)s.agentPhase=4;
        else if(s.agentPhase===4)s.agentPhase=5;
      }
    }
    if(kind==='multimodal'&&b.dataset.modality)s.modality=b.dataset.modality;
    if(kind==='runtime'){
      if(b.dataset.deployment&&b.dataset.deployment!==s.deployment){s.deployment=b.dataset.deployment;s.runtimeTicks=0}
      if(b.id==='runtime-once')s.runtimeTicks=Math.min(40,s.runtimeTicks+1);
      if(b.id==='runtime-reset')s.runtimeTicks=0;
    }
    if(kind==='performance'&&b.id==='perf-reset')Object.assign(s,defaults('performance'));
    if(kind==='evaluation'&&b.dataset.verdict)s.auditAnswers[s.auditIndex]=b.dataset.verdict;
  }
  function input(kind,s,target){
    const map={'agent-speed':'playbackSpeed','runtime-speed':'playbackSpeed','runtime-memory':'memoryNeed','context-budget':'budget','rag-question':'ragQuestion','rag-limit':'ragLimit','media-detail':'detail','perf-parameters':'billions','perf-bits':'bits','perf-context':'contextLength','perf-vram':'vram','perf-tps':'tps','perf-ttft':'ttft','perf-output':'outputTokens','perf-comparison':'compareCase','evaluation-case':'auditIndex'};
    if(map[target.id])s[map[target.id]]=Number(target.value);
    if(target.id==='context-budget')s.pendingContextAction=`Changed the window to ${s.budget} units`;
    if(target.id==='context-memory'){s.memory=target.checked;s.pendingContextAction=s.memory?'Inserted the saved note (2 units)':'Removed the saved note (2 units)'}
    if(target.id==='rag-drop')s.ragDrop=target.checked;
    if(target.id==='rag-question')s.ragSearched=false;
    if(['rag-question','rag-drop','rag-limit'].includes(target.id)){s.ragManual=true;s.ragComposed=false;s.ragInspect=null}
    if(target.id==='allow-tool'){s.allowTool=target.checked;s.agentBlocked=s.agentPhase===2&&!target.checked}
    if(target.id==='tool-item'){s.item=target.value;s.agentPhase=0;s.agentBlocked=false;s.toolValue=null}
    if(target.id==='runtime-memory')s.runtimeTicks=0;
  }
  function sync(kind,s,root){
    const el=id=>root.querySelector('#'+id),disabled=(id,value)=>{if(el(id))el(id).disabled=value};
    const pressed=(attr,value)=>root.querySelectorAll('['+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attr)===value)));
    if(kind==='assistant')pressed('data-assistant-mode',s.assistantMode);
    if(kind==='context'){el('context-add').textContent=s.nextTurnLabel;el('context-add').title=s.nextTurnNotice;el('context-budget-value').value=s.budget;disabled('context-compact',s.compactCount===s.turns);disabled('context-restore',s.compactCount===0);const list=root.ownerDocument.getElementById('context-turn-list');if(list)list.scrollTop=s.contextScrollToLatest?list.scrollHeight:0}
    if(kind==='retrieval')disabled('compose-answer',!s.ragSearched);
    if(kind==='agent'){
      el('agent-play').textContent=s.activityRunning?'Pause example':s.agentPhase>=5?'Run again':s.agentPhase>0?'Continue example':'Run example';
      el('agent-advance').textContent=['Create request','Check permission',s.agentBlocked?'Check permission':'Run lookup','Return result','Write answer','Completed'][s.agentPhase];
      disabled('agent-advance',s.agentPhase>=5);disabled('tool-item',Boolean(s.activityRunning));disabled('allow-tool',Boolean(s.activityRunning));
    }
    if(kind==='multimodal'){pressed('data-modality',s.modality);disabled('media-detail',s.modality==='text')}
    if(kind==='runtime'){
      pressed('data-deployment',s.deployment);const locationStep=s.runtimeStep===3;root.querySelector('[data-runtime-location]').hidden=!locationStep;
      el('runtime-memory').closest('label').hidden=locationStep;root.querySelector('.playback-controls').hidden=locationStep;
      root.ownerDocument.getElementById('explore-title').textContent=locationStep?'Choose where the model runs':'Run the same task on both processors';
      root.ownerDocument.getElementById('scene-label').textContent=locationStep?'Choose where the model runs':'Compare CPU and GPU generation';
      root.ownerDocument.getElementById('explore-description').textContent=locationStep?'Switch locations and watch the weights and engine move. The chat app stays on your computer.':'Play the comparison or advance its clock by 0.25 seconds. Both bars use the same 80-token target.';
      root.querySelectorAll('[data-deployment]').forEach(b=>b.disabled=Boolean(s.activityRunning));disabled('runtime-memory',Boolean(s.activityRunning));
      el('runtime-play').textContent=s.activityRunning?'Pause comparison':s.runtimeTicks>=40?'Run again':s.runtimeTicks?'Continue comparison':'Play comparison';
      disabled('runtime-once',s.runtimeTicks>=40);
    }
    if(kind==='performance'){
      root.querySelectorAll('[data-performance-steps]').forEach(group=>group.hidden=!group.dataset.performanceSteps.split(' ').includes(String(s.performanceStep)));
      el('perf-context-value').value=s.contextLength.toLocaleString('en-US');el('perf-tps-value').value=s.tps+' tokens/sec';el('perf-ttft-value').value=(s.ttft/1000).toFixed(1)+' s';
      for(const [id,key] of [['perf-parameters','billions'],['perf-vram','vram'],['perf-bits','bits'],['perf-context','contextLength'],['perf-output','outputTokens'],['perf-tps','tps'],['perf-ttft','ttft'],['perf-comparison','compareCase']])el(id).value=s[key];
      root.ownerDocument.getElementById('explore-title').textContent=performancePrompts[s.performanceStep][0];
      root.ownerDocument.getElementById('explore-description').textContent=performancePrompts[s.performanceStep][1];
    }
    if(kind==='evaluation')pressed('data-verdict',s.verdict);
  }
  return {has:kind=>kinds.has(kind),defaults,prepare,controls,status,click,input,sync,handbook,questions,words,agentEvent};
})();
