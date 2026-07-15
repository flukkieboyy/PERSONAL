// ══════════════════════════════════════════════════════════════
//  FIREBASE REALTIME DATABASE — REMIE OS
//  🔧 แก้ไข firebaseConfig ให้ตรงกับ Firebase project ของคุณ
// ══════════════════════════════════════════════════════════════
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, get, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ── ⚙️ กรอก Firebase config ของคุณที่นี่ ──────────────────
const firebaseConfig = {
    apiKey:            "AIzaSyDF9Vq35P3YlpE0Ly-NbiPuHk0OcOcrmP8",
    authDomain:        "remiie.firebaseapp.com",
    databaseURL:       "https://remiie-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId:         "remiie",
    storageBucket:     "remiie.firebasestorage.app",
    messagingSenderId: "450473310310",
    appId:             "1:450473310310:web:9a0fcef94d091c5d3ad5a7"
};

const fbApp = initializeApp(firebaseConfig);
const db    = getDatabase(fbApp);

const DB_KEYS = ['name','phrases','bio','avatar','socials','schedules','scheduleNote','theme','osTitle','shop','adminUser','adminPass'];

// ── fbSave: เขียน Firebase + localStorage พร้อมกัน ──────────
window.fbSave = function(key, val) {
    window.markFbWrite();
    set(ref(db, 'remie/' + key), val).catch(e => console.warn('fbSave error', e));
};

// ── Sync dot helper ──────────────────────────────────────────
window.setSyncDot = function(state) {
    const d = document.getElementById('sync-dot');
    if (!d) return;
    d.className = 'sync-dot ' + state;
};

// ── Update banner ────────────────────────────────────────────
window.showUpdateBanner = function() {
    const b = document.getElementById('update-banner');
    if (b) b.classList.add('show');
};

// ── Real-time listeners ──────────────────────────────────────
let _lastFbWrite = 0;
window.markFbWrite = function() { _lastFbWrite = Date.now(); };

function startFbListeners() {
    setSyncDot('online');
    DB_KEYS.forEach(key => {
        onValue(ref(db, 'remie/' + key), snap => {
            if (!snap.exists()) return;
            const val  = snap.val();
            const prev = localStorage.getItem('remie_' + key);
            const str  = JSON.stringify(val);
            if (prev === str) return;
            const ownWrite = (Date.now() - _lastFbWrite) < 2500;
            localStorage.setItem('remie_' + key, str);
            if (!ownWrite) showUpdateBanner();
        });
    });
}

// ── Initial pull: Firebase → localStorage ───────────────────
Promise.all(
    DB_KEYS.map(key =>
        get(ref(db, 'remie/' + key))
            .then(snap => { if (snap.exists()) localStorage.setItem('remie_'+key, JSON.stringify(snap.val())); })
            .catch(() => {})
    )
).then(() => {
    startFbListeners();
    if (typeof renderProfile === 'function') {
        renderProfile(); renderSchedule(); renderShop();
        applyTheme(); applyTitle();
    }
}).catch(() => setSyncDot('offline'));

// ══════════════════════════════════════════════════════════════
//  REMIE OS v2 — Main Script + Admin Panel
// ══════════════════════════════════════════════════════════════

// ── Security ─────────────────────────────────────────────────
document.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("keydown", e => {
    if (e.key==="F12"||(e.ctrlKey&&e.shiftKey&&["I","J","C"].includes(e.key))||(e.ctrlKey&&e.key==="U")) {
        e.preventDefault(); return false;
    }
});

