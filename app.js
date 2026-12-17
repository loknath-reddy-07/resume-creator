'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const clean=s=>String(s??'').trim();
const sections=[
{name:'Personal',fields:[['name','Full name','e.g. Asha Patel'],['role','Target job title','Enter any role'],['email','Email','name@example.com'],['phone','Phone','Include country code'],['location','Location','City, country'],['linkedin','LinkedIn','Profile URL'],['portfolio','Portfolio / GitHub / website','Relevant links',true],['summary','Professional summary / career objective','2–4 lines about your real strengths and goals',true,5]]},
{name:'Skills',fields:[['skills','Skills','List relevant skills, tools and technologies, separated by commas',true,5],['languages','Languages','Language and proficiency',true,3]]},
{name:'Experience',fields:[['experience','Professional experience','Role | Employer | Dates\n- Describe what you did\n- Add measurable results only if accurate',true,10],['internships','Internships / training','Role | Organization | Dates\n- What you learned or delivered',true,6]]},
{name:'Education',fields:[['education','Education','Degree | Institution | Dates\nRelevant subjects, grade (optional)',true,8],['certifications','Certifications / courses','Certification | Issuer | Year',true,5]]},
{name:'Projects',fields:[['projects','Projects','Project title | Technology / tools\n- Your contribution\n- Link (optional)',true,9]]},
{name:'Achievements',fields:[['awards','Awards and achievements','Award | Organization | Year',true,5],['volunteer','Volunteer / leadership experience','Role | Organization | Dates',true,5],['additional','Additional relevant information','Publications, professional memberships or unclassified imported text',true,6]]}
];
const keys=sections.flatMap(s=>s.fields.map(f=>f[0]));
const blank=()=>Object.fromEntries(keys.map(x=>[x,'']));
const templates=[
{id:'graduate',name:'Graduate',group:'fresher',accent:'#254b69',desc:'Education first'},
{id:'academic',name:'Academic',group:'fresher',accent:'#303436',desc:'Classic serif'},
{id:'starter',name:'Essential',group:'fresher',accent:'#28634e',desc:'Skills first'},
{id:'classic',name:'Classic',group:'experienced',accent:'#273744',desc:'Traditional'},
{id:'compact',name:'Compact',group:'experienced',accent:'#285e61',desc:'Space efficient'},
{id:'executive',name:'Executive',group:'experienced',accent:'#3f4861',desc:'Bold headings'}
];
const titles={summary:'Professional Summary',skills:'Skills',experience:'Professional Experience',internships:'Internships / Training',education:'Education',certifications:'Certifications',projects:'Projects',awards:'Awards & Achievements',volunteer:'Volunteer / Leadership',languages:'Languages',additional:'Additional Information'};
let model=blank(), level='fresher', template='graduate', section=0, mode='update', sourceText='';
const current=()=>templates.find(t=>t.id===template)||templates[0];
function order(t=current()){let common=['summary'];let list=t.id==='starter'?['skills','education','projects','internships','experience']:t.group==='fresher'?['education','skills','projects','internships','experience']:['skills','experience','projects','education','internships'];return [...common,...list,'certifications','awards','volunteer','languages','additional'];}
const fieldRules={
 name:{required:true,min:2,max:80},role:{required:true,min:2,max:100},
 email:{required:true,min:5,max:254,format:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),message:'Enter a valid email address.'},
 phone:{required:true,min:7,max:30,format:v=>/^\+?[0-9 ().-]+$/.test(v)&&v.replace(/\D/g,'').length>=7&&v.replace(/\D/g,'').length<=15,message:'Enter a phone number with 7–15 digits (country code allowed).'},
 location:{required:true,min:2,max:120},linkedin:{min:5,max:250},portfolio:{min:5,max:500},
 summary:{required:true,min:60,max:700},skills:{required:true,min:10,max:1200},languages:{min:2,max:500},
 experience:{required:lv=>lv==='experienced',min:40,max:8000},internships:{min:10,max:4000},
 education:{required:true,min:10,max:3000},certifications:{min:3,max:2500},projects:{min:10,max:5000},
 awards:{min:3,max:2500},volunteer:{min:10,max:3000},additional:{min:3,max:5000}
};
const fieldLabels=Object.fromEntries(sections.flatMap(s=>s.fields.map(f=>[f[0],f[1]])));
const requiredField=(k,lv=level)=>typeof fieldRules[k].required==='function'?fieldRules[k].required(lv):!!fieldRules[k].required;
const lengthOf=v=>Array.from(clean(v)).length;
function validateField(k,values=model,lv=level){
 const r=fieldRules[k],v=clean(values[k]),n=lengthOf(v);
 if(!v)return requiredField(k,lv)?'Required — enter '+fieldLabels[k].toLowerCase()+'.':'';
 if(n<r.min)return 'Enter at least '+r.min+' characters ('+(r.min-n)+' more).';
 if(n>r.max)return 'Remove '+(n-r.max)+' characters (maximum '+r.max+').';
 if(r.format&&!r.format(v))return r.message;
 return '';
}
function validationErrors(values=model,lv=level){return keys.map(k=>({key:k,error:validateField(k,values,lv)})).filter(x=>x.error);}
function renderSectionNav(){
 $('sectionNav').innerHTML=sections.map((s,i)=>{
  let remaining=s.fields.filter(([k])=>validateField(k)).length;
  let hasRequired=s.fields.some(([k])=>requiredField(k));
  return '<button type="button" class="'+(i===section?'active':'')+'" data-section="'+i+'">'+esc(s.name)+(remaining?' <span class="tab-count" aria-label="'+remaining+' fields to review">'+remaining+'</span>':hasRequired?' <span class="tab-done" aria-label="Complete">✓</span>':'')+'</button>';
 }).join('');
}
function renderSection(){
 renderSectionNav();
 $('fields').innerHTML='<div class="fieldgrid">'+sections[section].fields.map(([k,l,p,wide,rows])=>{
  let r=fieldRules[k],req=requiredField(k);
  let attrs=' id="field-'+k+'" data-key="'+k+'" aria-describedby="hint-'+k+' error-'+k+'" '+(req?'required aria-required="true" ':'');
  return '<div class="field-wrap '+(wide?'wide':'')+'"><label for="field-'+k+'">'+esc(l)+(req?' <span class="required-mark" aria-label="required">*</span>':' <span class="optional">optional</span>')+'</label>'+
  (rows?'<textarea'+attrs+' rows="'+rows+'" placeholder="'+esc(p)+'">'+esc(model[k])+'</textarea>':'<input'+attrs+' value="'+esc(model[k])+'" placeholder="'+esc(p)+'" type="'+(k==='email'?'email':k==='phone'?'tel':'text')+'">')+
  '<div class="field-meta" id="hint-'+k+'"><span>'+r.min+'–'+r.max+' characters'+(k==='phone'?' · 7–15 digits':'')+'</span><span id="count-'+k+'" class="char-count"></span></div><div id="error-'+k+'" class="field-error" aria-live="polite"></div></div>';
 }).join('')+'</div>';
 $('step').textContent=(section+1)+' of '+sections.length;
 $('prev').disabled=section===0; $('next').textContent=section===sections.length-1?'Review resume ↓':'Next section →';
 updateFieldUI();
}
function updateFieldUI(){
 sections[section].fields.forEach(([k])=>{
  let input=$('field-'+k),count=$('count-'+k),error=$('error-'+k);
  if(!input||!count||!error)return;
  let e=validateField(k),n=lengthOf(model[k]),r=fieldRules[k];
  count.textContent=n+' / '+r.max;
  count.classList.toggle('over',n>r.max);
  input.setAttribute('aria-invalid',String(!!e));
  error.textContent=e||'';
  error.hidden=!e;
 });
 // Update tab badges in place, so editing never moves the caret.
 document.querySelectorAll('#sectionNav [data-section]').forEach(b=>{
  let i=Number(b.dataset.section),s=sections[i],remaining=s.fields.filter(([k])=>validateField(k)).length;
  let badge=b.querySelector('.tab-count,.tab-done'); if(badge)badge.remove(); b.textContent=s.name;
  if(remaining||s.fields.some(([k])=>requiredField(k))){
   let span=document.createElement('span');span.className=remaining?'tab-count':'tab-done';
   span.textContent=remaining?remaining:'✓';span.setAttribute('aria-label',remaining?remaining+' fields to review':'Complete');b.append(' ',span);
  }
 });
}
function updateDownloadState(){
 let errors=validationErrors(),ready=errors.length===0;
 ['pdf','docx','json','blank'].forEach(id=>{$(id).disabled=!ready;$(id).title=ready?'':'Complete the required fields and correct length or format errors to unlock downloads.';});
 document.body.classList.toggle('resume-ready',ready);
 $('downloadStatus').classList.toggle('ready',ready);
 $('downloadStatus').textContent=ready?'✓ Resume complete. All downloads unlocked.':'Downloads locked · '+errors.length+' field'+(errors.length===1?'':'s')+' to review.';
 $('fixFirst').hidden=ready;
 return ready;
}
function focusField(k){section=sections.findIndex(s=>s.fields.some(f=>f[0]===k));renderSection();let input=$('field-'+k);if(input){input.focus();input.scrollIntoView({block:'center',behavior:'smooth'});}}
function guardDownload(){if(updateDownloadState())return true;let errors=validationErrors();if(errors.length)focusField(errors[0].key);return false;}
function renderTemplates(){const selected=templates.filter(t=>t.group===level);$('templates').innerHTML=selected.map(t=>'<button class="template '+(t.id===template?'active':'')+'" data-template="'+t.id+'" aria-pressed="'+(t.id===template)+'" style="--accent:'+t.accent+'"><div class="mini"><b></b><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><strong>'+t.name+'</strong><small>'+t.desc+'</small></button>').join('');}
function block(s){return clean(s).split(/\n/).filter(x=>x.trim()).map(x=>/^\s*[-•*]\s+/.test(x)?'<p>• '+esc(x.replace(/^\s*[-•*]\s+/,''))+'</p>':'<p>'+esc(x)+'</p>').join('');}
function renderPreview(){let t=current(),contact=['email','phone','location','linkedin','portfolio'].map(k=>clean(model[k])).filter(Boolean).join(' · ');$('templateName').textContent=t.name+' · '+(level==='fresher'?'Fresher / student':'Experienced');let p=$('resume');p.dataset.template=t.id;p.style.setProperty('--accent',t.accent);p.innerHTML='<h1 class="'+(model.name?'':'placeholder')+'">'+esc(model.name||'Your name')+'</h1>'+(model.role?'<div class="role">'+esc(model.role)+'</div>':'')+(contact?'<div class="contact">'+esc(contact)+'</div>':'')+order().filter(k=>clean(model[k])).map(k=>'<section><h3>'+esc(k==='summary'&&level==='fresher'?'Career Objective / Summary':titles[k])+'</h3>'+block(model[k])+'</section>').join('');if(!Object.values(model).some(clean))p.innerHTML+='<p class="placeholder" style="margin-top:28px">Add your details to preview the resume.</p>';}
const stop=new Set('the and for with are from you your our have will this that job role work years experience skills ability good strong required preferred qualifications responsibilities including looking team must has can not all at of in to on as is be or a an by it we using use'.split(' '));
function tokens(s){return [...new Set(String(s).toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g)?.map(w=>w.replace(/[.-]+$/,''))||[])].filter(w=>!stop.has(w)&&w.length>1);}
function review(){
 let active=keys.filter(k=>requiredField(k)||clean(model[k]));
 let errors=validationErrors(), valid=active.length-errors.length;
 let pct=Math.round(100*valid/Math.max(1,active.length));
 $('score').textContent=pct+'%';$('meter').style.width=pct+'%';
 $('checks').innerHTML=active.map(k=>{let e=validateField(k);return '<li><button type="button" class="check-item" data-review-key="'+k+'"><span class="'+(e?'todo':'check')+'">'+(e?'○':'✓')+'</span><span>'+esc(fieldLabels[k])+(e?' — '+esc(e):'')+'</span></button></li>';}).join('');
 updateFieldUI();updateDownloadState();
 let job=clean($('job').value);if(!job){$('keywordResult').textContent='Paste a job description to see matched and missing keywords.';return;}let jt=tokens(job), rt=new Set(tokens(Object.values(model).join(' '))), matches=jt.filter(x=>rt.has(x)),missing=jt.filter(x=>!rt.has(x));$('keywordResult').innerHTML='<b>'+matches.length+' of '+jt.length+' unique job terms found</b><p>Matched: '+esc(matches.slice(0,30).join(', ')||'None')+'</p><p>Review missing terms (only add if truthful): '+esc(missing.slice(0,30).join(', ')||'None')+'</p><small>Simple word overlap, not an AI screening score.</small>';}
