/* National Exchange CRM — offline, dependency-free DEMO ONLY.
   Each page owns its HTML content. This file supplies shared shell and interactions.
   No server API calls, real authentication, phone control, email or SMS sending. */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const page=document.body.dataset.page||'screen-map';
const PREFIX='necrm-demo-v1:';
const safe={get(key,fallback=null){try{return JSON.parse(localStorage.getItem(PREFIX+key))??fallback}catch{return fallback}},set(key,v){try{localStorage.setItem(PREFIX+key,JSON.stringify(v));return true}catch{return false}}};
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastTimer;
function toast(message){const el=$('#toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4200)}
function badge(text){let tone=/overdue|escalated|failed|breach/i.test(text)?'red':/high|waiting|pending|due|left/i.test(text)?'amber':/active|completed|delivered|resolved|closed|published|approved|met/i.test(text)?'green':'blue';return `<span class="badge ${tone}">${escapeHTML(text)}</span>`}
function openModal(title,body){$('#modal-content').innerHTML=`<div class="modal-head"><h2>${escapeHTML(title)}</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Close dialog">×</button></div>${body}`;$('#modal').showModal()}
function modalField(label,value='',type='text',options=null){const name=label.toLowerCase().replace(/ /g,'-');return `<label class="field"><span>${escapeHTML(label)}</span>${options?`<select name="${name}">${options.map(o=>`<option${o===value?' selected':''}>${escapeHTML(o)}</option>`).join('')}</select>`:`<${type==='textarea'?'textarea':'input'} name="${name}" ${type==='textarea'?'rows="3"':`type="${type}" value="${escapeHTML(value)}"`} required>${type==='textarea'?escapeHTML(value)+'</textarea>':''}`}</label>`}
function buttons(label='Save demo record'){return `<div class="actions"><button class="btn" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">${label}</button></div>`}
function selectedRecord(){const r=$('tr.selected[data-record]');try{return JSON.parse(r?.dataset.record||'{}')}catch{return {}}}
function setStatus(status){const r=$('tr.selected[data-record]');if(r){let rec=JSON.parse(r.dataset.record);rec.status=status;r.dataset.record=JSON.stringify(rec);r.lastElementChild.innerHTML=badge(status);persistRows(r.closest('table'))}const d=$('[data-detail-status]');if(d)d.innerHTML=badge(status);toast(status+' — saved in demo')}
function pageValues(){const out={};$$('main input[name], main select[name], main textarea[name]').forEach((el,i)=>{if(el.type==='password')return;out[el.name+'::'+i]=el.type==='checkbox'?el.checked:el.value});return out}
function savePage(){const v=pageValues();const ok=safe.set('form:'+page,v);toast(ok?'Changes saved in this browser.':'Browser storage unavailable; changes apply to this visit.');applyPreferences()}
function loadPage(){const v=safe.get('form:'+page,{});$$('main input[name], main select[name], main textarea[name]').forEach((el,i)=>{const val=v[el.name+'::'+i];if(val!==undefined){if(el.type==='checkbox')el.checked=val;else el.value=val}})}
function applyPreferences(){const preferences=safe.get('form:my-profile',{});const theme=Object.entries(preferences).find(([k])=>k.startsWith('theme::'))?.[1];document.body.classList.toggle('dark-mode',theme==='Dark'||(theme==='System'&&matchMedia('(prefers-color-scheme: dark)').matches));const compact=Object.entries(preferences).find(([k])=>k.startsWith('Compact table view::'))?.[1];document.body.classList.toggle('compact',!!compact)}
function persistRows(table){if(!table?.dataset.kind)return;const records=$$('tbody tr[data-record]',table).map(tr=>({html:tr.innerHTML,record:tr.dataset.record}));safe.set('rows:'+table.dataset.kind,records)}
function restoreRows(){ $$('table[data-kind]').forEach(t=>{const saved=safe.get('rows:'+t.dataset.kind);if(saved){$('tbody',t).innerHTML=saved.map((r,i)=>`<tr tabindex="0" class="${i===0?'selected':''}" data-record="${escapeHTML(r.record)}">${r.html}</tr>`).join('')}})}
function updateRowCount(table){const wrapper=table.closest('.card');const el=$('.row-count',wrapper);if(el)el.textContent=$$('tbody tr[data-record]',table).filter(r=>!r.hidden).length+' records shown'}
function initialiseFilters(){ $$('.toolbar').forEach(bar=>{const table=$('table',bar.closest('.card'));if(!table)return;const headers=$$('th',table).map(e=>e.textContent.trim().toLowerCase());$$('.table-filter',bar).forEach(filter=>{const label=filter.getAttribute('aria-label').toLowerCase();let col=headers.findIndex(h=>h===label||h.includes(label));if(col<0)col=headers.length-1;filter.dataset.column=col;filter.innerHTML='<option value="">'+escapeHTML(filter.getAttribute('aria-label'))+': All</option>';[...new Set($$('tbody tr[data-record]',table).map(tr=>tr.cells[col]?.textContent.trim()).filter(Boolean))].sort().forEach(v=>{const o=new Option(v,v);filter.add(o)})})})}
function filterTable(card){const t=$('table',card);if(!t)return;const q=($('.table-search',card)?.value||'').toLowerCase();const tab=$('.tab.active',card)?.dataset.tab||'All';$$('tbody tr[data-record]',t).forEach(r=>{const tabAll=/^(all|my tasks|team tasks|my tickets|all open)/i.test(tab);let show=r.textContent.toLowerCase().includes(q)&&(tabAll||r.textContent.toLowerCase().includes(tab.toLowerCase()));$$('.table-filter',card).forEach(f=>{if(f.value&&r.cells[+f.dataset.column]?.textContent.trim()!==f.value)show=false});r.hidden=!show});updateRowCount(t);let empty=$('.empty',card);if(!empty){empty=document.createElement('p');empty.className='empty';t.parentElement.after(empty)}empty.textContent='No matching records. Try clearing the filters.';empty.hidden=$$('tbody tr[data-record]',t).some(r=>!r.hidden)}
function selectRow(row){const table=row.closest('table');$$('tr.selected',table).forEach(r=>r.classList.remove('selected'));row.classList.add('selected');const rec=JSON.parse(row.dataset.record);const panel=$('.detail-panel');if(!panel){toast('Selected: '+rec.reference);return}const ref=$('[data-detail-ref]',panel),title=$('[data-detail-subject]',panel),name=$('[data-customer-name]',panel),status=$('[data-detail-status]',panel);if(ref)ref.textContent=rec.reference;if(title)title.textContent=rec.subject||'Record details';if(name)name.textContent=rec.name;if(status)status.innerHTML=badge(rec.status);let linked=$('.dynamic-source',panel);if(!linked){linked=document.createElement('p');linked.className='notice dynamic-source';panel.prepend(linked)}linked.hidden=!rec.sourceReference;linked.textContent=rec.sourceReference?'Linked source: '+rec.sourceReference:'';const avatar=$('.identity .avatar',panel);if(avatar)avatar.textContent=rec.name.split(' ').slice(0,2).map(x=>x[0]).join('');const fieldsets=$$('form.editable input,form.editable select',panel);const values=Array.from(row.cells).flatMap(c=>[c.textContent.trim(),...$$('strong,small',c).map(x=>x.textContent.trim())]);fieldsets.forEach((el,i)=>{if(el.tagName==='SELECT'){const match=Array.from(el.options).find(o=>values.includes(o.value));if(match)el.value=match.value}else if(i===0&&/name|title/i.test(el.name))el.value=rec.name===rec.reference?rec.reference:rec.subject});const n=$('.notes-log',panel);if(n)n.innerHTML='';renderNotes();}
function renderNotes(){const el=$('.notes-log');if(!el)return;const id=selectedRecord().reference||page;el.innerHTML=(safe.get('notes:'+id,[])).map(n=>`<p><b>${escapeHTML(n.time)} · Sara Ahmed</b><br>${escapeHTML(n.text)}</p>`).join('')}
function addNote(){const f=$('[name="progress-note"]');if(!f?.value.trim())return toast('Enter a progress note first.');const id=selectedRecord().reference||page;const notes=safe.get('notes:'+id,[]);notes.push({time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),text:f.value.trim()});safe.set('notes:'+id,notes);f.value='';renderNotes();toast('Internal progress note added.')}
const createDefinitions={
 ticket:{title:'Create support ticket',page:'tickets',kind:'tickets',prefix:'TKT',fields:['Customer','Subject','Priority'],options:{Priority:['Normal','Medium','High','Critical']}},
 acl:{title:'Log interaction',page:'activity-log',kind:'activity',prefix:'ACL',fields:['Customer','Subject','Channel'],options:{Channel:['Call','Email','Mobile app','SMS','Manual']}},
 callback:{title:'Schedule callback',page:'callbacks',kind:'callbacks',prefix:'CB',fields:['Customer','Reason','Scheduled','Owner'],options:{Owner:['Sara Ahmed','Omar K.','Lina R.']}},
 task:{title:'Create follow-up task',page:'tasks',kind:'tasks',prefix:'TSK',fields:['Customer','Subject','Linked record','Due']},
 referral:{title:'Create department referral',page:'referrals',kind:'referrals',prefix:'REF',fields:['Customer','Department','Response due'],options:{Department:['Remittance Operations','Digital Support','Branch Operations','Finance']}},
 customer:{title:'Add prospect',page:'customers',kind:'customers',prefix:'PR',fields:['Name','Contact','Branch'],options:{Branch:['Doha Main','Al Sadd','Al Wakrah']}},
 campaign:{title:'Create campaign',page:'campaigns',kind:'campaigns',prefix:'CMP',fields:['Campaign name','Channels','Period','Budget']},
 enquiry:{title:'Add campaign enquiry',page:'campaign-enquiries',kind:'enquiries',prefix:'ENQ',fields:['Customer','Campaign','Interest']},
 outcome:{title:'Record campaign outcome',page:'campaign-outcomes',kind:'outcomes',prefix:'OUT',fields:['Customer','Campaign','Result']},
 review:{title:'New quality evaluation',page:'quality-reviews',kind:'quality',prefix:'QA',fields:['Agent','Interaction']},
 article:{title:'New knowledge article',page:'knowledge-base',kind:'knowledge',prefix:'KB',fields:['Title','Category']}
};
function openCreate(type){const d=createDefinitions[type];const rec=selectedRecord();let body=d.fields.map(f=>modalField(f,f==='Customer'?(rec.name||'Mohammed Ali'):f==='Owner'?'Sara Ahmed':f==='Scheduled'?'Tomorrow 09:00':f==='Due'?'Today 16:00':f==='Linked record'?(rec.reference||''):f==='Response due'?'Today 16:00':'', 'text',d.options?.[f])).join('');body+=modalField('Notes','','textarea');openModal(d.title,`<form class="modal-form" data-create="${type}">${body}${buttons()}</form>`)}
function appendStoredRecord(d,values,rec){let current=$(`table[data-kind="${d.kind}"]`);let records=current?$$('tbody tr[data-record]',current).map(tr=>({html:tr.innerHTML,record:tr.dataset.record})):safe.get('rows:'+d.kind,null);if(records===null){const base=window.CRM_SEEDS?.[d.kind]||[];records=base.map(x=>({html:x.html,record:JSON.stringify(x.record)}))}const cells=values.map((v,i)=>i===values.length-1?`<td>${badge(v)}</td>`:`<td>${i===0?`<strong>${escapeHTML(v.split('|')[0])}</strong><small>${escapeHTML(v.split('|')[1]||'')}</small>`:escapeHTML(v)}</td>`).join('');records.unshift({html:cells,record:JSON.stringify(rec)});safe.set('rows:'+d.kind,records);if(current){$('tbody',current).innerHTML=records.map((r,i)=>`<tr tabindex="0" class="${i===0?'selected':''}" data-record="${escapeHTML(r.record)}">${r.html}</tr>`).join('');initialiseFilters();updateRowCount(current);selectRow($('tbody tr',current))}}
function handleCreate(form){const type=form.dataset.create,d=createDefinitions[type];const v=Object.fromEntries(new FormData(form));const ref=d.prefix+'-D'+Date.now().toString().slice(-6);let name=v.customer||v.name||v['campaign-name']||v.agent||v.title;let subject=v.subject||v.reason||v.department||v.interest||v.result||v.interaction||v.category||v.channels||'';let status='Open',values=[];const first=ref+'|'+name;
 switch(type){case'ticket':values=[first,subject,v.priority,'New SLA pending','Open'];break;case'acl':values=[first,subject,v.channel,'Just now','Open'];break;case'callback':status='Scheduled';values=[first,subject,v.scheduled,v.owner,status];break;case'task':status='To do';values=[first,subject,v['linked-record']||'None',v.due,status];break;case'referral':status='Awaiting acceptance';values=[first,v.department,v['response-due'],status];break;case'customer':status='Prospect';values=[first,v.contact,v.branch,'0',status];break;case'campaign':status='Draft';values=[first,v.channels,v.period,v.budget,status];break;case'enquiry':status='New';values=[first,v.campaign,v.interest,status];break;case'outcome':status='Manual';values=[first,v.campaign,v.result,status];break;case'review':status='Pending';values=[first,v.interaction,'—',status];break;case'article':status='Draft';values=[first,v.category,'Today',status];break;}
 const source=selectedRecord().reference||'';appendStoredRecord(d,values,{reference:ref,name,subject,status,sourceReference:source});if(v.notes)safe.set('notes:'+ref,[{text:v.notes,time:'Created'}]);if(type==='ticket'&&['activity-log','workbench'].includes(page))setStatus('Ticket created');if(type==='callback'&&page==='activity-log')setStatus('Callback scheduled');openModal('Demo record saved',`<div class="notice">${escapeHTML(ref)} · ${escapeHTML(name)}<br>No external system was contacted.</div><div class="actions"><button class="btn" data-action="close-modal">Continue here</button><a class="btn primary" href="${d.page}.html">Open ${escapeHTML(d.title.toLowerCase())} page →</a></div>`)}
function requireField(name,message){const f=$(`[name="${name}"]`);if(!f?.value.trim()){toast(message);f?.focus();return false}return true}
function exportCSV(){const table=$('table');if(!table)return toast('No tabular records on this page.');let rows=$$('tr',table).filter(r=>!r.hidden).map(tr=>Array.from(tr.cells).map(c=>'"'+c.textContent.trim().replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"').join(','));const blob=new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='national-exchange-'+page+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Visible records exported as CSV.')}
function openConfig(){const fields=$$('form.editable .field');openModal('Add configuration record',`<form class="modal-form" data-config>${fields.map(f=>{const el=$('input,textarea,select',f);if(el?.type==='password')return '';return modalField($('span',f).textContent,'','text',el?.tagName==='SELECT'?Array.from(el.options).map(o=>o.value):null)}).join('')}${buttons()}</form>`)}
function action(name,button){if(name.startsWith('create-')&&createDefinitions[name.slice(7)])return openCreate(name.slice(7));switch(name){
 case'close-modal':$('#modal').close();break;
 case'toggle-menu':document.body.classList.toggle('menu-open');break;
 case'logout':safe.set('session',null);location.href='login.html';break;
 case'save-page':savePage();break;
 case'export':exportCSV();break;
 case'add-note':addNote();break;
 case'show-password':{const p=$('#password');p.type=p.type==='password'?'text':'password';button.textContent=p.type==='password'?'Show':'Hide';button.setAttribute('aria-label',p.type==='password'?'Show password':'Hide password');break}
 case'reset-demo':openModal('Reset demo data?',`<p>This removes changes saved by this mockup in this browser. Other browser data is unaffected.</p><div class="actions"><button class="btn" data-action="close-modal">Cancel</button><button class="btn primary" data-action="confirm-reset">Reset demo</button></div>`);break;
 case'confirm-reset':Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)).forEach(k=>localStorage.removeItem(k));location.reload();break;
 case'clear-filters':{const card=button.closest('.card');$$('.table-search,.table-filter',card).forEach(f=>f.value='');$$('.tab',card).forEach((t,i)=>t.classList.toggle('active',i===0));filterTable(card);break}
 case'close-enquiry':setStatus('Closed enquiry');break;
 case'complete-task':if($$('.detail-panel .switch-row input').some(x=>!x.checked))return toast('Complete the checklist before completing this task.');setStatus('Completed');break;
 case'complete-callback':if($('[name="outcome"]')?.value==='Select outcome')return toast('Select a call outcome before completing.');setStatus('Completed');break;
 case'resolve':if(!requireField('resolution-summary','Enter a resolution summary first.'))return;savePage();setStatus('Resolved');break;
 case'close-ticket':if(!['Resolved','Closed'].includes(selectedRecord().status))return toast('Resolve the ticket before closing it.');setStatus('Closed');safe.set('notification:'+selectedRecord().reference,{status:'Simulated closure notification',at:new Date().toISOString()});toast('Ticket closed. Closure notification and rating request simulated.');break;
 case'reopen':setStatus('Open');break;
 case'accept-referral':setStatus('Accepted');break;
 case'submit-response':if(!requireField('department-response','Enter your department response.'))return;savePage();setStatus('Responded');toast('Response recorded. Parent ticket remains open.');break;
 case'complete-review':savePage();setStatus('Completed');break;
 case'submit-approval':savePage();setStatus('Pending approval');break;
 case'review-event':setStatus('Reviewed');break;
 case'retry':if(selectedRecord().status!=='Failed')return toast('Select a failed event to retry.');setStatus('Pending');toast('Retry queued in demo only.');break;
 case'reassign':openModal('Reassign record',`<form data-special="reassign">${modalField('Owner','Sara Ahmed','text',['Sara Ahmed','Omar K.','Lina R.','Hassan R.'])}${buttons('Reassign')}</form>`);break;
 case'escalate':openModal('Escalate record',`<form data-special="escalate">${modalField('Escalation level','Level 1','text',['Level 1','Level 2','Level 3'])}${modalField('Reason','','textarea')}${buttons('Escalate')}</form>`);break;
 case'reschedule':openModal('Reschedule callback',`<form data-special="reschedule">${modalField('Date','2026-11-24','date')}${modalField('Time','15:30','time')}${modalField('Reason','','textarea')}${buttons('Confirm reschedule')}</form>`);break;
 case'simulate-call':openModal('3CX call simulation',`<div class="notice">Demo call to ${escapeHTML(selectedRecord().name||'customer')} · no real phone call is made.</div><p id="modal-call-state">Connected · Demo extension 218</p><button class="btn primary" data-action="end-modal-call">End demo call</button>`);break;
 case'end-modal-call':$('#modal-call-state').textContent='Call ended. Record the outcome in the callback form.';button.disabled=true;break;
 case'end-call':$('#call-state').textContent='Ended · Ready for disposition';button.disabled=true;toast('Demo call ended. Record the enquiry outcome or create a ticket.');break;
 case'send-message':{const f=$('[name="message"]');if(!f.value.trim())return toast('Enter a message first.');const n=$('#conversation-name').textContent;const channel=$('.messaging .tab.active')?.dataset.tab||'SMS';const list=safe.get('messages:'+n,[]);const msg={text:f.value.trim(),channel};list.push(msg);safe.set('messages:'+n,list);renderMessages();f.value='';toast('Demo message saved locally. No '+channel+' sent.');break}
 case'new-message':openModal('New service message',`<form data-special="new-message">${modalField('Customer','','text')}${modalField('Channel','SMS','text',['SMS','Email','Mobile app'])}${modalField('Message','','textarea')}${buttons('Save demo message')}</form>`);break;
 case'password':openModal('Change password · demo',`<form data-special="password">${modalField('New password','','password')}${modalField('Confirm new password','','password')}<p class="muted">Demo login credentials remain unchanged.</p>${buttons('Preview change')}</form>`);break;
 case'sessions':openModal('Active demo sessions',`<div class="notice">This browser · Current demo session</div><p>No real device/session tracking is performed.</p><button class="btn" data-action="logout">Sign out of demo</button>`);break;
 case'survey':openModal('Customer service rating',`<form data-special="survey"><p>How would you rate our service?</p>${modalField('Rating','5','text',['1','2','3','4','5'])}${modalField('Comments','','textarea')}${buttons('Submit demo rating')}</form>`);break;
 case'launch-batch':openModal('Launch demo campaign batch?',`<p>This simulates delivery to 1,100 opted-in recipients. No messages will be sent.</p><div class="actions"><button class="btn" data-action="close-modal">Cancel</button><button class="btn primary" data-action="confirm-launch">Simulate launch</button></div>`);break;
 case'confirm-launch':$('#modal').close();setStatus('Completed');toast('Demo batch completed. No campaign messages sent.');break;
 case'preview-audience':openModal('Eligible audience preview','<p>1,100 eligible contacts · 140 excluded</p><div class="notice">Eligibility: marketing consent present, valid contact, not suppressed.</div><p>Mohammed Ali is excluded because marketing messages are not subscribed.</p><button class="btn" data-action="close-modal">Close</button>');break;
 case'test-connection':toast('Simulation complete. No external connection attempted.');break;
 case'preview-template':{const t=$('[name="message-body"]');$('#template-preview').textContent='Preview: '+t.value.replaceAll('{customer_name}','Mohammed Ali').replaceAll('{ticket_no}','TKT-02481');break}
 case'report-filter':{const inputs=$$('main input[type="date"]');if(inputs[0]?.value>inputs[1]?.value)return toast('From date must be earlier than the To date.');const team=$('[name="team"]')?.value||'All teams';const values=team==='All teams'?['Selected period','All service teams']:['Selected period',team];$$('.stat small').forEach((n,i)=>n.textContent=values[i%2]);toast('Demo report period applied. Metrics remain an illustrative snapshot.');break}
 case'reset-form':{const f=$('form.editable');if(f)f.reset();toast('Form restored to its original sample values. Save to retain.');break}
 case'create-config':openConfig();break;
 default:toast('Demo action: '+name);
}}
function renderMessages(){const thread=$('.message-thread');if(!thread)return;$$('.added-message',thread).forEach(e=>e.remove());const name=$('#conversation-name').textContent;safe.get('messages:'+name,[]).forEach(m=>{const b=document.createElement('div');b.className='bubble outgoing added-message';const text=document.createElement('span');text.textContent=m.text;const info=document.createElement('small');info.textContent=m.channel+' · Demo queued locally';b.append(text,info);thread.append(b)});thread.scrollTop=thread.scrollHeight}
function buildShell(){const side=$('#sidebar');if(!side)return;const icons={Workspace:'⌂','Customer care':'◎',Quality:'☆',Marketing:'◈',Insights:'▥',Administration:'⚙',Monitoring:'↻'};const short={'workbench':'Workbench','my-profile':'My Profile','customers':'Customers','activity-log':'Activity Log','tickets':'Support Tickets','callbacks':'Callbacks','tasks':'Tasks','referrals':'Department Referrals','communications':'Communications','feedback':'Feedback','quality-reviews':'Quality Reviews','care-dashboard':'Customer Care Dashboard','agent-performance':'Agent Performance','campaign-execution':'Campaign Execution','campaign-outcomes':'Campaign Outcomes','campaign-enquiries':'Campaign Enquiries','campaign-dashboard':'Campaign Dashboard','organisation':'Organisation & Queues','classification':'Ticket Classification','sla-policies':'SLA Policies & Calendars','routing':'Assignment & Escalation','templates':'Templates & Notifications','feedback-config':'Feedback Configuration','segments':'Segments & Consent','integrations':'Integration Settings','integration-monitor':'Integration Monitor'};let group='';side.innerHTML='<a class="brand" href="workbench.html"><span class="globe">◎</span><span>NATIONAL<br>EXCHANGE<small>CUSTOMER CARE</small></span></a><nav aria-label="Main navigation">'+window.CRM_MENU.filter(x=>x[2]!=='Access').map(([id,title,g])=>{const heading=g!==group?`<div class="nav-group">${g}</div>`:'';group=g;return heading+`<a class="nav-link ${id===page?'active':''}" href="${id}.html" ${id===page?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${icons[g]||'◇'}</span>${escapeHTML(short[id]||title)}</a>`}).join('')+'</nav><div class="nav-bottom">Powered by <b>NEXILO</b> · <a href="screen-map.html">All screens</a></div>';const active=$('.nav-link.active',side);active?.scrollIntoView({block:'nearest'});}
buildShell();restoreRows();loadPage();applyPreferences();initialiseFilters();renderNotes();renderMessages();$$('table').forEach(updateRowCount);
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b){e.preventDefault();action(b.dataset.action,b);return}const row=e.target.closest('tr[data-record]');if(row){selectRow(row);return}const tab=e.target.closest('[data-tab]');if(tab){const group=tab.parentElement;$$('.tab',group).forEach(t=>{t.classList.toggle('active',t===tab);t.setAttribute('aria-selected',t===tab?'true':'false')});const card=tab.closest('.card');if($('table',card))filterTable(card);else if($('.timeline',card))$$('.event',card).forEach(ev=>ev.hidden=tab.dataset.tab!=='All'&&!ev.textContent.toLowerCase().includes(tab.dataset.tab.toLowerCase()));else if(page==='communications'){toast('Reply channel set to '+tab.dataset.tab+' (demo).')}return}const conv=e.target.closest('.conversation');if(conv){$$('.conversation').forEach(x=>x.classList.toggle('active',x===conv));$('#conversation-name').textContent=conv.dataset.name;$$('.message-thread .bubble:not(.added-message)').forEach(x=>x.hidden=conv.dataset.name!=='Mohammed Ali');renderMessages()}});
document.addEventListener('keydown',e=>{if(e.target.matches('tr[data-record]')&&['Enter',' '].includes(e.key)){e.preventDefault();selectRow(e.target)}if(e.key==='Escape')document.body.classList.remove('menu-open')});
document.addEventListener('input',e=>{if(e.target.classList.contains('table-search')){const card=e.target.closest('.card');if($('table',card))filterTable(card);else $$('.conversation',card).forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(e.target.value.toLowerCase()))}});
document.addEventListener('change',e=>{if(e.target.classList.contains('table-filter'))filterTable(e.target.closest('.card'));if(e.target.name==='approved-template'&&e.target.value!=='Select template'){const templates={'Ticket registered':'Dear customer, your support request has been registered. We will update you shortly.','Progress update':'Our team is checking your request and will share an update as soon as available.','Ticket closed & feedback':'Your request has been closed. Please rate our service using your feedback link.'};$('[name="message"]').value=templates[e.target.value]||''}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.id==='login-form'){const v=Object.fromEntries(new FormData(f));if(!['agent','admin'].includes(v.username?.trim().toLowerCase())||v.password!=='Nexilo@123'){$('#login-error').textContent='Use agent or admin with password Nexilo@123.';return}safe.set('session',{username:v.username,demo:true});if(v.remember)safe.set('remembered-user',v.username);else safe.set('remembered-user',null);location.href='workbench.html';return}if(f.id==='recovery-form'){$('#recovery-result').hidden=false;toast('Recovery preview ready. No email sent.');return}if(f.id==='reset-password-form'){const a=f.elements['new-password'].value,b=f.elements['confirm-new-password'].value;if(a.length<12||a!==b)return toast('Use matching passwords of at least 12 characters.');openModal('Demo password reset complete','<p>The reset workflow is complete. The demo password remains <b>Nexilo@123</b>.</p><a class="btn primary" href="login.html">Back to sign in</a>');return}if(f.dataset.create){handleCreate(f);return}if(f.hasAttribute('data-config')){const entries=Object.fromEntries(new FormData(f));const values=Object.values(entries);const table=$('table[data-kind]');const cells=$$('th',table).map((h,i)=>values[i]||'Active');cells[0]+='|Demo record';appendStoredRecord({kind:table.dataset.kind},cells,{reference:values[0],name:values[0],subject:values[1]||'',status:cells.at(-1)});$('#modal').close();toast('Configuration record added locally.');return}if(f.dataset.special){const v=Object.fromEntries(new FormData(f));switch(f.dataset.special){case'escalate':setStatus('Escalated');break;case'reassign':{const owner=$('[name="owner"]');if(owner)owner.value=v.owner;savePage();toast('Reassigned to '+v.owner);break}case'reschedule':{const date=$('[name="scheduled-date"]'),time=$('[name="time"]');if(date)date.value=v.date;if(time)time.value=v.time;const row=$('tr.selected');if(row&&row.cells[2]){row.cells[2].textContent=v.date+' '+v.time;persistRows(row.closest('table'))}setStatus('Rescheduled');savePage();break}case'password':if(v['new-password'].length<12||v['new-password']!==v['confirm-new-password'])return toast('Use matching passwords of at least 12 characters.');toast('Password change preview complete. Demo credentials unchanged.');break;case'survey':safe.set('survey',v);toast('Demo rating recorded. Thank you.');break;case'new-message':{const list=safe.get('messages:'+v.customer,[]);list.push({text:v.message,channel:v.channel});safe.set('messages:'+v.customer,list);const card=$('.conversation-list');let conv=$$('.conversation').find(c=>c.dataset.name===v.customer);if(!conv){conv=document.createElement('button');conv.className='conversation';conv.dataset.name=v.customer;conv.textContent=v.customer+' — '+v.message.slice(0,35);card.prepend(conv)}conv.click();toast('Message saved locally. No external message sent.');break}}$('#modal').close();return}savePage()});
const globalSearch=$('#global-search');if(globalSearch)globalSearch.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const q=globalSearch.value.trim().toLowerCase();const matches=window.CRM_MENU.filter(([id,t])=>t.toLowerCase().includes(q)||id.includes(q));openModal('Find a screen',matches.length?'<div class="stack">'+matches.map(([id,t])=>`<a class="btn" href="${id}.html">${escapeHTML(t)}</a>`).join('')+'</div>':'<p>No matching screen. Try tickets, campaign or SLA.</p>')}});
if(page==='login'){const remembered=safe.get('remembered-user');if(remembered)$('[name="username"]').value=remembered}
// Add a demo seed registry, used to preserve original records when creating from another page.

