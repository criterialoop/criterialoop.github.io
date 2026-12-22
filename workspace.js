"use strict"
const localHelp=()=>`<h2>Planı yerel Studio’da aç</h2>
<p>Web planlayıcı tarayıcıda çalışır. Docker kontrolleri, yerel kayıtlar ve model erişimi için bilgisayarında Studio’yu aç.</p>
<h3>1 · İlk kurulum</h3>
<p>Python 3.12+, Git ve uv gerekir. Kuruluysa doğrudan ikinci adıma geç.</p>
<pre>git clone https://github.com/criterialoop/criterialoop.git
cd criterialoop
uv sync --locked --extra design</pre>
<h3>2 · İndirdiğin planı ekle</h3>
<p>macOS veya Linux’ta motor klasöründen çalıştır. İndirme klasörün farklıysa dosya yolunu güncelle. Aynı adlı eski planın üzerine yazılmaz. Güncel taslağı aktarmak için gerekirse dosyayı plan- ile başlayan yeni bir adla kaydet ve komutu buna göre değiştir.</p>
<pre>mkdir -p "$HOME/eval-studies/.designs"
cp -n "$HOME/Downloads/plan-${current.id}.json" "$HOME/eval-studies/.designs/"</pre>
<h3>3 · Taslaklar bölümünü aç</h3>
<pre>.venv/bin/criterialoop studio --workspace "$HOME/eval-studies" --open</pre>
<p>Model erişimini, bütçeyi ve görevleri yerelde doğrula. Bu komutlarla bir deney başlamaz.</p>
<a href="https://github.com/criterialoop/criterialoop/blob/main/docs/studio.md">Studio belgeleri ↗</a>`
function guide(){
 return '<p>İlk dört adımda deneyini tasarla. Pilot kapsamını seçip planı indir. Sonraki adımlarda koşular ve değerlendirme yerel motorda yapılır.</p>'+wizardSteps.map(([t,d],i)=>`<details><summary>0${i+1} · ${t}</summary><p>${d}</p></details>`).join('')+'<p><a href="#local">Yerel Studio’ya aktarım</a> · <a href="https://github.com/criterialoop/criterialoop/blob/main/ROADMAP.md">Sürüm planı</a> · <a href="https://github.com/criterialoop/criterialoop/blob/main/CHANGELOG.md">Sürüm notları</a></p>'
}
function historyView(){
 return '<p>Bu tarayıcıdaki taslaklar. Tamamlanmış koşu kayıtları yerel Studio’da kalır.</p>'+entries.map(t=>`<div class="row choice"><div><h3>${e(t.topic||'İsimsiz taslak')}</h3><small>${t.step+1}. adım · ${counts(t).total} planlanan koşu</small></div><div class="actions">${button('Aç','open-'+t.id)}${button('Sil','remove-'+t.id)}</div></div>`).join('')
}
function simulation(){
 const rows=simulations[group]
 return '<p>Motorun iki karar sürümünü kayıtlı sentetik deneylerde karşılaştır. Sayılar senin araştırma sonuçlarına dahil edilmez.</p><div class="tabs">'+['fresh','development'].map((v,i)=>`<button data-act="group-${v}" aria-pressed="${v===group}">${i?'Geliştirme seti':'Yeni senaryolar'}</button>`).join('')+'</div><p>'+n(rows.reduce((a,r)=>a+r.draws,0))+' deney</p><table><thead><tr><th>Motor</th><th>Doğru</th><th>Yanlış</th><th>Karar yok</th></tr></thead><tbody>'+['old','current'].map((v,i)=>'<tr><td>V'+(i+2)+'</td>'+[0,1,2].map(j=>'<td>'+n(rows.reduce((a,r)=>a+r[v][j],0))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function render(){
 const route=location.hash.slice(1)||'home'
 const screens={cases:['Vaka bankası',bank],history:['Geçmiş',historyView],validation:['Simülasyonlar',simulation],help:['Rehber',guide],settings:['Ayarlar',()=>'<h2>Tarayıcı verileri</h2><p>Taslaklar bu cihazda saklanır. Ortak cihazda özel veri girme. Verileri temizlemeden önce planlarını indir.</p>'+button('Tüm taslakları temizle','clear')+'<p>Model, kota ve hesap ayarları için <a href="#local">yerel Studio</a> kullan.</p>'],local:['Yerel Studio',localHelp]}
 const screen=Object.hasOwn(screens,route)?screens[route]:null
 app.innerHTML=screen?title(screen[0],'<a class="button" href="#home">← Plana dön</a>')+'<section class="sheet">'+screen[1]()+(route==='cases'?'<p>'+button('Seçimle devam et →','step-2','primary')+'</p>':'')+'</section>':planner()
 document.querySelectorAll('header a').forEach(a=>a.classList.toggle('active',a.hash==='#'+route))
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 const selected=$('.step[aria-current]')
 if(selected&&$('.rail').scrollWidth>$('.rail').clientWidth)$('.rail').scrollLeft=selected.offsetLeft-26
 store()
}
function home(){
 if(!location.hash||location.hash==='#home')render()
 else location.hash='home'
}
function modal(html){$('#body').innerHTML=html;dlg.showModal()}
function offerPlan(){
 const p=compilePlan()
 const missing=(!p.topic||!p.hypothesis||!p.primary)?0:!p.task_ids.length?1:!p.profiles.length?3:-1
 if(missing>=0)return modal('<h2>Eksik alanlar var</h2><p>'+wizardSteps[missing][1]+'</p>'+button('Adıma git','step-'+missing,'primary'))
 save('plan-'+current.id+'.json',JSON.stringify(p,null,2))
 modal('<h2>Plan indirildi</h2><p>İndirdiğin JSON dosyasını yerel Studio’nun taslaklarına ekleyebilirsin. Hiçbir koşu başlatılmadı.</p>'+button('Aktarım adımları','local','primary'))
}
app.addEventListener('input',event=>{
 const x=event.target,k=x.name
 if(!Object.hasOwn(current,k))return
 if(x.type==='checkbox')current[k]=Array.from(app.querySelectorAll('input[name="'+k+'"]:checked'),el=>el.value)
 else current[k]=k==='main_repeats'?Number(x.value):x.value
 if($('aside'))$('aside').innerHTML=summary()
 if(k==='pilot_scope')render()
 store()
})
document.addEventListener('click',event=>{
 const a=event.target.closest('[data-act]')?.dataset.act
 if(!a)return
 dlg.close()
 if(a==='close')return
 if(a==='new'){create(false);home()}
 if(a==='download')offerPlan()
 if(a==='list')location.hash='history'
 if(a==='local')location.hash='local'
 if(a.startsWith('group-')){group=a.slice(6);render()}
 if(a.startsWith('step-')){current.step=Number(a.slice(5));home();window.scrollTo(0,0)}
 if(a.startsWith('open-')){current=entries.find(t=>t.id===a.slice(5));home()}
 if(a.startsWith('remove-')||a==='clear')modal('<h2>Taslakları sil</h2><p>'+(a==='clear'?'Bu tarayıcıdaki tüm taslaklar':'Seçili taslak')+' kalıcı olarak silinecek.</p>'+button('Vazgeç','close')+' '+button('Sil','confirm-'+a,'primary'))
 if(a.startsWith('confirm-')){
   entries=a==='confirm-clear'?[]:entries.filter(t=>t.id!==a.slice('confirm-remove-'.length))
   if(!entries.length)create(false)
   if(!entries.includes(current))current=entries[0]
   render()
 }
})
window.addEventListener('hashchange',render)
render()