function refresh(){renderTemplates();renderPreview();review();}
function setLevel(v){level=v==='experienced'?'experienced':'fresher';$('level').value=level;if(current().group!==level)template=templates.find(t=>t.group===level).id;renderSection();refresh();}
function setMode(v){mode=v;$('updateTab').setAttribute('aria-selected',v==='update');$('manualTab').setAttribute('aria-selected',v==='manual');$('importPanel').hidden=v!=='update';}
function status(msg,error=false){$('importStatus').hidden=false;$('importStatus').textContent=msg;$('importStatus').classList.toggle('error',error);}
const headingMap={summary:/^(professional summary|profile|career objective|objective|summary|about me|professional profile)[:\s]*$/i,skills:/^(technical skills|skills summary|core skills|core competencies|skills|key skills|technologies|technical expertise)[:\s]*$/i,experience:/^(professional experience|work experience|employment history|work history|experience|career history)[:\s]*$/i,internships:/^(internship[s]?|training|internships and training)[:\s]*$/i,education:/^(education|academic background|academic qualifications|qualifications)[:\s]*$/i,certifications:/^(certifications?|courses|licenses and certifications)[:\s]*$/i,projects:/^(projects?|project experience|personal projects|academic projects|key projects)[:\s]*$/i,awards:/^(awards|achievements|awards & achievements|awards and achievements|achievements & awards|achievements and awards|honors|recognition)[:\s]*$/i,languages:/^(languages|language proficiency)[:\s]*$/i,volunteer:/^(volunteer|volunteering|leadership|volunteer experience)[:\s]*$/i,additional:/^(additional information|interests|activities|publications|references)[:\s]*$/i};
function parseResume(text){let out=blank(), lines=text.replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean), key='';let unused=[];for(const line of lines){let found=Object.keys(headingMap).find(k=>headingMap[k].test(line));if(found){key=found;continue;}if(key){out[key]+=(out[key]?'\n':'')+line;continue;}let email=line.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);let phone=line.match(/(?:\+\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,6}/);let linkedin=line.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s|,]+/i);let url=line.match(/https?:\/\/[^\s|,]+/i);if(email&&!out.email)out.email=email[0];if(phone&&!out.phone&&phone[0].replace(/\D/g,'').length>=10)out.phone=phone[0];if(linkedin&&!out.linkedin)out.linkedin=linkedin[0];if(url&&!linkedin&&!out.portfolio)out.portfolio=url[0];if(email||phone||linkedin||url){let rest=line;[email,phone,linkedin,url].filter(Boolean).forEach(m=>rest=rest.replace(m[0],''));rest=rest.replace(/\b(?:email|e-mail|mobile|phone|linkedin|tel)\s*:/gi,'').replace(/[|·,;]+/g,' ').trim();let parts=rest.split(/\s+[—–-]\s+/);if(!out.name&&parts.length===2&&/^[\p{L} .'-]+$/u.test(parts[0])&&parts[1].trim()){out.name=parts[0].trim();out.role=parts[1].trim();}else if(!out.name&&/^[\p{L} .'-]{2,80}$/u.test(rest)){out.name=rest;}else if(rest)unused.push(rest);continue;}if(!out.name&&/^[\p{L} .'-]{2,80}$/u.test(line)){out.name=line;continue;}if(!out.role&&line.length<85&&/developer|engineer|designer|analyst|manager|student|consultant|specialist|associate|teacher|accountant|executive|officer|nurse|technician|architect|assistant|writer|graduate/i.test(line)){out.role=line;continue;}unused.push(line);}
if(unused.length)out.additional=[out.additional,unused.join('\n')].filter(Boolean).join('\n');return out;}
function importResume(text){if(!clean(text))throw Error('No readable text found. For scanned PDFs, paste the text manually.');if(Object.values(model).some(clean)&&!confirm('Replace the currently edited resume with this import?'))return;sourceText=text;$('source').value=text;$('sourceWrap').hidden=false;model=parseResume(text);setLevel(clean(model.experience)?'experienced':'fresher');section=0;renderSection();refresh();status('Imported. Review every field, including Additional Information; section recognition is best-effort. Original extracted text is available below.');}
async function readFile(f){if(!f)return;if(f.size>10*1024*1024)throw Error('Use a file under 10 MB.');let ext=f.name.split('.').pop().toLowerCase();if(ext==='json'){let d=JSON.parse(await f.text());if(!d.model||typeof d.model!=='object')throw Error('This is not a Resume Creator draft.');if(Object.values(model).some(clean)&&!confirm('Replace your current draft?'))return;loadDraft(d);status('Editable draft restored.');return;}let text;if(ext==='txt')text=await f.text();else if(ext==='pdf'){let pdfjs=await import('./pdf.mjs');pdfjs.GlobalWorkerOptions.workerSrc='./pdf.worker.mjs';let doc=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise;let pages=[];for(let i=1;i<=doc.numPages;i++){let p=await doc.getPage(i),c=await p.getTextContent();let result='', lastY=null;for(let it of c.items){if(!('str'in it))continue;let y=it.transform[5];if(lastY!==null&&Math.abs(y-lastY)>2)result+='\n';result+=it.str+(it.hasEOL?'\n':' ');lastY=y;}pages.push(result);}text=pages.join('\n');await doc.destroy();}else if(ext==='docx'){let z=fflate.unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:f=>f.name==='word/document.xml'&&f.originalSize<25*1024*1024});if(!z['word/document.xml'])throw Error('Could not locate document text.');let xml=new DOMParser().parseFromString(fflate.strFromU8(z['word/document.xml']),'application/xml');let ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';text=[...xml.getElementsByTagNameNS(ns,'p')].map(p=>[...p.getElementsByTagNameNS(ns,'t')].map(t=>t.textContent).join('')).join('\n');}else throw Error('Supported files: PDF, DOCX, TXT and JSON.');importResume(text);}
async function handleFile(f){try{status('Reading locally…');await readFile(f);}catch(e){status(e.message,true);}}
function data(){return {version:1,model:{...model},level,template};}function loadDraft(d){model=Object.fromEntries(keys.map(k=>[k,typeof d.model[k]==='string'?d.model[k]:'']));template=templates.some(t=>t.id===d.template)?d.template:'graduate';section=0;setLevel(d.level);renderSection();refresh();}
function download(bytes,type,name){let u=URL.createObjectURL(new Blob([bytes],{type}));let a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
const filename=()=>clean(model.name).replace(/[^\p{L}\p{N}_-]+/gu,'_')||'Resume';
function docxBytes(values,t){let x=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');let para=(s,opt={})=>'<w:p><w:pPr><w:spacing w:after="'+(opt.heading?90:45)+'" w:before="'+(opt.heading?180:0)+'"/>'+(opt.heading?'<w:keepNext/>':'')+'</w:pPr><w:r><w:rPr><w:rFonts w:ascii="'+(['classic','academic'].includes(t.id)?'Georgia':'Arial')+'" w:hAnsi="'+(['classic','academic'].includes(t.id)?'Georgia':'Arial')+'"/>'+(opt.bold?'<w:b/>':'')+'<w:color w:val="'+(opt.bold?t.accent.slice(1):'222222')+'"/><w:sz w:val="'+(opt.size||20)+'"/></w:rPr><w:t xml:space="preserve">'+x(s)+'</w:t></w:r></w:p>';let content=para(values.name||'Your Name',{bold:true,size:44})+(values.role?para(values.role,{bold:true,size:25}):'');let c=['email','phone','location','linkedin','portfolio'].map(k=>clean(values[k])).filter(Boolean).join(' | ');if(c)content+=para(c,{size:19});for(let k of order(t)){if(!clean(values[k]))continue;content+=para((k==='summary'&&t.group==='fresher'?'Career Objective / Summary':titles[k]).toUpperCase(),{heading:true,bold:true,size:22});content+=clean(values[k]).split('\n').filter(Boolean).map(l=>para(l)).join('');}let doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+content+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>';let typ='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';let rel='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';return fflate.zipSync({'[Content_Types].xml':fflate.strToU8(typ),'_rels/.rels':fflate.strToU8(rel),'word/document.xml':fflate.strToU8(doc)});}
const wordType='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
$('updateTab').onclick=()=>setMode('update');$('manualTab').onclick=()=>setMode('manual');$('level').onchange=e=>setLevel(e.target.value);
$('sectionNav').onclick=e=>{let b=e.target.closest('[data-section]');if(b){section=Number(b.dataset.section);renderSection();}};
$('fields').oninput=e=>{let k=e.target.dataset.key;if(keys.includes(k)){model[k]=e.target.value;renderPreview();review();}};
$('templates').onclick=e=>{let b=e.target.closest('[data-template]');if(b&&templates.some(t=>t.id===b.dataset.template&&t.group===level)){template=b.dataset.template;refresh();}};
$('prev').onclick=()=>{if(section){section--;renderSection();}};$('next').onclick=()=>{if(section<sections.length-1){section++;renderSection();}else document.querySelector('.review').scrollIntoView({behavior:'smooth'});};
$('file').onchange=e=>{handleFile(e.target.files[0]);e.target.value='';};$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over');};$('drop').ondragleave=()=>$('drop').classList.remove('over');$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');handleFile(e.dataTransfer.files[0]);};
$('importText').onclick=()=>{try{importResume($('paste').value);}catch(e){status(e.message,true);}};
$('checks').onclick=e=>{let b=e.target.closest('[data-review-key]');if(b&&keys.includes(b.dataset.reviewKey))focusField(b.dataset.reviewKey);};$('fixFirst').onclick=()=>{let e=validationErrors()[0];if(e)focusField(e.key);};$('job').oninput=review;$('reviewRequest').onclick=()=>{let q=clean($('request').value).toLowerCase();let tips=[];if(!q){tips.push('Describe what you want to change, or use the checklist above.');}else{if(/summary|objective|short|concise/.test(q))tips.push('Review the Personal tab: keep your summary to 2–4 lines and mention actual relevant strengths.');if(/bullet|experience|achieve|result|impact/.test(q))tips.push('In Experience or Projects, begin bullets with action verbs, specify what you did, and add verified results only.');if(/skill|keyword|role|emphas|match/.test(q))tips.push('Paste the target job description and review the keyword comparison. Add only skills you possess.');if(/format|template|design|ats|layout/.test(q))tips.push('Select a single-column template, use standard headings and export as text-based PDF or DOCX.');if(!tips.length)tips.push('This request needs human judgment. Edit the appropriate resume section manually; no text will be invented.');tips.push('The offline rules do not rewrite text using generative AI. Review imported information before export.');}$('suggestions').innerHTML='<ul>'+tips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';};
$('pdf').onclick=()=>{if(guardDownload())window.print();};$('docx').onclick=()=>{if(guardDownload())download(docxBytes(model,current()),wordType,filename()+'.docx');};$('json').onclick=()=>{if(guardDownload())download(JSON.stringify(data(),null,2),'application/json',filename()+'.json');};$('blank').onclick=()=>{if(!guardDownload())return;let d=blank();d.name='Your Name';d.role='Target Role';d.email='name@example.com';d.summary='Write a short summary.';d.skills='List relevant skills';d.education='Degree | Institution | Year';d.projects='Project | Your contribution';if(level==='experienced')d.experience='Role | Employer | Dates\n- Describe your achievements';download(docxBytes(d,current()),wordType,current().id+'-template.docx');};
$('saveDraft').onclick=()=>{try{localStorage.setItem('resume-creator-draft',JSON.stringify(data()));$('saveDraft').textContent='Saved on this device';}catch(e){alert('Local storage is unavailable. Keep this tab open or complete validation to download an editable draft.');}};$('reset').onclick=()=>{if(confirm('Clear this resume and any saved local draft?')){try{localStorage.removeItem('resume-creator-draft');}catch{}model=blank();section=0;sourceText='';$('source').value='';$('sourceWrap').hidden=true;$('paste').value='';$('job').value='';$('request').value='';$('suggestions').innerHTML='';$('importStatus').hidden=true;$('saveDraft').textContent='Save draft locally';template='graduate';setLevel('fresher');renderSection();refresh();}};
try{let d=JSON.parse(localStorage.getItem('resume-creator-draft')||'null');if(d?.model)loadDraft(d);}catch{}renderSection();refresh();
