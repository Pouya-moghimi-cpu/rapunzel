// RAPUNZEL — INTERACTIONS & MOTION

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const welcome = $("#welcome");
const enterBtn = $("#enterBtn");

enterBtn?.addEventListener("click", () => {
    welcome?.classList.add("hide");
    document.body.classList.add("entered");
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Mobile navigation
const menuToggle = $("#menuToggle");
const navLinks = $(".nav-links");

menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks?.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

$$(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks?.classList.remove("active");
        menuToggle?.setAttribute("aria-expanded", "false");
    });
});

// Navbar glass effect
const navbar = $(".navbar");
const updateNavbar = () => navbar?.classList.toggle("scrolled", window.scrollY > 35);
window.addEventListener("scroll", updateNavbar, { passive: true });
updateNavbar();

// Scroll reveal
const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

$$(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 75}ms`;
    revealObserver.observe(element);
});

// Subtle pointer parallax on desktop
const hero = $(".hero");
if (hero && window.matchMedia("(pointer:fine)").matches) {
    hero.addEventListener("pointermove", event => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        hero.style.setProperty("--pointer-x", `${x * 18}px`);
        hero.style.setProperty("--pointer-y", `${y * 18}px`);
        const content = $(".hero-content", hero);
        if (content) content.style.transform = `translate3d(${x * -9}px, ${y * -9}px, 0)`;
    });
    hero.addEventListener("pointerleave", () => {
        const content = $(".hero-content", hero);
        if (content) content.style.transform = "";
    });
}

// Gallery cards: click/tap to flip
$$(".flip-card").forEach(card => {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Flip photo card");
    const flip = () => card.classList.toggle("flipped");
    card.addEventListener("click", flip);
    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            flip();
        }
    });
});

// Timeline memory reveal
$$(".memory-button").forEach(button => {
    button.addEventListener("click", () => {
        const detail = button.nextElementSibling;
        const isOpen = detail?.classList.toggle("show");
        button.textContent = isOpen ? "Close memory −" : "Read memory +";
        button.setAttribute("aria-expanded", String(Boolean(isOpen)));
    });
});

// Time since October 12, 2026 (local browser time)
const startDate = new Date(2026, 9, 12, 0, 0, 0);
const daysEl = $("#daysCounter");
const hoursEl = $("#hours");
const minutesEl = $("#minutes");
const secondsEl = $("#seconds");

function updateCounter() {
    const difference = Math.max(0, Date.now() - startDate.getTime());
    const totalSeconds = Math.floor(difference / 1000);
    if (daysEl) daysEl.textContent = Math.floor(totalSeconds / 86400).toLocaleString("en-US");
    if (hoursEl) hoursEl.textContent = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, "0");
    if (minutesEl) minutesEl.textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    if (secondsEl) secondsEl.textContent = String(totalSeconds % 60).padStart(2, "0");
}
updateCounter();
setInterval(updateCounter, 1000);

// Love letter: click button or envelope, but do not double-toggle from bubbling
const envelope = $("#envelope");
const openLetter = $("#openLetter");

function toggleLetter() {
    const isOpen = envelope?.classList.toggle("open");
    if (openLetter) openLetter.textContent = isOpen ? "Close My Letter ♡" : "Open My Letter ♡";
    envelope?.setAttribute("aria-label", isOpen ? "Close the letter" : "Open the letter");
}
openLetter?.addEventListener("click", toggleLetter);
envelope?.addEventListener("click", toggleLetter);
envelope?.addEventListener("keydown", event => {
    if (event.target === envelope && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        toggleLetter();
    }
});

// Music player — starts only after the visitor presses Play
const audio = $("#mainAudio");
const playMusic = $("#playMusic");
const pauseMusic = $("#pauseMusic");
const musicStatus = $("#musicStatus");
const vinyl = $(".vinyl");
const musicPlayer = $(".music-player");

playMusic?.addEventListener("click", async () => {
    if (!audio) return;
    try {
        await audio.play();
        vinyl?.classList.add("playing");
        musicPlayer?.classList.add("playing");
        if (musicStatus) musicStatus.textContent = "Now playing ♡";
    } catch {
        if (musicStatus) musicStatus.textContent = "Add your song at assets/music/main-music.mp3";
    }
});
pauseMusic?.addEventListener("click", () => {
    audio?.pause();
    vinyl?.classList.remove("playing");
    musicPlayer?.classList.remove("playing");
    if (musicStatus) musicStatus.textContent = "Music paused.";
});
audio?.addEventListener("ended", () => {
    vinyl?.classList.remove("playing");
    musicPlayer?.classList.remove("playing");
    if (musicStatus) musicStatus.textContent = "The melody has ended ♡";
});
audio?.addEventListener("error", () => {
    if (musicStatus) musicStatus.textContent = "Add your song at assets/music/main-music.mp3";
});

// A Sky Full of Wishes — each star reveals a different wish
const wishMessage = $("#wishMessage");
$$(".wish-star").forEach((star, index) => {
    star.addEventListener("click", () => {
        $$(".wish-star").forEach(item => item.classList.remove("selected"));
        star.classList.add("selected");
        const wish = star.dataset.wish;
        if (wishMessage) {
            wishMessage.innerHTML = `<span>✧</span><p>${wish}</p>`;
            wishMessage.classList.remove("wish-pop");
            requestAnimationFrame(() => wishMessage.classList.add("wish-pop"));
        }
        createWishBurst(star);
    });
});

function createWishBurst(origin) {
    const rect = origin.getBoundingClientRect();
    const symbols = ["✦", "✧", "·", "♡"];
    for (let i = 0; i < 12; i++) {
        const particle = document.createElement("span");
        particle.className = "wish-particle";
        particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        particle.style.left = `${rect.left + rect.width / 2}px`;
        particle.style.top = `${rect.top + rect.height / 2}px`;
        particle.style.setProperty("--dx", `${(Math.random() - 0.5) * 150}px`);
        particle.style.setProperty("--dy", `${(Math.random() - 0.5) * 130}px`);
        document.body.appendChild(particle);
        particle.addEventListener("animationend", () => particle.remove(), { once: true });
    }
}

// Floating petals, kept lightweight and disabled for reduced-motion users
const petals = $("#petals");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function createPetal() {
    if (!petals || reduceMotion || document.hidden) return;
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.textContent = Math.random() > 0.5 ? "✧" : "♡";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.fontSize = `${10 + Math.random() * 16}px`;
    petal.style.animationDuration = `${9 + Math.random() * 9}s`;
    petals.appendChild(petal);
    setTimeout(() => petal.remove(), 19000);
}
if (!reduceMotion) setInterval(createPetal, 1400);

// Back to top
const backTop = $("#backTop");
window.addEventListener("scroll", () => {
    backTop?.classList.toggle("show", window.scrollY > 500);
}, { passive: true });
backTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
