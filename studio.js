"use strict"
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('dialog')
const key='criterialoop.studio.web.v1'
const cases={
 dates:['Tarihleri doğrulama','Sekiz basamaklı geçerli tarihleri YYYY-MM-DD biçimine çevir. Hatalı girdiler için null döndür.','İlk biçimi koruyarak kısa tarih çıktısı seçeneği ekle.','["20240229", "20230229"] → ["2024-02-29", null]'],
 keys:['Yinelenen anahtarları ayıklama','Metin olmayan girdileri atla. Aynı anahtarın ilk yazımını ve giriş sırasını koru.','İsteğe bağlı olarak büyük ve küçük harf ayrımını kaldır.','["b", "a", "b"] → ["b", "a"]']
}
const models={claude:['Claude','claude-sonnet-5-5','medium'],codex:['Codex','gpt-6.1-sol','medium'],gemini:['Gemini','gemini-3.8-flash','default']}
const methods={sdd:['Planlı geliştirme','Kod öncesi SPEC.md, PLAN.md ve TASKS.md'],verifier:['Örnek doğrulayıcısı','Açık örnekleri sınayan araç']}
const sample={topic:'Planlama ve değişiklik süresi',hypothesis:'Koddan önce teknik plan hazırlamak, ilk teslim ve değişiklik için geçen toplam süreyi azaltır mı?',primary:'İlk teslim ve değişiklik için geçen toplam süre',task_ids:['dates','keys'],models:['claude','codex'],method:'sdd',pilot_scope:'full',main_repeats:4,review:'local'}
let entries=[],current,step=0,group='fresh',persist=true
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(data?.entries) && data.entries.length && data.entries.every(t=>
   typeof t.id==='string' && /^[a-z0-9]+$/.test(t.id) &&
   Number.isInteger(t.step) && t.step>=0 && t.step<8 &&
   ['topic','hypothesis','primary'].every(k=>typeof t[k]==='string') &&
   Array.isArray(t.task_ids) && t.task_ids.every(k=>Object.hasOwn(cases,k)) &&
   Array.isArray(t.models) && t.models.every(k=>Object.hasOwn(models,k)) &&
   Number.isInteger(t.main_repeats) && t.main_repeats>=1 && t.main_repeats<=100 &&
   Object.hasOwn(methods,t.method)
 )){entries=data.entries;current=entries.find(t=>t.id===data.id)}
}catch{persist=false}
function create(example){
 current={...structuredClone(sample),id:Date.now().toString(36),step:0,example}
 if(!example)Object.assign(current,{topic:'',hypothesis:'',primary:'',pilot_scope:'standard',task_ids:[],models:[]})
 entries.unshift(current)
}
if(!current)create(true)
function store(){
 try{localStorage.setItem(key,JSON.stringify({id:current.id,entries}));persist=true}catch{persist=false}
 $('#state').textContent=persist?'Bu tarayıcıya kaydedildi · Web planlayıcı':'Kayıt kapalı · Sekmeyi kapatmadan önce planı indir'
}
function counts(p){
 const q=p.task_ids.length,m=p.models.length,main=q*m*2*p.main_repeats
 const pilot=pilotVolume({...p,arms:[1,2],profiles:p.models,pilot_repeats:1}),total=pilot+main
 return {pilot,main,total,calls:['both','jev'].includes(p.review)?2*total+8*q:0}
}
const button=(text,act,style='')=>`<button type="button" data-act="${act}" class="${style}">${text}</button>`
function title(t,buttons=''){return `<div class="row title"><h1>${e(t)}</h1><div class="actions">${buttons}</div></div>`}
const field=(label,k,area=false)=>`<label>${label}${area?`<textarea name="${k}" maxlength="1600" placeholder="Buraya yaz…">${e(current[k])}</textarea>`:`<input name="${k}" maxlength="120" placeholder="Buraya yaz…" value="${e(current[k])}">`}</label>`
function option(k,v,label,sub,check=false){
 const active=check?current[k].includes(v):current[k]===v
 return `<label class="choice"><input type="${check?'checkbox':'radio'}" name="${k}" value="${v}" ${active?'checked':''}>${e(label)}<small>${e(sub)}</small></label>`
}
function bank(){
 return '<p>Motorun iki yerleşik vakası. Seçimlerin açık taslağa eklenir.</p>'+Object.entries(cases).map(([id,[t,d,c,x]])=>option('task_ids',id,t,d,true)+`<details><summary>Örnek girdi ve çıktı</summary><pre>${e(x)}</pre>${current.method==='sdd'?'<p>İkinci oturum · '+e(c)+'</p>':''}</details>`).join('')
}
function summary(){
 const {pilot,main,total,calls}=counts(current)
 const scale=Math.max(1,Math.ceil(total/60))
 return `<h3>Koşu planı</h3><div class="total">${n(total)} <small>toplam koşu</small></div>
 <div class="graph" aria-hidden="true">${Array.from({length:Math.ceil(total/scale)},(_,i)=>'<i class="'+(i*scale<pilot?'pilot':'')+'"></i>').join('')}</div>
 ${scale>1?'<small>Her işaret yaklaşık '+scale+' koşu</small>':''}
 <div class="row"><span><i class="swatch"></i>Pilot</span><b>${n(pilot)}</b></div><div class="row"><span><i class="swatch dark"></i>Ana koşu</span><b>${n(main)}</b></div>
 <hr><div class="row">Vaka<b>${current.task_ids.length}</b></div><div class="row">Model profili<b>${current.models.length}</b></div><div class="row">Yöntem<b>2</b></div><div class="row">Ana tekrar<b>${current.main_repeats}</b></div>
 ${calls?'<div class="row">Jev isteği<b>'+calls+'</b></div>':''}
 ${button('Planı indir ↓','download')}<small>Plan bu tarayıcıda kalır. Koşular yerel Studio’da başlatılır.</small>`
}
function stage(i){
 const p=current,c=counts(p)
 switch(i){
 case 0:return field('Araştırma adı','topic')+field('Araştırma sorusu','hypothesis',true)+field('Birincil ölçüt','primary',true)
 case 1:return bank()
 case 2:return '<h3>A · Doğrudan uygulama</h3><p>Ajan planını kendi belirler. Karşılaştırmak için B yöntemini seç.</p>'+Object.entries(methods).map(([v,[t,d]])=>option('method',v,'B · '+t,d)).join('')+'<label>Her kombinasyon için ana tekrar<select name="main_repeats">'+Array.from({length:100},(_,j)=>`<option ${p.main_repeats===j+1?'selected':''}>${j+1}</option>`).join('')+'</select></label><p>Yöntemi değiştirirsen araştırma sorunu ve ölçütünü de gözden geçir.</p>'
 case 3:return '<h3>Model profilleri</h3>'+Object.entries(models).map(([id,[t,m,f]])=>option('models',id,t,m+' · '+f,true)).join('')+'<p>Örnek profillerin erişimini yerel ortamda doğrula.</p><h3>Değerlendirme</h3>'+[['local','Yerel testler'],['human','İnsan hakem'],['jev','Jev'],['both','Jev ve insan hakem']].map(([id,t])=>option('review',id,t,id==='local'?'Otomatik işlevsel kontrol':id==='human'?'Ek nitel inceleme':'Harici hizmet · Ücret ve veri aktarımı için yerelde onay gerekir')).join('')
 case 4:return option('pilot_scope','standard','Standart','Her vaka ve profil için bir yöntem. Yöntemler sırayla dağıtılır.')+option('pilot_scope','full','Tam kapsamlı','Her vaka, profil ve yöntem için bir koşu.')+'<h3>Tek tekrar · '+c.pilot+' pilot koşusu</h3>'+p.task_ids.map((id,t)=>'<p>'+cases[id][0]+'<br>'+p.models.map((m,j)=>models[m][0]+' · '+(p.pilot_scope==='full'?'A ve B':(t+j)%2?'B':'A')).join(' / ')+'</p>').join('')
 case 5:return '<h3>Pilot kanıtları</h3><p>Yerel Studio’da test sonuçlarını, süreleri ve eksik kayıtları kontrol et. Pilot kararını orada kaydet.</p><p>'+(c.calls?'Jev seçildi. İki geçişte de beklenen karar ve en az %80 olasılık aranır.':'Jev kapalı. Dış hakeme istek planlanmadı.')+'</p><p>İki örnek vaka genelleme için yeterli değil. Tekrarlar bağımsız vaka sayısını artırmaz.</p>'
 case 6:return '<h3>'+p.task_ids.length+' vaka × '+p.models.length+' profil × 2 yöntem × '+p.main_repeats+' tekrar</h3><p>'+c.main+' ana koşu planlandı. Pilot ayrı tutulur. Yerelde pilot kararından sonra ilk koşuyu kontrol et, ardından kalan gruba geç.</p>'
 case 7:return '<h3>'+e(p.primary||'Ölçüt seçilmedi')+'</h3><p>İşlevsel başarıyı, süreyi ve varsa hakem kararlarını yerel Studio’da ayrı incele. Bu taslak henüz sonuç içermiyor.</p><a href="#local" class="button">Yerel kurulum ve aktarım ↗</a>'
 }
}
function planner(){
 step=current.step
 return title('Araştırmalarım',button('Taslaklar ('+entries.length+')','list')+button('＋ Yeni araştırma','new','primary'))+
 `<div class="layout"><div class="rail"><div class="eyebrow">Araştırma adımları</div>${wizardSteps.map(([t],i)=>`<button class="step" data-act="step-${i}" ${i===step?'aria-current="step"':''}><span class="num">0${i+1}</span>${[t,t,'Koşu planı',t,t,t,t,'Değerlendirme'][i]}</button>`).join('')}<small>Koşu ve rapor işlemleri için <a href="#local">yerel Studio</a></small></div>
 <section class="panel"><div class="eyebrow">${current.example?'Düzenlenebilir örnek':'Taslak'} &nbsp; / &nbsp; 0${step+1} — 08</div>
 <h2>${wizardSteps[step][0]}</h2><p>${step<4?wizardSteps[step][1]:'Web’de planla, uygulama ve doğrulamayı yerelde yap.'}</p>
 ${stage(step)}
 <div class="row bottom">${step?button('← Geri','step-'+(step-1)):'<a href="#help">Nasıl çalışır?</a>'}${step<7?button('Devam →','step-'+(step+1),'primary'):button('Planı indir ↓','download','primary')}</div></section>
 <aside>${summary()}</aside></div>`
}
function compilePlan(){
 const p=current,c=counts(p)
 return {version:2,name:'study-'+p.id,topic:p.topic.trim(),hypothesis:p.hypothesis.trim(),primary:p.primary.trim(),minimum_gain_pp:10,
 task_ids:p.task_ids,profiles:p.models.map(provider=>({provider,id:models[provider][1],effort:models[provider][2]})),
 arms:[{id:'A',method:'plain',description:'Doğrudan uygulama'},{id:'B',description:methods[p.method][1],method:p.method}],
 pilot_scope:p.pilot_scope,pilot_repeats:1,main_repeats:p.main_repeats,max_runs:c.total,max_judge_calls:c.calls,
 timeout_seconds:900,max_turns:45,judge:c.calls?'jev-1.14.0':null,qualitative:['both','human'].includes(p.review),scoring:'requirements',package:'builtin'}
}