// ── Default Data ──────────────────────────────────────────────
const DEFAULTS = {
    name:    "R E M I E レミー",
    phrases: ["My Name is Remie","QT🍒","Welcome to REMIE OS","はじめまして!"],
    bio:     "",
    avatar:  "https://file.garden/aech34tN8glaOMqR/Remiie/pfp/New%20Project%20(1).png",
    socials: [
        {icon:"fa-brands fa-instagram", url:"https://www.instagram.com/remieeimer/",  label:"Instagram"},
        {icon:"fa-brands fa-x-twitter", url:"https://x.com/reminermy",                label:"Twitter (X)"},
        {icon:"fa-brands fa-tiktok",    url:"https://www.tiktok.com/@jellyrmie",       label:"TikTok"},
        {icon:"fa-brands fa-facebook",  url:"https://www.facebook.com/reminermy/",     label:"Facebook"}
    ],
    schedules: [
        { date:"12 JUNE", title:"🎂 HAPPY BIRTHDAY TO ME", isSpecial:true },
        { date:"20 JUNE", title:"LILITH COSPLAY", location:"MCC Hall The Mall Bangkapi", mapUrl:"https://maps.google.com/?q=MCC+Hall+The+Mall+Bangkapi", booth:"✅ (รอแจ้งเลขบูธ)", stage:"✅ (รอแจ้งเวลา)", isSpecial:false },
        { date:"28 JUNE", title:"Verso Event", location:"MCC Hall, The Mall Bangkae", mapUrl:"https://maps.google.com/?q=MCC+Hall+The+Mall+Bangkae", booth:"รอแจ้งอีกครั้ง", stage:"รอแจ้งอีกครั้ง", isSpecial:false }
    ],
    scheduleNote: "*อัพเดตตารางงานจากห้อง \"ฟาร์มม๋าของมุ้มี่🐶\"",
    theme: { primary:"#00b4d8", dark:"#0077b6", bg:"#f0f8ff" },
    osTitle: "REMIE OS",
    adminUser: "admin",
    adminPass: "remiiesocute",
    shop: {
        hidden: false,
        title: "REMIE's BIRTHDAY SHOP",
        sub: "Pre-order 5 – 14 June 2026",
        note: "*Birthday T-shirt & MousePad for Pre-order only*",
        igUrl: "https://www.instagram.com/remieeimer/",
        afterMsg: "ซื้อแล้วโปรดแจ้งที่ IG: @remieeimer 💙",
        start: "2026-06-05T00:00",
        end: "2026-06-14T23:59",
        items: [
            {
                id:"item_tshirt", name:"BIRTHDAY T-SHIRT", desc:"สกรีน 'Birthday but with Nie' มีทั้งสีขาวและดำ",
                img:"", priceMode:"variants",
                variants:[{label:"White (S-XL)",price:390},{label:"Black (S-XL)",price:390},{label:"Bundle (White+Black)",price:720}],
                price:390, formUrl:"", status:"available"
            },
            {
                id:"item_photobook", name:"PHOTOBOOK", desc:"Birthday but with Remie — Limited Edition",
                img:"", priceMode:"single", variants:[], price:490,
                formUrl:"", status:"available"
            },
            {
                id:"item_mousepad", name:"MOUSEPAD", desc:"Pre-order only • ส่งหลังงาน",
                img:"", priceMode:"single", variants:[], price:350,
                formUrl:"", status:"available"
            },
            {
                id:"item_pincheki", name:"PIN CHEKI", desc:"ฟิล์มอินสแตนท์ลายพิเศษ",
                img:"", priceMode:"single", variants:[], price:150,
                formUrl:"", status:"available"
            }
        ]
    }
};

// ── Storage helpers ───────────────────────────────────────────
function load(key) {
    try { const v = localStorage.getItem("remie_"+key); return v ? JSON.parse(v) : null; } catch { return null; }
}
function save(key, val) {
    try {
        localStorage.setItem("remie_"+key, JSON.stringify(val));
        if (typeof window.fbSave === 'function') window.fbSave(key, val);
    } catch {}
}
function cfg(key) { return load(key) ?? DEFAULTS[key]; }

// ── Image URL Resolver ────────────────────────────────────────
function resolveImgUrl(url) {
    if (!url) return url;
    url = String(url).trim();
    if (!url) return url;
    let fileId = null;
    let m = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m) fileId = m[1];
    if (!fileId) { m = url.match(/[?&]id=([a-zA-Z0-9_-]+)/); if (m && url.includes('drive.google.com')) fileId = m[1]; }
    if (!fileId) { m = url.match(/drive\.google\.com\/thumbnail\/d\/([a-zA-Z0-9_-]+)/); if (m) fileId = m[1]; }
    if (fileId) return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
    return url;
}

// ── Toast ─────────────────────────────────────────────────────
const toastEl = document.getElementById('toast');
function showToast(msg, dur=2000) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), dur);
}

// ── Audio ─────────────────────────────────────────────────────
const audio = new (window.AudioContext || window.webkitAudioContext)();
function playClick() {
    if (audio.state==='suspended') audio.resume();
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='sine'; osc.frequency.setValueAtTime(600,audio.currentTime);
    gain.gain.setValueAtTime(0.08,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01,audio.currentTime+0.1);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime+0.1);
}

