(() => {
  if (!maxApp?.initData || !Number.isSafeInteger(maxApp?.initDataUnsafe?.user?.id)) return;
  const el=id=>document.getElementById(id);
  const block=el('chatCalendarBlock'), info=el('chatCalendarStatus'), button=el('chatCalendarConnect');
  const owner=String(maxApp.initDataUnsafe.user.id);
  const ownerKey='gbrChatCalendarOwner', pendingKey=`gbrChatCalendarPending:${owner}`;
  const privacy='В чат передаются только смена и отметки по датам. Комментарии остаются на устройстве.';
  let state=null, running=Promise.resolve(), busy=0, localGeneration=0;
  const local=()=>{const {shift,statusByDate}=reminderDetails(true);return {shift,statusByDate};};
  const readPending=()=>{try{return JSON.parse(localStorage.getItem(pendingKey)||'null');}catch{return null;}};
  const putPending=value=>value?localStorage.setItem(pendingKey,JSON.stringify(value)):localStorage.removeItem(pendingKey);
  const request=(action,data={})=>reminderRequest('calendar',{action,...data});

  function use(remote){
    state=remote;
    if(!remote?.connected){button.textContent='Подключить календарь к чату';info.textContent=privacy;return;}
    const newEdits={};
    for (const [d,status] of Object.entries(remote.statusByDate))newEdits[d]={...edits[d],status};
    if(Object.keys(edits).some(d=>edits[d].comment&&!newEdits[d])) {
      localStorage.setItem(`gbrChatCalendarLocalBackup:${owner}`,JSON.stringify(edits));
    }
    edits=newEdits;
    selectedShift=remote.shift;
    settingsShift.value=String(selectedShift);
    localStorage.setItem('gbrEdits',JSON.stringify(edits));
    localStorage.setItem('gbrSelectedShift',String(selectedShift));
    button.textContent='Отключить календарь от чата';
    info.textContent='Подключено. В личном чате с ботом можно написать: «Когда следующая смена?»';
    renderCalendar();renderSelectedDate();
  }
  function run(work){
    busy++;button.disabled=true;
    running=running.catch(()=>{}).then(work).catch(()=>{
      info.textContent='Связь с календарём не подтверждена. Изменения остались на устройстве; повторим при открытии.';
    }).finally(()=>{if(--busy===0)button.disabled=false;});
    return running;
  }
  function delta(from,to){
    const dates={};
    for(const d of new Set([...Object.keys(from.statusByDate),...Object.keys(to.statusByDate)])){
      const a=from.statusByDate[d]??null,b=to.statusByDate[d]??null;
      if(a!==b)dates[d]=[a,b];
    }
    return {shift:from.shift===to.shift?null:[from.shift,to.shift],dates};
  }
  function blend(remote,pending){
    let conflicts=0;
    const target={shift:remote.shift,statusByDate:{...remote.statusByDate}};
    if(pending.shift){
      const [a,b]=pending.shift;
      if(target.shift===a||target.shift===b)target.shift=b;else conflicts++;
    }
    for(const [d,[a,b]] of Object.entries(pending.dates)){
      const seen=target.statusByDate[d]??null;
      if(seen!==a&&seen!==b){conflicts++;continue;}
      if(b===null)delete target.statusByDate[d];else target.statusByDate[d]=b;
    }
    return {target,conflicts};
  }
  async function synchronize(){
    if(localStorage.getItem(ownerKey)!==owner)return;
    let remote=await request('read');
    if(!remote.available)return;
    if(!remote.connected){localStorage.removeItem(ownerKey);use(remote);return;}
    let clashes=0;
    for(let i=0;i<3;i++){
      const pending=readPending();
      if(!pending){use(remote);return;}
      const {target,conflicts}=blend(remote,pending);clashes=conflicts;
      const generation=localGeneration, localBefore=local();
      const result=await request('save',{revision:remote.revision,...target});
      if(result.conflict){remote=result;continue;}
      if(!result.connected)throw Error('Disconnected');
      // Do not discard an edit made while the network request was in flight.
      if(generation===localGeneration){
        putPending(null); use(result);
        if(clashes)info.textContent='Часть дат одновременно изменилась в чате. Проверь их перед повторной правкой.';
      }else {
        state=result;
        const fresh=delta(localBefore,local());
        const rebased=blend(result,fresh).target;
        putPending(delta(result,rebased));
      }
      return;
    }
    throw Error('Concurrent changes');
  }
  window.planerkaChatCalendarChanged=()=>{
    if(!state?.connected||localStorage.getItem(ownerKey)!==owner)return;
    localGeneration++;
    const pending=delta(state,local());
    if(!pending.shift&&!Object.keys(pending.dates).length){putPending(null);return;}
    putPending(pending);run(synchronize);
  };
  button.addEventListener('click',()=>run(async()=>{
    if(state?.connected){
      if(!confirm('Отключить доступ бота к календарю? Отметки на телефоне останутся.'))return;
      const result=await request('disconnect',{revision:state.revision});
      if(result.conflict){use(result);info.textContent='Календарь изменился. Если хочешь отключить, нажми ещё раз.';return;}
      if(result.connected)throw Error('Not disconnected');
      localStorage.removeItem(ownerKey);putPending(null);use(result);
      queueReminderSync();
    }else{
      const snapshot=local();
      localStorage.setItem(`gbrChatCalendarLocalBackup:${owner}`,JSON.stringify(edits));
      const result=await request('connect',snapshot);
      if(!result.connected){info.textContent='Подключение чата пока недоступно.';return;}
      localStorage.setItem(ownerKey,owner);use(result);
    }
  }));
  block.hidden=false;
  if(localStorage.getItem(ownerKey)===owner)run(synchronize);
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'&&localStorage.getItem(ownerKey)===owner)run(synchronize);
  });
})();
