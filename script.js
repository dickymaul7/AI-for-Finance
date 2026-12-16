(function () {
  "use strict";

  const WA_NUMBER = "6285890026598"; // 0858 9002 6598 (Ateta)

  // 1. Mobile Navigation Toggle
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Interactive WhatsApp Consultation Form
  const consultForm = document.getElementById("waConsultForm");
  const formError = document.getElementById("formError");

  if (consultForm) {
    consultForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const fullName = document.getElementById("fullName").value.trim();
      const company = document.getElementById("company").value.trim();
      const role = document.getElementById("role").value.trim();
      const regType = document.getElementById("regType").value;
      const notes = document.getElementById("notes").value.trim();

      const selectedTopics = Array.from(
        consultForm.querySelectorAll('input[name="topics"]:checked')
      ).map(function (cb) {
        return cb.value;
      });

      if (!fullName) {
        if (formError) {
          formError.textContent = "Mohon isi Nama Lengkap Anda terlebih dahulu sebelum melanjutkan ke WhatsApp.";
        }
        document.getElementById("fullName").focus();
        return;
      }

      if (formError) {
        formError.textContent = "";
      }

      const lines = [
        "Halo Ateta, saya ingin konsultasi & mendapatkan informasi lebih lanjut terkait program *AI for Finance* (Finance Signature Series — Proxsis Academy × ICFI, 29–30 Januari 2027).",
        "",
        "*Data Calon Peserta:*",
        `• Nama: ${fullName}`
      ];

      if (company) lines.push(`• Perusahaan/Instansi: ${company}`);
      if (role) lines.push(`• Jabatan/Divisi: ${role}`);
      lines.push(`• Rencana Keikutsertaan: ${regType}`);

      if (selectedTopics.length > 0) {
        lines.push(`• Topik Konsultasi: ${selectedTopics.join(", ")}`);
      }

      if (notes) {
        lines.push(`• Catatan/Pertanyaan: ${notes}`);
      }

      lines.push("", "Mohon dibantu informasi detailnya. Terima kasih!");

      const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      if (window.fbq) fbq('track', 'Contact', {content_name: 'AI for Finance'});
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  // 3. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;

    btn.addEventListener("click", function () {
      const isOpen = item.classList.contains("open");
      faqItems.forEach(function (other) {
        other.classList.remove("open");
        const otherBtn = other.querySelector(".faq-question");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 4. Poster Lightbox Modal
  const openPosterBtn = document.getElementById("openPosterModal");
  const posterModal = document.getElementById("posterModal");
  const closePosterBtn = document.getElementById("closePosterModal");

  function openModal() {
    if (!posterModal) return;
    posterModal.classList.add("active");
    posterModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!posterModal) return;
    posterModal.classList.remove("active");
    posterModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (openPosterBtn) {
    openPosterBtn.addEventListener("click", openModal);
    openPosterBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal();
      }
    });
  }

  if (closePosterBtn) {
    closePosterBtn.addEventListener("click", closeModal);
  }

  if (posterModal) {
    posterModal.addEventListener("click", function (e) {
      if (e.target === posterModal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && posterModal && posterModal.classList.contains("active")) {
      closeModal();
    }
  });
})();
