"use strict";
const $ = (id) => document.getElementById(id);

/* ========== 1. Light protection (right-click / shortcuts) ========== */
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    const devtools = (e.ctrlKey && e.shiftKey && "ijc".includes(k)) || (e.metaKey && e.altKey && "ijc".includes(k));
    const source = (e.ctrlKey || e.metaKey) && k === "u";
    if (e.key === "F12" || devtools || source) { e.preventDefault(); playBeep(200, 0.3, 0.5); }
    if (e.key === "Escape") { closeSidebar(); closeModal($("donate-modal")); closeDropdown(); }
});

/* ========== 1b. Console banner + DevTools trap (restored) ========== */
const DEVTOOLS_TRAP = true; // ตั้งเป็น false ตอนจะแก้โค้ดเอง (บน localhost ไม่ทำงานอยู่แล้ว)
setTimeout(() => {
    console.clear();
    console.log("%c🛑 ACCESS DENIED!", "color:#ff004c;font-size:50px;font-weight:bold;text-shadow:2px 2px 0 #000;font-family:sans-serif;");
    console.log("%cSECURITY PROTOCOL INITIATED. YOUR ATTEMPT HAS BEEN LOGGED.", "color:#00ffcc;font-size:16px;font-family:monospace;");
}, 1000);

if (DEVTOOLS_TRAP && !["localhost", "127.0.0.1", ""].includes(location.hostname)) {
    let hits = 0;
    setInterval(() => {
        const t = performance.now();
        debugger;
        hits = performance.now() - t > 150 ? hits + 1 : 0; // ต้องค้างติดกัน 2 รอบ กันเครื่องกระตุกโดนล็อกผิด
        if (hits >= 2) {
            document.body.innerHTML = "<div style='background:#000;color:red;height:100vh;display:flex;justify-content:center;align-items:center;font-family:monospace;font-size:24px'>SECURITY BREACH DETECTED. SYSTEM LOCKED.</div>";
            location.replace("https://file.garden/aech34tN8glaOMqR/get-rekt-lil-bitch/RICK");
        }
    }, 1000);
}

/* ========== 2. Audio (created on first use, so no browser warning) ========== */
let audioCtx;
function playBeep(freq = 600, duration = 0.05, vol = 0.1) {
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), t = audioCtx.currentTime;
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.02);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + duration + 0.03);
    } catch (_) {}
}

/* ========== 3. Toasts ========== */
function showSystemToast(message, isError = false) {
    const stack = $("toast-stack");
    const toast = document.createElement("div");
    toast.className = "pixel-toast" + (isError ? " err" : "");
    toast.textContent = `[ SYSTEM ]: ${message}`;
    stack.appendChild(toast);
    while (stack.children.length > 3) stack.firstChild.remove();
    setTimeout(() => { toast.classList.add("out"); setTimeout(() => toast.remove(), 300); }, 3500);
}

/* ========== 4. Clock (Thailand) ========== */
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Bangkok", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", day: "2-digit", month: "2-digit", year: "numeric" });
function updateClock() {
    const now = new Date();
    $("th-clock").textContent = `[ TIME: ${timeFmt.format(now).replace(/^24/, "00")} ]`;
    $("th-date").textContent = `[ DATE: ${dateFmt.format(now)} ]`;
}

/* ========== 5. Intro ========== */
let enterShown = false;
function showEnter(ok) {
    if (enterShown) return;
    enterShown = true;
    const status = $("api-status");
    status.textContent = ok ? "> AUDIO_SERVER_CONNECTED" : "> AUDIO_SERVER_SLOW... CONTINUING";
    status.classList.replace("text-warning", ok ? "text-success" : "text-warning");
    $("enter-btn").hidden = false;
    playBeep(800, 0.2);
}

async function initSystem() {
    $("device-display").textContent = navigator.platform + " [" + navigator.userAgent.substring(0, 15) + "...]";
    loadYouTubeIframeAPI();
    setTimeout(() => showEnter(false), 6000); // never leave the user stuck if YouTube is blocked

    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch("https://api.ipify.org?format=json", { signal: ctrl.signal });
        clearTimeout(timer);
        const { ip } = await res.json();
        const parts = ip.split(".");
        $("ip-display").textContent = parts.length === 4 ? `${parts[0]}.${parts[1]}.***.***` : ip.substring(0, 8) + ":***:***";
    } catch (_) {
        $("ip-display").textContent = "192.168.***.***";
    }
}
window.addEventListener("load", initSystem);

/* ========== 6. YouTube player ========== */
let player, isPlayerReady = false, progressTimer, dragging = false;
const DEFAULT_LIST = "PL8HWkXHyCIuhVW-4-OGDhAusZAuPvQvtQ";