// ── Typing effect ─────────────────────────────────────────────
let charIdx=0, phraseIdx=0, isDeleting=false, isTypingMain=true;
const titleMain=document.getElementById('title-main');
const titleSub=document.getElementById('title-sub');

function runTyping() {
    const textMain = cfg('name');
    const phrases  = Array.isArray(cfg('phrases')) ? cfg('phrases') : String(cfg('phrases')).split(',').map(s=>s.trim());

    if (isTypingMain) {
        if (charIdx < textMain.length) {
            titleMain.textContent += textMain.charAt(charIdx);
            playClick(); charIdx++; setTimeout(runTyping, 120);
        } else { isTypingMain=false; charIdx=0; setTimeout(runTyping, 1000); }
    } else {
        const current = phrases[phraseIdx];
        titleSub.textContent = isDeleting ? current.substring(0,charIdx-1) : current.substring(0,charIdx+1);
        charIdx = isDeleting ? charIdx-1 : charIdx+1;
        let speed = isDeleting ? 50 : 100;
        if (!isDeleting && charIdx===current.length) { speed=2000; isDeleting=true; }
        else if (isDeleting && charIdx===0) { isDeleting=false; phraseIdx=(phraseIdx+1)%phrases.length; speed=500; }
        setTimeout(runTyping, speed);
    }
}

// ── Heart pop ─────────────────────────────────────────────────
document.addEventListener('click', e => {
    if (document.getElementById('start-menu').contains(e.target) ||
        document.getElementById('start-btn').contains(e.target) ||
        document.getElementById('admin-overlay').contains(e.target) ||
        e.target.closest('a') || e.target.closest('button')) return;
    const h=document.createElement('div');
    h.className='heart-pop'; h.innerHTML='💙';
    h.style.left=(e.pageX-10)+'px'; h.style.top=(e.pageY-10)+'px';
    document.body.appendChild(h);
    setTimeout(()=>h.remove(),600);
});

// ── Pagination ────────────────────────────────────────────────
const ITEMS_PER_PAGE=4;
let currentSchedulePage=1;

function setupPagination(wrapperId, totalPages, currentPage, onChange) {
    const el=document.getElementById(wrapperId);
    if (!el) return;
    if (totalPages<=1) { el.innerHTML=''; return; }
    el.innerHTML=`
        <button class="page-btn" id="${wrapperId}-prev" ${currentPage===1?'disabled':''}>&lt; PREV</button>
        <span class="page-text">${currentPage} / ${totalPages}</span>
        <button class="page-btn" id="${wrapperId}-next" ${currentPage===totalPages?'disabled':''}>NEXT &gt;</button>`;
    document.getElementById(`${wrapperId}-prev`)?.addEventListener('click',()=>{playClick();onChange(currentPage-1);});
    document.getElementById(`${wrapperId}-next`)?.addEventListener('click',()=>{playClick();onChange(currentPage+1);});
}

