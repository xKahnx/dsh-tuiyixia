// DSH renders this keyed bundle slot once on the plugin detail page.
const prefFields={
  minutes:['最长执行时间','分钟'],rounds:['自动续跑上限','轮'],yuan:['单任务参考预算','元'],
  repeats:['连续相同结果停跑','轮'],tokens:['累计用量上限','Token']
}
const effortOptions=[['current','跟随当前档位'],['low','Low'],['high','High'],['max','Max']]
const progressOptions=[['stage','每个阶段完成时'],['turn','每轮结束时'],['native','仅保留原生记录']]
const steeringOptions=[['adjust','按新指示调整任务'],['pause','暂停自动续跑']]

function PreferencesPage({changed}){
  const [source,setSource]=useState(null),[draft,setDraft]=useState(null)
  const [busy,setBusy]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const controller=useRef(null)
  const edit=patch=>{setDraft({...draft,...patch});setNotice('')}
  const modify=(key,value)=>edit({limits:{...draft.limits,[key]:value}})
  async function sync(save=false){
    controller.current?.abort()
    const request=controller.current=new AbortController()
    const alarm=setTimeout(()=>request.abort(),8000)
    setBusy(true);setError('');setNotice('')
    try{
      const params=save?{op:'savePreferences',version:source.version,
        values:{...draft,limits:Object.fromEntries(limitFields.map(([k])=>[k,Number(draft.limits[k])]))}}:{op:'preferences'}
      const response=await fetch('/api/tuiyixia/v1',{
        method:'POST',signal:request.signal,credentials:'same-origin',cache:'no-store',
        headers:{'content-type':'application/json','x-tuiyixia':'local-v1'},body:JSON.stringify(params)
      })
      const result=await response.json().catch(()=>null)
      if(controller.current!==request)return
      if(!response.ok||!result?.values)throw new Error(result?.error||'暂时无法读取默认值，请确认「推一下」已加载。')
      setSource(result);setDraft(result.values)
      if(result.error)setError(result.error)
      else if(save){changed?.();setNotice('默认值已保存')}
    }catch(e){
      if(controller.current===request)setError(e.name==='AbortError'?'请求超时，请重新读取。':e.message)
    }finally{
      clearTimeout(alarm)
      if(controller.current===request){controller.current=null;setBusy(false)}
    }
  }
  useEffect(()=>{void sync();return ()=>{controller.current?.abort();controller.current=null}},[])
  const disabled=busy||!!source?.error
  const select=(key,label,items)=>h('label',{className:'hp-row'},h('span',null,label),
    h('select',{value:draft[key],name:key,'aria-label':label,disabled,onChange:e=>edit({[key]:e.target.value})},
      items.map(([value,name])=>h('option',{value,key:value},name))))
  function amount(key){
    const [, ,min,max,step]=limitFields.find(([k])=>k===key)
    const [label,unit]=prefFields[key]
    return h('label',{className:'hp-row'},h('span',null,label),
      h('span',{className:'hp-number'},
        h('input',{type:'number',name:key,'aria-label':label+'（'+unit+'）',min,max,step,value:draft.limits[key],
          required:true,disabled,onChange:e=>modify(key,e.target.value)}),h('small',null,unit)))
  }
  return h('div',{className:'hx-v1 hx-settings'},
    h('form',{className:'hp-form','aria-label':'持续模式默认设置',onSubmit:e=>{
      e.preventDefault()
      if(!disabled&&draft)void sync(true)
    }},
    h('div',{className:'hp-head'},
      h('div',{className:'hp-name'},icon('infinity',22),h('strong',null,'持续模式默认设置')),
      draft?h('label',{className:'hp-toggle'},'新会话默认开启',
        btn('hp-switch',{role:'switch','aria-label':'新会话默认开启','aria-checked':draft.enabledByDefault,
          disabled,onClick:()=>edit({enabledByDefault:!draft.enabledByDefault})},h('span',null))):null),
    draft?h(Group,null,
      h('p',{className:'hp-intro'},'后续开启时生效。正在运行的任务和会话单独设置的上限保持不变。'),
      draft.enabledByDefault?h('p',{className:'hp-alert'},'新主会话会预选 ∞。发送第一条消息后可自动续跑，可能增加用量。'):null,
      h('div',{className:'hp-grid'},select('effort','持续推理强度',effortOptions),
        amount('minutes'),amount('rounds'),amount('yuan'),amount('tokens'),amount('repeats')),
      h('div',{className:'hp-grid hp-pair'},select('progress','会话进度小结',progressOptions),select('steering','中途插入新指示时',steeringOptions)),
      h('div',{className:'hp-hints'},
        h('p',null,'进度小结由模型写入会话，实际记录由 DSH 保存。重启后手动恢复，沿用全部原有权限。'),
        h('p',null,'不支持指定档位时沿用当前档位。金额按已知用量估算，单次请求可能超过上限。'))) :
      busy?h('p',{className:'hp-intro',role:'status'},'正在读取默认值…'):null,
    error?h('div',{className:'hp-error',role:'alert'},h('span',null,error),
      btn('hp-link',{disabled:busy,onClick:()=>void sync()},'重新读取')):null,
    draft?h('div',{className:'hp-actions'},
      btn('hp-reset',{disabled,onClick:()=>{
        setDraft(source.initial);setNotice('已恢复初始值，保存后生效')
      }},icon('reset',15),'恢复初始值'),
      h('span',{role:'status','aria-live':'polite'},notice),
      btn('hp-primary',{type:'submit',disabled},busy?'保存中…':'保存默认值')):null))
}