function loadYouTubeIframeAPI() {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("yt-player", {
        height: "0", width: "0",
        playerVars: { listType: "playlist", list: DEFAULT_LIST, autoplay: 0, controls: 0, disablekb: 1, playsinline: 1, rel: 0 },
        events: { onReady: onPlayerReady, onStateChange: onPlayerStateChange, onError: () => { try { player.nextVideo(); } catch (_) {} } }
    });
};

function onPlayerReady() {
    isPlayerReady = true;
    player.setVolume($("volume-slider").value);
    showEnter(true);
}

const formatTime = (s) => {
    if (!s || !isFinite(s)) return "0:00";
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

function onPlayerStateChange(event) {
    const icon = document.querySelector("#play-btn i");
    const bar = $("progress-bar");
    $("music-player-container").classList.toggle("playing", event.data === YT.PlayerState.PLAYING);
    clearInterval(progressTimer);

    if (event.data === YT.PlayerState.PLAYING) {
        icon.className = "fas fa-pause";
        const data = player.getVideoData();
        if (data && data.title) $("song-title").textContent = data.title;
        player.setVolume($("volume-slider").value);
        const dur = player.getDuration();
        bar.max = dur; $("total-time").textContent = formatTime(dur);
        progressTimer = setInterval(() => {
            if (dragging) return;
            const t = player.getCurrentTime();
            bar.value = t; $("current-time").textContent = formatTime(t);
        }, 500);
    } else if (event.data === YT.PlayerState.PAUSED) {
        icon.className = "fas fa-play";
        $("song-title").textContent = "[ PAUSED ]";
    }
}

$("play-btn").addEventListener("click", () => {
    if (!isPlayerReady) return;
    player.getPlayerState() === YT.PlayerState.PLAYING ? player.pauseVideo() : player.playVideo();
});
$("next-btn").addEventListener("click", () => isPlayerReady && player.nextVideo());
$("prev-btn").addEventListener("click", () => isPlayerReady && player.previousVideo());
$("volume-slider").addEventListener("input", (e) => isPlayerReady && player.setVolume(e.target.value));

const progressBar = $("progress-bar");
["pointerdown", "touchstart"].forEach((ev) => progressBar.addEventListener(ev, () => (dragging = true), { passive: true }));
progressBar.addEventListener("input", (e) => ($("current-time").textContent = formatTime(e.target.value)));
progressBar.addEventListener("change", (e) => {
    dragging = false;
    if (isPlayerReady) player.seekTo(parseFloat(e.target.value), true);
});

/* ========== 7. Playlist dropdown (5 minute cooldown kept) ========== */
const COOLDOWN = 5 * 60 * 1000;
let lastPlaylistChange = 0;
const dropdownHeader = $("dropdown-header"), dropdownList = $("dropdown-list");

function closeDropdown() { dropdownList.classList.remove("open"); dropdownHeader.classList.remove("open"); }

dropdownHeader.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dropdownList.classList.toggle("open");
    dropdownHeader.classList.toggle("open", open);
    playBeep(900, 0.05);
});
document.addEventListener("click", (e) => { if (!e.target.closest(".custom-dropdown")) closeDropdown(); });

dropdownList.querySelectorAll(".dropdown-item").forEach((item) => {
    item.addEventListener("click", () => {
        const now = Date.now(), diff = now - lastPlaylistChange;
        closeDropdown();
        if (diff < COOLDOWN) {
            const s = Math.ceil((COOLDOWN - diff) / 1000);
            showSystemToast(`ACCESS DENIED! COOLDOWN ACTIVE: ${Math.floor(s / 60)}m ${s % 60}s REMAINING`, true);
            return;
        }
        if (!isPlayerReady) return;
        const name = item.textContent;
        $("selected-playlist-text").textContent = name;
        lastPlaylistChange = now;
        player.setShuffle(false);
        player.loadPlaylist({ list: item.dataset.value.trim(), listType: "playlist", index: 0 });
        showSystemToast(`PLAYLIST LOADED: ${name}`);
        playBeep(1200, 0.1, 0.2);
    });
});

/* ========== 8. Enter system ========== */
function typeName() {
    const el = $("main-name"), name = "FLUKKIEBOYY";
    el.textContent = "";
    let i = 0;
    (function step() {
        if (i >= name.length) return;
        el.textContent += name[i++];
        playBeep(700, 0.02);
        setTimeout(step, 150);
    })();
}

function greetingCycle() {
    const list = ["สวัสดีคนแปลกหน้า", "ยินดีที่ได้รู้จัก", "SYSTEM CONNECTED"], el = $("greeting-text");
    let i = 0;
    el.textContent = list[0];
    setInterval(() => {
        el.style.opacity = 0;
        setTimeout(() => { i = (i + 1) % list.length; el.textContent = list[i]; el.style.opacity = 1; }, 500);
    }, 4000);
}

