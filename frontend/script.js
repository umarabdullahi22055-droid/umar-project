// ==================================================
// MOBILE NAVIGATION
// ==================================================
const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
        navLinks.classList.toggle("active");
    });
}

document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks?.classList.remove("active");
    });
});

// ==================================================
// LIGHT / DARK THEME TOGGLE
// ==================================================
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light" && themeToggle) {
    document.body.classList.add("light-mode");
    themeToggle.textContent = "🌙";
}

themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    const isLight = document.body.classList.contains("light-mode");
    themeToggle.textContent = isLight ? "🌙" : "☀️";
    localStorage.setItem("theme", isLight ? "light" : "dark");
});

// ==================================================
// HERO TYPING EFFECT
// ==================================================
const typingElement = document.getElementById("typingText");
const roles = [
    "Frontend Developer",
    "React & Next.js Specialist",
    "UI/UX Focused Builder"
];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeEffect() {
    if (!typingElement) return;
    const currentRole = roles[roleIndex];

    if (isDeleting) {
        typingElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typingElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
    }

    let speed = isDeleting ? 45 : 90;

    if (!isDeleting && charIndex === currentRole.length) {
        speed = 1800;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        speed = 400;
    }

    setTimeout(typeEffect, speed);
}

typeEffect();

// ==================================================
// PROJECT FILTERING
// ==================================================
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        const filter = button.getAttribute("data-filter");

        projectCards.forEach((card) => {
            const category = card.getAttribute("data-category");
            if (filter === "all" || filter === category) {
                card.classList.remove("hide");
            } else {
                card.classList.add("hide");
            }
        });
    });
});

// ==================================================
// SCROLL REVEAL ANIMATION
// ==================================================
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    },
    { threshold: 0.15 }
);

document.querySelectorAll(".reveal").forEach((el) => {
    revealObserver.observe(el);
});

// ==================================================
// ACTIVE NAV LINK & BACK TO TOP
// ==================================================
const sections = document.querySelectorAll("header, section");
const navItems = document.querySelectorAll(".nav-links a");
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
    if (backToTop) {
        if (window.scrollY > 400) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }
    }

    let current = "";
    sections.forEach((section) => {
        const sectionTop = section.offsetTop - 120;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute("id");
        }
    });

    navItems.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${current}`) {
            link.classList.add("active");
        }
    });
});

backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ==================================================
// PROJECT PREVIEW MODAL
// ==================================================
const modal = document.getElementById("projectModal");
const modalClose = document.getElementById("modalClose");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalTags = document.getElementById("modalTags");
const modalDemo = document.getElementById("modalDemo");
const modalCode = document.getElementById("modalCode");

document.querySelectorAll(".open-modal").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        if (!modal) return;

        modalTitle.textContent = link.dataset.title || "";
        modalDesc.textContent = link.dataset.desc || "";
        modalDemo.href = link.dataset.demo || "#";
        modalCode.href = link.dataset.code || "#";

        modalTags.innerHTML = "";
        (link.dataset.tags || "").split(",").forEach((tag) => {
            const trimmed = tag.trim();
            if (!trimmed) return;
            const span = document.createElement("span");
            span.textContent = trimmed;
            modalTags.appendChild(span);
        });

        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
    });
});

function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

modalClose?.addEventListener("click", closeModal);

modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("open")) {
        closeModal();
    }
});

// ==================================================
// CONTACT FORM (API WITH STATIC MAILTO FALLBACK)
// ==================================================
const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !message) {
            showMessage("Please fill in all fields.", "error");
            return;
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Sending...";
        }
        showMessage("Sending your message...", "success");

        try {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({ name, email, message })
            });

            const contentType = response.headers.get("content-type") || "";
            if (!response.ok || !contentType.includes("application/json")) {
                throw new Error("NO_API");
            }

            const data = await response.json();
            showMessage(data.message || "Message sent successfully!", "success");
            contactForm.reset();
        } catch (error) {
            const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
            window.location.href = `mailto:umarabdullahi22055@gmail.com?subject=${subject}&body=${body}`;
            showMessage(
                "No backend API detected on this host—opened your email app to send to umarabdullahi22055@gmail.com.",
                "success"
            );
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Send Message";
            }
        }
    });
}

function showMessage(message, type) {
    if (!formMessage) return;
    formMessage.textContent = message;
    formMessage.className = "form-message " + type;
}