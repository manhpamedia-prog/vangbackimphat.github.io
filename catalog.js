const groups={nam:{title:"Trang sức nam",cats:["Nhẫn nam","Nhẫn Unisex","Mặt dây chuyền nam","Lắc tay nam","Khuyên tai nam","Mặt thắt lưng nam"]},nu:{title:"Trang sức nữ",cats:["Nhẫn nữ","Nhẫn Unisex","Mặt dây chuyền nữ","Lắc tay nữ","Khuyên tai nữ"]},cuoi:{title:"Nhẫn cưới",cats:["Nhẫn cầu hôn","Nhẫn đôi","Nhẫn cưới"]}};
const view=document.querySelector("#view");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const img=id=>"collection/"+id+".svg";
const slug=s=>encodeURIComponent(s);
let fav=new Set();try{fav=new Set(JSON.parse(localStorage.getItem("kim-phat-saved")||"[]"))}catch{}
let current=null,angle=0;
const catOf=p=>p.categories[0]||"Trang sức";
const findCat=(cat)=>catalog.find(p=>p.images.length&&p.categories.includes(cat));

function sharpPhoto(id,preview,alt,loading="eager"){
 return `<span class="sharp"><img ${preview} loading="${loading}" alt="${alt}"></span>`;
}
function tile(p){
 const label=esc(p.name);
 return `<article class="card"><a href="#product/${p.id}">${p.images.length?sharpPhoto(p.images[0],`src="${img(p.images[0])}"`,label,"lazy"):'<span class="missing">Chưa có ảnh</span>'}<div class="category">${esc(catOf(p))}</div><strong>${label}</strong></a><button class="fav" data-fav="${p.id}" aria-label="Yêu thích ${label}" aria-pressed="${fav.has(p.id)}">${fav.has(p.id)?"♥":"♡"}</button></article>`;
}
function home(){
 const featured=Object.keys(groups).map(k=>findCat(groups[k].cats[0]));
 return `<section class="hero"><div><h1>Bộ sưu tập<br>trang sức</h1><a class="cta" href="#all">Khám phá bộ sưu tập</a></div><img src="hero.webp" alt="Bộ sưu tập kim cương"></section><section class="wrap"><h2>Danh mục trang sức</h2><div class="groups">${Object.entries(groups).map(([k,g],i)=>`<a class="group" href="#group/${k}"><div class="groupCrop">${sharpPhoto(featured[i].images[0],`src="${img(featured[i].images[0])}"`,"","lazy")}</div><span>${g.title} ↗</span></a>`).join("")}</div><div class="allTitle"><h2>Mẫu mới</h2><a href="#all">Xem tất cả →</a></div><div class="grid">${catalog.slice(0,12).map(tile).join("")}</div></section>`;
}
function listing(type,key,category,page){
 let entries=catalog,title="Tất cả trang sức",base="#all",chips="";
 if(type==="group"&&groups[key]){
  const g=groups[key]; title=category||g.title;
  entries=catalog.filter(p=>category?p.categories.includes(category):p.categories.some(c=>g.cats.includes(c)));
  base="#group/"+key+(category?"/"+slug(category):"");
  chips='<div class="chips">'+[["Tất cả","#group/"+key,!category],...g.cats.map(c=>[c,"#group/"+key+"/"+slug(c),category===c])].map(([c,url,on])=>`<a href="${url}" ${on?'aria-current="page"':""}>${esc(c)}</a>`).join("")+"</div>";
 }else if(type==="search"){title="Tìm kiếm";base="#search/"+slug(key);entries=catalog.filter(p=>p.name.toLowerCase().includes(key.toLowerCase()));}
 else if(type==="saved"){title="Mẫu yêu thích";base="#saved";entries=catalog.filter(p=>fav.has(p.id));}
 const pages=Math.max(1,Math.ceil(entries.length/24));page=Math.max(1,Math.min(pages,page||1));
 const nums=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
 const pager=pages>1?`<nav class="pages" aria-label="Chọn trang">${nums.map((n,i)=>(i&&nums[i-1]<n-1?" … ":"")+`<a aria-label="Trang ${n}" href="${base}?p=${n}" ${n===page?'aria-current="page"':""}>${n}</a>`).join("")}</nav>`:"";
 return `<section class="wrap"><a class="crumb" href="#home">Trang chủ</a><h1>${esc(title)}</h1>${chips}<p class="count">${entries.length} mẫu${pages>1?" · Trang "+page+"/"+pages:""}</p><div class="grid">${entries.slice((page-1)*24,page*24).map(tile).join("")}</div>${entries.length?"":'<p class="empty">Chưa có mẫu trong danh sách này.</p>'}${pager}</section>`;
}
function gallery(p){
 if(!p.images.length)return '<div class="missing">Mẫu này chưa có ảnh.</div>';
 return `<div class="stage">${sharpPhoto(p.images[angle],`src="${img(p.images[angle])}"`,esc(p.name)+", ảnh "+(angle+1))}${p.images.length>1?'<button class="step prev" data-step="-1" aria-label="Ảnh trước">‹</button><button class="step next" data-step="1" aria-label="Ảnh sau">›</button>':""}</div><div class="thumbs">${p.images.map((id,i)=>`<button data-angle="${i}" aria-label="Xem ảnh ${i+1}" aria-pressed="${i===angle}"><img src="${img(id)}" alt=""></button>`).join("")}</div>`;
}
function detail(p){
 const cat=catOf(p),group=Object.keys(groups).find(k=>groups[k].cats.includes(cat));
 const href=group?"#group/"+group+"/"+slug(cat):"#all";
 return `<section class="wrap"><p class="crumb"><a href="#home">Trang chủ</a> › <a href="${href}">${esc(cat)}</a> › ${esc(p.name)}</p><div class="detail"><div id="gallery">${gallery(p)}</div><section><p class="category">${esc(cat)}</p><h1>${esc(p.name)}</h1><button class="light" data-fav="${p.id}" aria-pressed="${fav.has(p.id)}">${fav.has(p.id)?"♥ Đã yêu thích":"♡ Lưu mẫu yêu thích"}</button><p><a class="contactPhone" href="tel:0859122222">Gọi tư vấn · 0859122222</a></p></section></div></section>`;
}
function render(){
 let [path,query]=location.hash.slice(1).split("?");let [type,key="",category=""]=path.split("/");try{key=decodeURIComponent(key);category=decodeURIComponent(category)}catch{}
 current=type==="product"?catalog.find(p=>p.id===Number(key)):null;angle=0;
 view.innerHTML=current?detail(current):["all","group","search","saved"].includes(type)?listing(type,key,category,Number(new URLSearchParams(query).get("p"))):home();
 document.title=(current?.name||view.querySelector("h1")?.innerText.replace(/\n/g," ")||"Trang sức")+" · Kim Phát";
}
document.querySelector("#search").onsubmit=e=>{e.preventDefault();const v=e.target.querySelector("input").value.trim();location.hash=v?"search/"+slug(v):"all"};
view.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.fav){const id=Number(b.dataset.fav);if(fav.has(id))fav.delete(id);else fav.add(id);try{localStorage.setItem("kim-phat-saved",JSON.stringify([...fav]))}catch{}if(location.hash.startsWith("#saved"))render();else{b.setAttribute("aria-pressed",fav.has(id));b.textContent=current?(fav.has(id)?"♥ Đã yêu thích":"♡ Lưu mẫu yêu thích"):(fav.has(id)?"♥":"♡")}}
 if(current&&(b.dataset.angle!==undefined||b.dataset.step)){angle=b.dataset.angle!==undefined?Number(b.dataset.angle):(angle+Number(b.dataset.step)+current.images.length)%current.images.length;document.querySelector("#gallery").innerHTML=gallery(current)}
});
window.addEventListener("hashchange",()=>{render();window.scrollTo(0,0)});render();