$("enter-btn").addEventListener("click", () => {
    playBeep(1200, 0.3, 0.2);
    $("intro-screen").classList.add("is-hidden");
    const main = $("main-screen");
    main.classList.remove("is-hidden");
    main.classList.add("live");
    document.body.classList.add("in-main");

    const video = $("bg-video");
    video.classList.add("on"); $("video-overlay").classList.add("on");
    video.play().catch(() => {});

    typeName(); greetingCycle();
    updateClock(); setInterval(updateClock, 1000);

    if (isPlayerReady) {
        player.setShuffle(false);
        player.playVideo();
        showSystemToast("INITIALIZING AUDIO STREAM...");
    }
});

// Save battery / bandwidth when the tab is hidden
document.addEventListener("visibilitychange", () => {
    const v = $("bg-video");
    document.hidden ? v.pause() : $("main-screen").classList.contains("live") && v.play().catch(() => {});
});

/* ========== 9. Discord copy ========== */
$("discord-btn").addEventListener("click", async () => {
    const name = "morichyy";
    try { await navigator.clipboard.writeText(name); }
    catch (_) {
        const ta = Object.assign(document.createElement("textarea"), { value: name });
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (__) {}
        ta.remove();
    }
    playBeep(900, 0.1);
    const toast = $("copy-toast");
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("show"), 2500);
});

/* ========== 10. Modals + Donate ========== */
function openModal(m) { m.classList.add("open"); playBeep(800, 0.1); }
function closeModal(m) { if (m.classList.contains("open")) { m.classList.remove("open"); playBeep(600, 0.1); } }

const donateModal = $("donate-modal"), submitDonate = $("submit-donate"), slipFile = $("slip-file");
$("donate-btn").addEventListener("click", () => openModal(donateModal));
$("close-donate").addEventListener("click", () => closeModal(donateModal));
donateModal.addEventListener("click", (e) => { if (e.target === donateModal) closeModal(donateModal); });

function resetSubmit() { submitDonate.textContent = "SUBMIT_SLIP"; submitDonate.disabled = false; }

submitDonate.addEventListener("click", () => {
    const file = slipFile.files[0];
    if (!file) return showSystemToast("ERROR: PLEASE UPLOAD A SLIP FIRST", true);
    if (!file.type.startsWith("image/")) return showSystemToast("ERROR: INVALID FILE TYPE", true);

    submitDonate.textContent = "SCANNING SLIP...";
    submitDonate.disabled = true;
    playBeep(1000, 0.2);

    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
        URL.revokeObjectURL(url);
        if (img.height / img.width < 1.3) {
            playBeep(300, 0.5, 0.2);
            showSystemToast("WARNING: INVALID SLIP DIMENSIONS DETECTED!", true);
            return resetSubmit();
        }
        setTimeout(() => {
            playBeep(1500, 0.3, 0.2);
            showSystemToast("SLIP VERIFIED & ACCEPTED. THANK YOU!");
            setTimeout(() => { closeModal(donateModal); resetSubmit(); slipFile.value = ""; }, 2000);
        }, 1500);
    };
    img.onerror = () => { URL.revokeObjectURL(url); showSystemToast("ERROR: INVALID FILE TYPE", true); resetSubmit(); };
    img.src = url;
});

/* ========== 11. Sidebar ========== */
const sidebar = $("system-sidebar"), backdrop = $("sidebar-backdrop");
function openSidebar() {
    sidebar.classList.add("open"); backdrop.classList.add("open"); sidebar.setAttribute("aria-hidden", "false");
    playBeep(800, 0.1);
}
function closeSidebar() {
    if (!sidebar.classList.contains("open")) return;
    sidebar.classList.remove("open"); backdrop.classList.remove("open"); sidebar.setAttribute("aria-hidden", "true");
    playBeep(600, 0.1);
}
$("system-menu-btn").addEventListener("click", openSidebar);
$("close-sidebar").addEventListener("click", closeSidebar);
backdrop.addEventListener("click", closeSidebar);

$("menu-portfolio").addEventListener("click", function () {
    this.classList.toggle("open");
    $("archive-submenu").classList.toggle("open");
    playBeep(850, 0.05);
});

$("qt-cherry-folder-btn").addEventListener("click", function (e) {
    e.stopPropagation();
    const open = $("qt-cherry-content").classList.toggle("open");
    this.querySelector("i").className = open ? "fas fa-folder-open" : "fas fa-folder";
    playBeep(800, 0.05);
});

/* ========== 12. Extras ========== */
const DISCORD_WEBHOOK_URL = "";

// Enter key = login on the intro screen
document.addEventListener("keydown", (e) => {
    const btn = $("enter-btn");
    if (e.key === "Enter" && !btn.hidden && !$("intro-screen").classList.contains("is-hidden")) btn.click();
});

// Remember volume
try { const v = localStorage.getItem("vol"); if (v !== null) $("volume-slider").value = v; } catch (_) {}
$("volume-slider").addEventListener("input", (e) => { try { localStorage.setItem("vol", e.target.value); } catch (_) {} });
