(function () {
  "use strict";

  const WA_NUMBER = "6285890026598"; // 0858 9002 6598 (Ateta)

  // Tempelkan URL Web App dari Google Apps Script di bawah ini
  // Contoh: "https://script.google.com/macros/s/AKfycbx.../exec"
  // Lihat file `google-apps-script.gs` untuk panduan setup 2 menit.
  const GOOGLE_SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbwGnyjnQUN39SeLgv7L7vVYZ2NmniYpDbVe_wiHsnPhfqTKnkv4xVOswVZAUCNeFTTC/exec";

  // Deteksi & simpan asal iklan (A, B, C, D atau parameter UTM) sejak halaman dibuka
  function captureAdSource() {
    const storageKey = "aiff_ad_source";
    try {
      const params = new URLSearchParams(window.location.search);
      const directAd =
        params.get("ad") ||
        params.get("iklan") ||
        params.get("variant") ||
        params.get("utm_content") ||
        params.get("utm_ad") ||
        params.get("ref");
      const utmSource = params.get("utm_source");
      const utmCampaign = params.get("utm_campaign");

      let detected = "";
      if (directAd) {
        detected = directAd.trim();
        if (utmCampaign && !detected.toLowerCase().includes(utmCampaign.trim().toLowerCase())) {
          detected += ` (${utmCampaign.trim()})`;
        }
      } else if (utmSource || utmCampaign) {
        detected = [utmSource, utmCampaign].filter(Boolean).join(" / ");
      }

      if (detected) {
        sessionStorage.setItem(storageKey, detected);
        return detected;
      }

      return sessionStorage.getItem(storageKey) || "Direct / Organik";
    } catch (_) {
      return "Direct / Organik";
    }
  }

  function formatTimestampWIB(date) {
    try {
      return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(date) + " WIB";
    } catch (_) {
      return date.toISOString();
    }
  }

  function sendLeadToGoogleSheets(payload) {
    if (!GOOGLE_SHEETS_WEBHOOK_URL) return;

    const params = new URLSearchParams();
    Object.keys(payload).forEach(function (key) {
      params.append(key, payload[key] || "");
    });

    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([params.toString()], {
          type: "application/x-www-form-urlencoded;charset=UTF-8"
        });
        const queued = navigator.sendBeacon(GOOGLE_SHEETS_WEBHOOK_URL, blob);
        if (queued) return;
      }
    } catch (_) {
      // Lanjut ke fallback fetch di bawah
    }

    try {
      fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: params.toString()
      }).catch(function () {});
    } catch (_) {
      // Jangan menghambat redirect ke WhatsApp
    }
  }

  // Simpan parameter asal iklan segera saat halaman dimuat
  const initialAdSource = captureAdSource();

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
  const formSuccess = document.getElementById("formSuccess");

  if (consultForm) {
    consultForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const fullName = document.getElementById("fullName").value.trim();
      const whatsapp = document.getElementById("whatsapp").value.trim();
      const email = document.getElementById("email").value.trim();
      const company = document.getElementById("company").value.trim();
      const role = document.getElementById("role").value.trim();
      const regType = document.getElementById("regType").value;
      const notes = document.getElementById("notes").value.trim();

      const selectedTopics = Array.from(
        consultForm.querySelectorAll('input[name="topics"]:checked')
      ).map(function (cb) {
        return cb.value;
      });

      if (formSuccess) formSuccess.textContent = "";

      if (!fullName) {
        if (formError) {
          formError.textContent = "Mohon isi Nama Lengkap Anda terlebih dahulu sebelum melanjutkan ke WhatsApp.";
        }
        document.getElementById("fullName").focus();
        return;
      }

      if (!whatsapp && !email) {
        if (formError) {
          formError.textContent = "Mohon isi minimal Nomor WhatsApp atau Email Anda agar tim kami dapat menghubungi Anda.";
        }
        document.getElementById("whatsapp").focus();
        return;
      }

      if (whatsapp) {
        const digitsOnly = whatsapp.replace(/\D/g, "");
        if (digitsOnly.length < 8) {
          if (formError) {
            formError.textContent = "Nomor WhatsApp tampak terlalu pendek. Mohon periksa kembali nomor Anda.";
          }
          document.getElementById("whatsapp").focus();
          return;
        }
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formError) {
          formError.textContent = "Format email belum valid. Mohon periksa kembali alamat email Anda.";
        }
        document.getElementById("email").focus();
        return;
      }

      if (formError) {
        formError.textContent = "";
      }

      const adSource = captureAdSource() || initialAdSource;
      const topicsText = selectedTopics.join(", ");

      // 1) Simpan data ke Google Sheets SEBELUM membuka WhatsApp
      sendLeadToGoogleSheets({
        waktu: formatTimestampWIB(new Date()),
        nama: fullName,
        whatsapp: whatsapp,
        email: email,
        perusahaan: company,
        jabatan: role,
        jenis_pendaftaran: regType,
        topik: topicsText,
        catatan: notes,
        asal_iklan: adSource,
        url_halaman: window.location.href
      });

      // 2) Susun pesan WhatsApp untuk Ateta
      const lines = [
        "Halo Ateta, saya ingin konsultasi & mendapatkan informasi lebih lanjut terkait program *AI for Finance* (Finance Signature Series — Proxsis Academy × ICFI, 29–30 Januari 2027).",
        "",
        "*Data Calon Peserta:*",
        `• Nama: ${fullName}`
      ];

      if (whatsapp) lines.push(`• WhatsApp: ${whatsapp}`);
      if (email) lines.push(`• Email: ${email}`);
      if (company) lines.push(`• Perusahaan/Instansi: ${company}`);
      if (role) lines.push(`• Jabatan/Divisi: ${role}`);
      lines.push(`• Rencana Keikutsertaan: ${regType}`);

      if (selectedTopics.length > 0) {
        lines.push(`• Topik Konsultasi: ${topicsText}`);
      }

      if (notes) {
        lines.push(`• Catatan/Pertanyaan: ${notes}`);
      }

      lines.push("", "Mohon dibantu informasi detailnya. Terima kasih!");

      const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;

      if (window.fbq) fbq("track", "Contact", { content_name: "AI for Finance" });

      if (formSuccess) {
        formSuccess.textContent = "Data Anda telah tercatat. Membuka WhatsApp Ateta...";
      }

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