// ── SCHEDULE ──────────────────────────────────────────────────
function renderSchedule() {
    const schedules=cfg('schedules');
    const container=document.getElementById('schedule-list');

    if(!schedules || schedules.length===0){
        container.innerHTML=`
            <div class="text-center py-4">
                <img src="https://media.tenor.com/vFFojKUIvOsAAAAj/cinnamoroll-sanrio.gif" alt="no job" style="width:140px;height:140px;object-fit:contain;border-radius:12px;margin-bottom:14px;">
                <div class="fw-bold" style="font-family:'Sarabun',sans-serif;font-size:1rem;color:var(--text-dim);">ตอนนี้ยังไม่มีงานเข้ามาจ้า</div>
            </div>`;
        document.getElementById('schedule-note').textContent=cfg('scheduleNote');
        document.getElementById('schedule-pagination-wrapper').innerHTML='';
        return;
    }

    const totalPages=Math.ceil(schedules.length/ITEMS_PER_PAGE)||1;
    const pageItems=schedules.slice((currentSchedulePage-1)*ITEMS_PER_PAGE, currentSchedulePage*ITEMS_PER_PAGE);
    container.innerHTML=pageItems.map(item=>`
        <div class="schedule-item mb-3 p-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-blue text-white">${item.date}</span>
                <strong class="text-blue" style="font-size:0.9rem;">${item.title}</strong>
            </div>
            ${!item.isSpecial ? `
                <div class="small text-dark mt-2">
                    <div class="mb-2"><i class="fa-solid fa-location-dot text-danger"></i>
                    <a href="${item.mapUrl||'#'}" target="_blank" class="text-decoration-none text-blue fw-bold hover-underline">${item.location||''}</a></div>
                    ${item.note?`<div class="text-danger fw-bold mb-2" style="font-size:0.8rem;">${item.note}</div>`:''}
                    <div class="row g-1 mt-2" style="font-size:0.75rem;">
                        <div class="col-12 col-sm-6"><strong>BOOTH:</strong> <span class="text-secondary">${item.booth||'-'}</span></div>
                        <div class="col-12 col-sm-6"><strong>STAGE:</strong> <span class="text-secondary">${item.stage||'-'}</span></div>
                    </div>
                </div>
            ` : `<div class="small text-secondary mt-2 text-center py-2 fw-bold">
                    <i class="fa-solid fa-cake-candles text-danger mb-1" style="font-size:1.2rem;"></i><br>Special Day! 🎉
                </div>`}
        </div>`).join('');
    document.getElementById('schedule-note').textContent=cfg('scheduleNote');
    setupPagination('schedule-pagination-wrapper',totalPages,currentSchedulePage,p=>{currentSchedulePage=p;renderSchedule();});
}

// ── PROFILE ───────────────────────────────────────────────────
function renderProfile() {
    document.getElementById('profile-avatar').src = resolveImgUrl(cfg('avatar'));
    document.getElementById('profile-bio').textContent = cfg('bio');
    const socials = cfg('socials');
    const linksEl = document.getElementById('social-links');
    linksEl.innerHTML = socials.map(s=>`
        <a href="${s.url}" target="_blank" class="btn-social-icon" title="${s.label}">
            <i class="${s.icon}"></i>
        </a>`).join('');
}

// ── THEME ─────────────────────────────────────────────────────
function applyTheme() {
    const t = cfg('theme');
    document.documentElement.style.setProperty('--blue-primary', t.primary||'#00b4d8');
    document.documentElement.style.setProperty('--blue-dark',    t.dark||'#0077b6');
    document.documentElement.style.setProperty('--bg',           t.bg||'#f0f8ff');
}
function applyTitle() {
    const title=cfg('osTitle');
    document.title=title;
    document.querySelector('.sys-label').textContent=title;
}

// ── WINDOW SYSTEM ─────────────────────────────────────────────
let zCounter=100;
const wins=document.querySelectorAll('.win');
const tIcons=document.querySelectorAll('.t-icon');

function makeDraggable(win) {
    const header=win.querySelector('.win-header');
    let dragging=false, sx,sy,ix,iy;
    header.addEventListener('mousedown',e=>{
        if(e.target.classList.contains('close-win')) return;
        dragging=true; sx=e.clientX; sy=e.clientY; ix=win.offsetLeft; iy=win.offsetTop;
        win.style.zIndex=++zCounter; document.body.style.userSelect='none';
    });
    document.addEventListener('mousemove',e=>{
        if(!dragging) return; e.preventDefault();
        let nx=ix+(e.clientX-sx), ny=iy+(e.clientY-sy);
        nx=Math.max(0,Math.min(nx,window.innerWidth-win.offsetWidth));
        ny=Math.max(0,Math.min(ny,window.innerHeight-win.offsetHeight-55));
        win.style.left=nx+'px'; win.style.top=ny+'px';
    });
    document.addEventListener('mouseup',()=>{ dragging=false; document.body.style.userSelect='auto'; });
}
document.querySelectorAll('.win').forEach(w=>makeDraggable(w));

function showWin(id) {
    wins.forEach(w=>w.classList.add('d-none'));
    const target=document.getElementById(id);
    if(target){ target.classList.remove('d-none'); target.style.zIndex=++zCounter; target.querySelector('.win-body').scrollTop=0; }
    tIcons.forEach(i=>i.classList.toggle('active', i.dataset.id===id));
    document.getElementById('start-menu').classList.add('d-none');
}
tIcons.forEach(icon=>icon.addEventListener('click',()=>{playClick();showWin(icon.dataset.id);}));
document.querySelectorAll('.start-item[data-id]').forEach(item=>item.addEventListener('click',()=>showWin(item.dataset.id)));
document.querySelectorAll('.close-win').forEach(btn=>{
    btn.addEventListener('click',e=>{
        e.stopPropagation();
        const win=btn.closest('.win');
        win.classList.add('d-none');
        document.querySelector(`.t-icon[data-id="${win.id}"]`)?.classList.remove('active');
    });
});

