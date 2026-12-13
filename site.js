const contactForm = document.querySelector(".request");
const telegram = document.querySelector("#tg");
const mail = document.querySelector("#mail");
const telegramUrl = telegram.href;
const mailUrl = mail.href;
let topic = "";

function updateContactLinks() {
    const [name, email, phone, project, brief] = Array.from(
        contactForm.querySelectorAll("input, select, textarea"),
        field => field.value.trim()
    );
    const message = [
        "Здравствуйте! Хочу обсудить проект.",
        topic && "Интересует: " + topic,
        project && "Тип проекта: " + project,
        name && "Имя: " + name,
        email && "Почта: " + email,
        phone && "Телефон: " + phone,
        brief && "О задаче: " + brief
    ].filter(Boolean).join("\n");
    const body = encodeURIComponent(message);
    telegram.href = telegramUrl + "?text=" + body;
    mail.href = mailUrl + "?subject=" + encodeURIComponent("Заявка на проект" + (project ? " · " + project : "")) + "&body=" + body;
}

function selectTopic(value) {
    topic = value;
    updateContactLinks();
}
contactForm.addEventListener("input", updateContactLinks);
telegram.addEventListener("click", updateContactLinks);
mail.addEventListener("click", updateContactLinks);
updateContactLinks();
for (const link of document.querySelectorAll("a[data-project]")) {
    link.addEventListener("click", () => {
        contactForm.querySelector("select").value = link.dataset.project;
        selectTopic(link.closest("article")?.querySelector("h3").textContent || "");
    });
}
contactForm.querySelector("select").addEventListener("change", () => selectTopic(""));
for (const link of document.querySelectorAll('a[href="#contact"]:not(.dialog-contact)')) {
    link.addEventListener("click", () => selectTopic(link.closest("article")?.querySelector("h3").textContent || ""));
}

const filters = document.querySelectorAll(".filters button");
const caseCards = document.querySelectorAll(".case-card");
for (const filter of filters) {
    filter.addEventListener("click", () => {
        for (const option of filters) option.setAttribute("aria-pressed", String(option === filter));
        for (const card of caseCards) {
            card.hidden = filter.dataset.filter !== "all" && filter.dataset.filter !== card.dataset.kind;
        }
    });
}

const dialog = document.querySelector("#detail-dialog");
const gallery = dialog.querySelector(".case-gallery");
const image = gallery.querySelector("img");
const caption = gallery.querySelector(".gallery-caption");
const tabs = gallery.querySelector(".gallery-tabs");
const fullImage = gallery.querySelector(".gallery-original");
const previous = gallery.querySelector(".gallery-prev");
const next = gallery.querySelector(".gallery-next");
let slides = [];
let selected = 0;

function showSlide(index) {
    selected = (index + slides.length) % slides.length;
    const slide = slides[selected];
    image.alt = slide.dataset.alt;
    image.src = slide.dataset.src;
    fullImage.href = slide.dataset.src;
    caption.textContent = slide.textContent + " · " + (selected + 1) + " из " + slides.length;
    Array.from(tabs.children).forEach((tab, position) => {
        tab.setAttribute("aria-pressed", String(position === selected));
    });
}
previous.addEventListener("click", () => showSlide(selected - 1));
next.addEventListener("click", () => showSlide(selected + 1));
dialog.addEventListener("keydown", event => {
    if (gallery.hidden || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    showSlide(selected + (event.key === "ArrowLeft" ? -1 : 1));
});
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
for (const button of document.querySelectorAll(".more, .case-cover")) {
    button.addEventListener("click", () => {
        const card = button.closest("article");
        const content = card.querySelector("template").content;
        dialog.querySelector(".dialog-kind").textContent = card.dataset.kind + (card.matches(".case-card") ? " · концепт" : "");
        dialog.querySelector("h2").textContent = card.querySelector("h3").textContent;
        dialog.querySelector(".dialog-description").textContent = (content.querySelector("p") || content).textContent.trim();
        slides = Array.from(content.querySelectorAll("[data-src]"));
        gallery.hidden = slides.length === 0;
        tabs.replaceChildren(...slides.map((slide, index) => {
            const tab = document.createElement("button");
            tab.type = "button";
            tab.textContent = slide.textContent;
            tab.addEventListener("click", () => showSlide(index));
            return tab;
        }));
        if (slides.length) showSlide(0);
        dialog.showModal();
        dialog.scrollTop = 0;
    });
}
dialog.querySelector(".dialog-contact").addEventListener("click", () => {
    selectTopic(dialog.querySelector("h2").textContent);
    dialog.close();
});

const header = document.querySelector("header");
const menu = document.querySelector(".menu");
function toggleMenu(open) {
    header.classList.toggle("expanded", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    menu.textContent = open ? "×" : "☰";
}
menu.addEventListener("click", () => toggleMenu(!header.classList.contains("expanded")));
header.querySelector("nav").addEventListener("click", event => {
    if (event.target.closest("a")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("expanded")) {
        toggleMenu(false);
        menu.focus();
    }
});
document.addEventListener("click", event => {
    if (!header.contains(event.target) && header.classList.contains("expanded")) toggleMenu(false);
});
window.matchMedia("(min-width: 1091px)").addEventListener("change", event => {
    if (event.matches) toggleMenu(false);
});
function updateHeader() {
    header.classList.toggle("stuck", window.scrollY > 45);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const ring = document.createElement("i");
ring.setAttribute("aria-hidden", "true");
const letters = Array.from("ОБСУДИТЬ ПРОЕКТ • НАПИСАТЬ • ");
letters.forEach((letter, index) => {
    const glyph = document.createElement("u");
    glyph.textContent = letter;
    glyph.style.transform = "rotate(" + 360 * index / letters.length + "deg)";
    ring.append(glyph);
});
document.querySelector(".seal").append(ring);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
        const counts = new Map();
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const element = entry.target;
            const group = element.parentElement;
            const position = counts.get(group) || 0;
            counts.set(group, position + 1);
            element.style.setProperty("--delay", Math.min(position, 3) * 100 + "ms");
            element.classList.add("reveal");
            observer.unobserve(element);
        }
    });
    const targets = "section:not(.hero) > :is(small,h2,details), .cards article, .feature, .about-grid > *, .request, .contact-info";
    for (const element of document.querySelectorAll(targets)) observer.observe(element);
}