/* National Exchange workbench navigation bridge — additive, 23 Nov 2026.
   Open the referenced record when arriving from a workbench link. */
(function selectLinkedRecord(){
 const params=new URLSearchParams(location.search);
 const reference=params.get('record')||params.get('article');
 const customer=params.get('customer');
 let customerContext=null;
 try{const raw=params.get('demo_customer');if(raw&&raw.length<8000){const value=JSON.parse(raw);if(value&&typeof value.id==='string'&&typeof value.name==='string'&&value.id===customer)customerContext=value;}}catch{}
 const requestedStatus=params.get('status');
 if(!reference&&!customer&&!requestedStatus)return;
 // Carry the selected dummy record through file:// navigation as well as HTTP.
 // Only text fields are accepted; no HTML or executable code is taken from the URL.
 const payload=params.get('demo_record');
 if(payload&&payload.length<12000){
  try{
   const item=JSON.parse(payload);
   const table=Array.from(document.querySelectorAll('table[data-kind]')).find(t=>t.dataset.kind===item.kind);
   const rec=item.record;
   if(table&&rec&&rec.reference===reference&&Array.isArray(item.values)&&item.values.length===table.querySelectorAll('th').length&&['reference','name','subject','status'].every(k=>typeof rec[k]==='string')){
    const body=table.querySelector('tbody');
    let row=Array.from(body.querySelectorAll('tr[data-record]')).find(r=>JSON.parse(r.dataset.record).reference===reference);
    if(!row){row=document.createElement('tr');body.prepend(row);}
    row.tabIndex=0;row.dataset.record=JSON.stringify(rec);row.replaceChildren();
    item.values.forEach((value,i)=>{
     const cell=document.createElement('td');
     if(i===0){const strong=document.createElement('strong');strong.textContent=rec.reference;const small=document.createElement('small');small.textContent=rec.name;cell.append(strong,small);}
     else cell.textContent=String(value);
     row.append(cell);
    });
    if(typeof persistRows==='function')persistRows(table);
    if(typeof initialiseFilters==='function')initialiseFilters();
   }
  }catch{/* Invalid demo payload is ignored; ordinary record navigation still works. */}
 }
 const rows=Array.from(document.querySelectorAll('tr[data-record]'));
 const parse=row=>{try{return JSON.parse(row.dataset.record)}catch{return {}}};
 let selected=reference?rows.find(row=>parse(row).reference===reference):null;
 const customerNames={'NE-10482':'Mohammed Ali','NE-10816':'Aisha Khan','NE-10942':'Maria Santos','NE-10235':'Rahul Nair','NE-10173':'Omar Hassan','NE-10768':'Priya Menon'};
 if(customer){
  const name=customerContext?.name||customerNames[customer]||customer;
  const matched=rows.filter(row=>parse(row).name===name||parse(row).reference===customer||row.textContent.includes(name));
  if(matched.length){
   const input=document.querySelector('.table-search');
   if(input){input.value=name;input.dispatchEvent(new Event('input',{bubbles:true}));}
   selected=selected||matched[0];
  }
 }
 if(requestedStatus){
  const term=requestedStatus.toLowerCase();
  const input=document.querySelector('.table-search');
  if(input){input.value=term;input.dispatchEvent(new Event('input',{bubbles:true}));}
  selected=selected||rows.find(row=>row.textContent.toLowerCase().includes(term));
 }
 if(selected){
  const search=document.querySelector('.table-search');
  if(reference&&search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
  selected.click();
  const data=parse(selected);
  ['priority','team','category','owner'].forEach(key=>{const input=document.querySelector('[name="'+key+'"]');if(input&&data[key]&&Array.from(input.options||[]).some(o=>o.value===data[key]))input.value=data[key];});
  if(data.description){const panel=document.querySelector('.detail-panel');if(panel){const note=document.createElement('p');note.className='notice';note.textContent='Description: '+data.description;panel.prepend(note);}}
  if(params.has('article')){const title=document.querySelector('[name="title"]');if(title)title.value=data.name;}
  selected.scrollIntoView({block:'nearest'});
 }
 // Customer directory context: show the selected person, not the default demo profile.
 if(customerContext){
  const c=customerContext;
  const contextUrl=file=>file+'.html?'+new URLSearchParams({customer:c.id,demo_customer:JSON.stringify(c)}).toString();
  document.querySelectorAll('.identity').forEach(identity=>{
   const name=identity.querySelector('[data-customer-name]');if(name)name.textContent=c.name;
   const small=identity.querySelector('small');if(small)small.textContent=c.id+' · '+String(c.phone||'');
   const avatar=identity.querySelector('.avatar');if(avatar)avatar.textContent=c.name.split(' ').slice(0,2).map(x=>x[0]).join('');
  });
  if(document.body.dataset.page==='customer-360'){
   const identity=document.querySelector('main .identity');
   const top=identity?.closest('.card');
   const info=top?.querySelector(':scope > p');
   if(info)info.textContent=String(c.type||'Individual')+' · '+String(c.branch||'')+' · Customer since '+String(c.joined||'—');
   const stats=Array.from(document.querySelectorAll('.stats .stat'));
   if(stats[0]?.querySelector('strong'))stats[0].querySelector('strong').textContent=String(c.open||0);
   if(stats[4]?.querySelector('strong'))stats[4].querySelector('strong').textContent=c.rating&&c.rating!=='—'?String(c.rating)+'/5':'—';
   document.querySelectorAll('.three-col dl dt').forEach(dt=>{
    const label=dt.textContent.toLowerCase(),dd=dt.nextElementSibling;if(!dd)return;
    if(label.includes('branch'))dd.textContent=c.branch||'—';
    if(label.includes('language'))dd.textContent=c.language||'English';
    if(label.includes('channel'))dd.textContent=c.channel||'SMS';
    if(label.includes('marketing'))dd.textContent=c.marketing?'Subscribed':'Not subscribed';
   });
   if(c.id!=='NE-10482'){
    [1,2,3].forEach(i=>{const value=stats[i]?.querySelector('strong');if(value)value.textContent='—';const caption=stats[i]?.querySelector('small');if(caption)caption.textContent='No history loaded';});
    const columns=Array.from(document.querySelectorAll('.three-col > .card'));
    const addAction=(container,text,file)=>{const a=document.createElement('a');a.className='btn';a.href=contextUrl(file);a.textContent=text;container.append(a);};
    if(columns[0])columns[0].querySelectorAll('.bars').forEach(el=>el.hidden=true);
    if(columns[1]){columns[1].replaceChildren();const heading=document.createElement('h2');heading.textContent='Customer interaction history';const note=document.createElement('p');note.className='notice';note.textContent='No detailed interaction history is loaded for this demo customer. Open the activity register to view matching records.';columns[1].append(heading,note);addAction(columns[1],'Open activity log','activity-log');}
    if(columns[2]){columns[2].replaceChildren();const heading=document.createElement('h2');heading.textContent='Service context';const note=document.createElement('p');note.className='notice';note.textContent=String(c.open||0)+' open ticket(s) · Last contact: '+String(c.last||'—');columns[2].append(heading,note);addAction(columns[2],'View customer tickets','tickets');addAction(columns[2],'Customer communications','communications');}
    document.querySelectorAll('main > .card').forEach(card=>{if(card.querySelector('h2')?.textContent.toLowerCase().includes('recent remittances')){card.querySelectorAll('table,.table-foot').forEach(el=>el.hidden=true);const note=document.createElement('p');note.className='notice';note.textContent='No remittance history is loaded for this selected demo customer.';card.append(note);}});
   }
  }
 }
})();