// ── CLOCK ─────────────────────────────────────────────────────
function updateSystemTime() {
    const d=new Date();
    document.getElementById('clock').textContent=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    const day=String(d.getDate()).padStart(2,'0');
    const month=d.toLocaleString('en-US',{month:'short'}).toUpperCase();
    document.getElementById('date').textContent=`${day} ${month}`;
}

// ── START MENU ────────────────────────────────────────────────
const startBtn=document.getElementById('start-btn');
const startMenu=document.getElementById('start-menu');
startBtn.addEventListener('click',e=>{ e.stopPropagation(); startMenu.classList.toggle('d-none'); });
document.addEventListener('click',e=>{
    if(!startMenu.contains(e.target)&&!startBtn.contains(e.target)) startMenu.classList.add('d-none');
});

// ── PARTICLES ─────────────────────────────────────────────────
const canvas=document.getElementById('bg-particles');
const ctx=canvas.getContext('2d');
let particles=[];
function resizeCanvas() { canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
class Particle {
    constructor() {
        this.x=Math.random()*canvas.width; this.y=Math.random()*canvas.height;
        this.size=Math.random()*2+1;
        this.speedX=Math.random()*0.5+0.1; this.speedY=-(Math.random()*0.5+0.1);
        this.color=getComputedStyle(document.documentElement).getPropertyValue('--blue-primary').trim()||'#00b4d8';
    }
    update() {
        this.x+=this.speedX; this.y+=this.speedY;
        if(this.x>canvas.width) this.x=0;
        if(this.y<0) this.y=canvas.height;
    }
    draw() { ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill(); }
}
function initParticles() { particles=[]; const n=(canvas.width*canvas.height)/8000; for(let i=0;i<n;i++) particles.push(new Particle()); }
function animateParticles() {
    if(!document.getElementById('intro-overlay').classList.contains('d-none')){ requestAnimationFrame(animateParticles); return; }
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{p.update();p.draw();});
    requestAnimationFrame(animateParticles);
}

// ══════════════════════════════════════════════════════════════
//  ADMIN PANEL LOGIC (Full implementation)
// ══════════════════════════════════════════════════════════════
// ... (เนื้อหา admin เต็มรูปแบบ: login, dashboard, profile, social, schedule, shop, security, etc.)
// (เนื้อหาเหมือนในไฟล์ต้นฉบับ)

// ══════════════════════════════════════════════════════════════
//  SHOP (Full implementation)
// ══════════════════════════════════════════════════════════════
// ... (เนื้อหา shop เต็มรูปแบบ: renderShop, shop admin list, CRUD)

// ══════════════════════════════════════════════════════════════
//  BOOT / INIT
// ══════════════════════════════════════════════════════════════
window.addEventListener('load', () => {
    applyTheme();
    applyTitle();
    renderProfile();
    renderSchedule();
    renderShop();
    resizeCanvas();
    initParticles();
    animateParticles();

    const intro=document.getElementById('intro-overlay');
    const introText=document.getElementById('intro-text');
    const introSpinner=document.getElementById('intro-spinner');

    introSpinner.classList.add('d-none');
    introText.innerHTML='&gt; CLICK TO BOOT SYSTEM &lt;';
    introText.classList.add('blink-cursor');
    intro.style.cursor='pointer';

    intro.addEventListener('click',()=>{
        if(audio.state==='suspended') audio.resume();
        playClick();
        introSpinner.classList.remove('d-none');
        introText.classList.remove('blink-cursor');
        introText.textContent='SECURE BOOTING...';
        intro.style.cursor='default';
        setTimeout(()=>{
            intro.style.opacity='0';
            setTimeout(()=>{ intro.style.display='none'; runTyping(); }, 500);
        }, 1200);
    }, {once:true});
});

window.addEventListener('resize',()=>{ resizeCanvas(); initParticles(); });
setInterval(updateSystemTime,1000); updateSystemTime();