// Diagram renderers. All text inputs are escaped; all animation is local SVG.
window.K0P1Scenes = (() => {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text = (x,y,value,cls='',anchor='middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${escape(value)}</text>`;
  const surface = (x,y,w,h,cls='svg-surface',radius=8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" class="${cls}"/>`;
  const path = (d,cls='svg-detail') => `<path d="${d}" class="${cls}"/>`;
  const wrap = (value,limit) => {
    const words=String(value).split(/\s+/),lines=[];let line='';
    for(let word of words){while(word.length>limit){if(line){lines.push(line);line=''}lines.push(word.slice(0,limit));word=word.slice(limit)}if((line+' '+word).trim().length>limit){lines.push(line);line=word}else line=(line+' '+word).trim()}
    if(line)lines.push(line);return lines;
  };
  function svg(w,h,body,description){
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(description)}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="scene-arrow" data-arrowhead="filled" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1 1L11 6L1 11Z" fill="var(--control-line)" stroke="none"/></marker><marker id="scene-arrow-active" data-arrowhead="filled" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1 1L11 6L1 11Z" fill="var(--accent)" stroke="none"/></marker><pattern id="scene-grid" width="28" height="16" patternUnits="userSpaceOnUse"><path d="M0 8L14 0L28 8L14 16Z" fill="none" stroke="var(--line)" stroke-width=".45" opacity=".25"/></pattern></defs><rect x="12" y="20" width="${w-24}" height="${h-32}" fill="url(#scene-grid)"/>${body}</svg>`;
  }
  function flow(d,active,motion){
    return `<path d="${d}" class="svg-wire ${active?'active':''}" marker-end="url(#${active?'scene-arrow-active':'scene-arrow'})"/>`+(active&&motion?`<circle r="4.5" class="svg-accent"><animateMotion dur="2.5s" path="${d}" repeatCount="indefinite"/></circle>`:'');
  }
  const platform = (x,y,w=150) => `<path d="M${x-w/2} ${y}l${w/2} -22l${w/2} 22l-${w/2} 22Z" class="svg-platform"/>`;
  function device(kind,x,y,label,sub,phase='active',component=''){
    let drawing='';
    if(kind==='person')drawing=`<circle cx="${x}" cy="${y-38}" r="15" class="svg-surface"/><path d="M${x-25} ${y+25}v-26q0-21 25-21t25 21v26" class="svg-surface"/>${path(`M${x-15} ${y+7}h30m-20 18v15m10-15v15`)}${surface(x+10,y-10,35,25,'svg-surface',3)}${path(`M${x+15} ${y-3}h24m-24 7h15`)}`;
    if(kind==='app')drawing=`${surface(x-49,y-56,98,91)}${path(`M${x-49} ${y-34}h98`)}<circle cx="${x-35}" cy="${y-45}" r="3" class="svg-accent"/><circle cx="${x-24}" cy="${y-45}" r="3" class="svg-blue"/>${surface(x-35,y-21,65,18,'svg-soft',4)}${path(`M${x-35} ${y+9}h59m-59 11h41`)}`;
    if(kind==='chip'){
      drawing=surface(x-45,y-46,90,80);
      for(let i=0;i<5;i++)drawing+=path(`M${x-55} ${y-32+i*14}h10m90 0h10M${x-29+i*14} ${y-56}v10m0 80v10`);
      drawing+=surface(x-28,y-29,56,46,'svg-soft',5);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)drawing+=`<circle cx="${x-16+i*16}" cy="${y-18+j*12}" r="3" class="svg-accent"/>`;
    }
    if(kind==='paper')drawing=`${surface(x-38,y-58,76,98)}${path(`M${x-24} ${y-35}h46m-46 14h46m-46 14h38m-38 14h43m-43 14h25`)}`;
    if(kind==='rules')drawing=`${surface(x-44,y-51,88,89)}${path(`M${x-25} ${y-27}h50m-50 18h17m13 0h20m-50 18h50`)}${text(x,y+33,'if → then','svg-mono')}`;
    if(kind==='network'){
      for(const a of [-1,1])for(const b of [-1,0,1])drawing+=path(`M${x-36} ${y+a*25}L${x} ${y+b*25}M${x} ${y+b*25}L${x+36} ${y+a*25}`,'svg-wire');
      for(const [dx,ys] of [[-36,[-25,25]],[0,[-25,0,25]],[36,[-25,25]]])for(const dy of ys)drawing+=`<circle cx="${x+dx}" cy="${y+dy}" r="7" class="svg-soft" stroke="var(--accent)" stroke-width="1.5"/>`;
    }
    return `<g class="svg-node ${phase}" ${component?`data-component="${component}"`:''}>${platform(x,y+62)}${drawing}${text(x,y+108,label,'svg-label')}${sub?text(x,y+130,sub,'svg-small'):''}</g>`;
  }
  function system(step,s,compact,motion){
    const w=compact?400:900,h=compact?530:330;
    if(step===4){
      let body='';const labels=['Artificial intelligence','Machine learning','Deep learning','Language models'];
      const startX=compact?20:105,startY=30,width=compact?360:690;
      labels.forEach((label,i)=>{const inset=i*(compact?18:38);body+=surface(startX+inset,startY+i*61,width-inset*2,h-55-i*61,i===3?'svg-selected':'svg-surface',10)+text(startX+inset+20,startY+i*61+32,label,'svg-label','start')});
      return {markup:svg(w,h,body,'Nested AI, machine learning, deep learning and language-model regions.'),description:'AI is the broad category. Most current LLMs use deep learning.'};
    }
    const points=compact?[[100,95],[300,95],[100,325],[300,325]]:[[110,135],[335,135],[560,135],[785,135]];
    const lines=compact?['M165 95H230','M300 165C300 240 100 220 100 255','M165 325H230']:['M180 135H260','M405 135H485','M630 135H710'];
    let body=lines.map((d,i)=>flow(d,i===Math.max(0,step-1),motion)).join('');
    const parts=[['person','You','Ask a question','user'],['app','Chat app','Prepares the input','app'],['chip','Language model','Calculates output','model'],['paper','Response','Shown by the app','answer']];
    parts.forEach(([kind,label,sub,id],i)=>{const phase=s.component? s.component===id?'active':'seen':i===step?'active':i<step?'seen':'';body+=device(kind,...points[i],label,sub,phase,id)});
    return {markup:svg(w,h,body,'A person sends a question to a chat app, which calls a language model and displays its response.'),description:'The application, model, and displayed answer are separate parts of the system.'};
  }
  function history(step,s,compact,motion){
    const items=[['rules','Rules','Decisions written by people'],['paper','Examples','Learn from a dataset'],['network','Networks','Learn representations'],['chip','Transformers','Attention-based architecture'],['app','Assistants','A model inside an application']];
    if(compact){let body='';items.forEach(([kind,label,sub],i)=>{const y=55+i*112;if(i<4)body+=flow(`M70 ${y+28}V${y+88}`,i===step-1,motion);body+=`<g><circle cx="70" cy="${y}" r="26" class="${i===step?'svg-selected':'svg-surface'}"/>${text(70,y+6,String(i+1),'svg-label')}${text(117,y-3,label,'svg-label','start')}${text(117,y+23,sub,'svg-small','start')}</g>`});body+=text(200,560,s.historyMode==='rules'?'A rule matches “opening hours”.':'Examples teach a message classifier.','svg-small');return {markup:svg(400,590,body,'A sequence of rules, examples, networks, Transformers and assistants.'),description:'A simplified history of approaches, not a claim that older methods disappeared.'}}
    let body='';items.forEach(([kind,label,sub],i)=>{const x=90+i*180;if(i<4)body+=flow(`M${x+65} 120H${x+110}`,i===step-1,motion);body+=device(kind,x,120,label,'',i===step?'active':i<step?'seen':'')});
    body+=text(450,300,s.historyMode==='rules'?'Handwritten rule: “opening hours” → return schedule':'Learned classifier: examples → adjusted parameters → prediction','svg-mono');
    return {markup:svg(900,335,body,'A simplified progression from handwritten rules to AI assistants.'),description:'Both handwritten rules and learned models are still used in software.'};
  }
  function training(step,s,compact,motion){
    const w=compact?400:900,h=compact?460:350,input=s.trainingInput,prediction=input*s.weight,target=input*2;
    const dx=compact?20:45,dy=compact?25:48;
    let body=surface(dx,dy,compact?160:190,170)+text(dx+20,dy+28,'Training pairs','svg-label','start');
    [1,2,3].forEach((x,i)=>body+=text(dx+22,dy+67+i*31,`${x} → ${x*2}`,'svg-mono','start'));
    const cx=compact?290:405,cy=compact?90:125;
    body+=device('chip',cx,cy,'One weight',s.weight.toFixed(2),step===3?'active':'seen');
    if(!compact)body+=flow('M245 125H327',step>0,motion);
    const bx=compact?30:590,by=compact?280:95,bw=compact?340:255;
    body+=text(bx,by-18,`Input ${input} → target ${target}`,'svg-label','start');
    body+=text(bx,by+14,`Prediction ${prediction.toFixed(2)}`,'svg-small','start')+surface(bx,by+26,bw,18,'probability-track',3)+surface(bx,by+26,Math.max(1,bw*prediction/8),18,'probability-bar',3);
    body+=text(bx,by+78,`Target ${target.toFixed(2)}`,'svg-small','start')+surface(bx,by+90,bw,18,'probability-track',3)+surface(bx,by+90,bw*target/8,18,'svg-blue',3);
    body+=text(bx,by+145,`Example loss: ${((target-prediction)**2).toFixed(2)}`,'svg-mono','start');
    if(!compact){
      body+='<defs><marker id="training-update-arrow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L11 6L1 11Z" fill="var(--accent)"/></marker></defs>';
      body+=flow('M720 270C720 315 405 315 405 294L405 278',step>=2,motion).replace(/marker-end="url\(#scene-arrow(?:-active)?\)"/,'data-training-return="" marker-end="url(#training-update-arrow)"')+text(450,337,`${s.trainingSteps} training updates`,'svg-small');
    }
    return {markup:svg(w,h,body,'A one-weight predictor learns from three input-output pairs. Prediction and target bars show the current error.'),description:`One-parameter teaching model. Training updates: ${s.trainingSteps}. Blue is the target; green is the prediction.`};
  }
  function tokens(step,s,compact,motion){
    const w=compact?400:900,h=compact?490:350;
    let body=surface(20,24,w-40,compact?100:75);
    wrap(s.tokenText,compact?28:65).slice(0,3).forEach((line,i)=>body+=text(40,57+i*23,line,'svg-mono','start'));
    if(step===0){body+=device('app',w/2,compact?250:195,'Your text','The visible input','active');return {markup:svg(w,h,body,'Input text before tokenization.'),description:'The model needs a numerical representation of this text.'}}
    const pieces=s.tokens.slice(0,6),cols=compact?3:6,cellW=compact?108:125,gap=compact?18:16;
    const startX=(w-(cols*cellW+(cols-1)*gap))/2;
    pieces.forEach((piece,i)=>{
      const x=startX+(i%cols)*(cellW+gap),y=(compact?155:145)+Math.floor(i/cols)*125;
      body+=surface(x,y,cellW,45,'token-cell',6)+text(x+cellW/2,y+29,piece.text,'svg-mono');
      if(step>=2)body+=text(x+cellW/2,y+70,`ID ${piece.id}`,'svg-small');
      if(step>=3){const values=[.2+(i%3)*.2,.7-(i%2)*.3,.3+(i%2)*.2];values.forEach((v,j)=>body+=surface(x+15+j*27,y+83,18,v*30,j===1?'svg-blue':'svg-accent',2));}
    });
    if(step<2){const arrow=compact?'M200 126V146':'M450 104V135';body+=flow(arrow,true,motion)}
    const bottom=compact?445:295;
    body+=text(w/2,bottom,step>=3?'An embedding is a vector: a list of numbers.':`${s.tokens.length} toy tokens${s.tokens.length>6?' · first 6 shown':''}`,'svg-small');
    if(step===4)body+=text(w/2,bottom+25,'Later layers add information from context.','svg-small');
    return {markup:svg(w,h,body,'Text is split into toy tokens, vocabulary IDs and illustrative vector representations.'),description:'Illustrative tokenizer and vectors. A real model may split the same text differently.'};
  }
  function attention(step,s,compact,motion){
    const words=s.bankContext==='river'?['We','sat','by','the','river','bank']:['I','deposited','cash','at','the','bank'];
    const w=compact?400:900,h=compact?515:365;
    const positions=compact?[[70,65],[200,65],[330,65],[70,185],[200,185],[330,185]]:words.map((_,i)=>[75+i*150,75]);
    let body='';
    if(step>=2){const targets=s.bankContext==='river'?[1,4]:[1,2];targets.forEach((i,j)=>{const [x,y]=positions[i],[bx,by]=positions[5];const d=compact?`M${bx} ${by+28}Q${w/2} ${270+j*25} ${x} ${y+28}`:`M${bx} ${by+28}Q${(bx+x)/2} ${210+j*20} ${x} ${y+28}`;body+=flow(d,true,motion)})}
    words.forEach((word,i)=>{const [x,y]=positions[i];body+=surface(x-(compact?54:64),y-23,compact?108:128,48,i===5?'svg-selected':'token-cell',6)+text(x,y+7,word,'svg-mono');if(step>=1)body+=text(x,y+49,`position ${i}`,'svg-small')});
    if(step<=1)body+=text(w/2,compact?320:225,step===0?'Each piece starts as a vector.':'Order changes what the sequence means.','svg-label');
    if(step===2){body+=text(w/2,compact?380:290,'Earlier context helps describe “bank”.','svg-label');}
    if(step===3){const x=w/2,y=compact?350:235;[2,1,0].forEach(i=>{body+=surface(x-110+i*12,y-i*23,220,48,i===0?'svg-selected':'svg-surface',7)});body+=text(x,y+29,'Attention + feed-forward','svg-small')+text(x,y+85,'Repeat across model layers','svg-label');}
    if(step===4){const y=compact?340:225;body+=text(w/2,y-18,'Vocabulary scores (logits)','svg-label');[['.',.85],['and',.55],['today',.3]].forEach(([label,value],i)=>{const x=w/2-100+i*100;body+=surface(x-22,y+80-value*75,44,value*75,'svg-accent',3)+text(x,y+106,label,'svg-mono')});}
    return {markup:svg(w,h,body,'Six tokens provide context for the word bank; later stages show model layers and vocabulary scores.'),description:'This causal example links “bank” to earlier positions. The links are a teaching illustration.'};
  }
  function generation(step,s,compact,motion){
    const w=compact?400:900,h=compact?465:385;
    let body=surface(20,22,w-40,compact?90:80)+text(40,49,'Current context','svg-small','start');
    wrap('The sky is'+(s.generated.length?' '+s.generated.filter(t=>t!=='<end>').join(' '):''),compact?28:68).slice(0,2).forEach((line,i)=>body+=text(40,78+i*23,line,'svg-mono','start'));
    const x=compact?145:245,barW=compact?185:480,top=compact?155:145;
    s.distribution.forEach((choice,i)=>{
      const y=top+i*58;
      body+=text(x-15,y+14,choice.token,'svg-mono','end')+surface(x,y,barW,19,'probability-track',3)+surface(x,y,Math.max(1,barW*choice.p),19,'probability-bar',3)+text(x+barW+10,y+14,`${(choice.p*100).toFixed(1)}%`,'svg-small','start');
      if(s.lastSample===choice.token)body+=text(x-102,y+14,'✓','svg-label');
    });
    const y=compact?435:362;
    body+=text(w/2,y,s.ended?'End token reached. Reset to try another run.':`Temperature ${s.temperature.toFixed(1)} · ${s.generated.length} generated tokens`,'svg-small');
    if(step>=3&&!s.ended&&!compact)body+=flow('M800 220C850 220 850 65 805 65',true,motion);
    return {markup:svg(w,h,body,'A toy next-token probability distribution changes with temperature. Sampling appends a choice to the context.'),description:'Hand-chosen scores and a four-choice vocabulary. The bars add up to 100%.'};
  }
  const renderers={system,history,training,tokens,attention,generation};
  return {render(kind,step,state,compact,motion){return renderers[kind](step,state,compact,motion)},register(additions){Object.assign(renderers,additions)},escape,helpers:{text,surface,path,wrap,svg,flow,device}};
})();
