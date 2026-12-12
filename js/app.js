/**
 * CREARTS · Virtual Business Card Interactions
 * Handles: Portfolio tabs, Web Share API, Share & QR Modal,
 * Clipboard copy, vCard (.vcf) contact download, and QR PNG export.
 */

(() => {
  'use strict';

  const CREARTS = {
    name: 'CREARTS',
    tagline: 'Imaginación + Impresión 3D + Ambientes Pro',
    description:
      'Figuras personalizadas pintadas a mano, piezas de colección, tarjetas con NFC y souvenirs a medida.',
    phoneDisplay: '302 324 0333',
    phoneRaw: '3023240333',
    phoneIntl: '+573023240333',
    whatsappBase: 'https://wa.me/573023240333',
    instagramHandle: '@arte.crearts',
    instagramUrl: 'https://www.instagram.com/arte.crearts?cnvx=MXdlaHdtZnl3amgyNw==',
    brandDark: '#0f474b',
    brandAccent: '#38b6ff',
  };

  const SERVICES = {
    personalizadas: {
      eyebrow: '01 · Personas & Mascotas',
      title: 'Piezas Personalizadas',
      description:
        'Transformamos fotografías de personas, parejas, familias y mascotas en piezas físicas impresas en 3D y pintadas a mano.',
      chips: ['Estilo Hirono', 'Estilo Chibi', 'Estilo Funko', 'Estilo Real'],
      whatsappMessage:
        'Hola Crearts, quiero cotizar una pieza personalizada en 3D (personas o mascotas).',
    },
    culturapop: {
      eyebrow: '02 · Coleccionismo',
      title: 'Cultura Pop',
      description:
        'Piezas de exhibición inspiradas en cine, anime y videojuegos, con acabados metálicos, texturizados y modelado bajo pedido.',
      chips: ['Stitch', 'The Mandalorian', 'Halo', 'Hello Kitty', 'Bajo pedido'],
      whatsappMessage:
        'Hola Crearts, me interesa cotizar una figura de colección de Cultura Pop en 3D.',
    },
    corporativo: {
      eyebrow: '03 · Regalos Corporativos',
      title: 'Identidad de Marca & NFC',
      description:
        'Tarjetas empresariales rígidas con relieve 3D y chip NFC integrado, llaveros con QR y souvenirs corporativos a medida.',
      chips: ['Tarjetas NFC 3D', 'Llaveros & Souvenirs', 'Portalápices', 'Lotes a medida'],
      whatsappMessage:
        'Hola Crearts, quiero cotizar tarjetas con NFC o regalos corporativos para mi marca.',
    },
  };

  // DOM References
  const serviceTabs = document.querySelectorAll('.service-tab');
  const servicePanel = document.getElementById('servicePanel');
  const saveContactBtn = document.getElementById('saveContactBtn');
  const copyPhoneBtn = document.getElementById('copyPhoneBtn');

  const shareModal = document.getElementById('shareModal');
  const openShareBtns = document.querySelectorAll('[data-open-share]');
  const openQrBtns = document.querySelectorAll('[data-open-qr]');
  const closeShareModalBtn = document.getElementById('closeShareModal');

  const nativeShareBtn = document.getElementById('nativeShareBtn');
  const shareWhatsappBtn = document.getElementById('shareWhatsappBtn');
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const copyIgBtn = document.getElementById('copyIgBtn');
  const downloadQrBtn = document.getElementById('downloadQrBtn');

  const qrModeBtns = document.querySelectorAll('.qr-mode-btn');
  const qrCanvas = document.getElementById('qrCanvas');
  const qrCaption = document.getElementById('qrCaption');

  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toastText');

  let toastTimer = null;
  const isLocalOrigin =
    window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  let activeQrMode = isLocalOrigin ? 'instagram' : 'card';

  // ---------------------------------------------------------------------------
  // Toast Feedback
  // ---------------------------------------------------------------------------
  function showToast(message) {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.classList.remove('toast-hidden');
    toastEl.classList.add('toast-visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('toast-visible');
      toastEl.classList.add('toast-hidden');
    }, 2600);
  }

  // ---------------------------------------------------------------------------
  // Clipboard Utility with Fallback
  // ---------------------------------------------------------------------------
  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(successMsg);
    } catch {
      showToast('No se pudo copiar automáticamente');
    }
  }

  // ---------------------------------------------------------------------------
  // Service Category Tabs
  // ---------------------------------------------------------------------------
  function renderService(key) {
    const item = SERVICES[key];
    if (!item || !servicePanel) return;

    const waUrl = `${CREARTS.whatsappBase}?text=${encodeURIComponent(item.whatsappMessage)}`;
    const chipsHtml = item.chips.map((c) => `<span class="chip">${c}</span>`).join('');

    servicePanel.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div>
          <span class="text-[10px] font-bold tracking-[0.16em] uppercase text-crearts-sky">${item.eyebrow}</span>
          <h3 class="font-display text-base font-bold text-crearts-primary mt-0.5">${item.title}</h3>
        </div>
      </div>
      <p class="mt-1.5 text-xs leading-relaxed text-slate-600">${item.description}</p>
      <div class="mt-3 flex flex-wrap gap-1.5">${chipsHtml}</div>
      <a
        href="${waUrl}"
        target="_blank"
        rel="noopener noreferrer"
        class="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-crearts-primary hover:text-crearts-emerald transition-colors"
      >
        Cotizar esta línea por WhatsApp
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </a>
    `;
  }

  serviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      serviceTabs.forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle('active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
      });
      renderService(target);
    });
  });

  // ---------------------------------------------------------------------------
  // Share URL & Message Builders
  // ---------------------------------------------------------------------------
  function getShareUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.href;
    }
    return CREARTS.instagramUrl;
  }

  function getShareText() {
    const shareUrl = getShareUrl();
    const lines = [
      `✨ *${CREARTS.name}* · ${CREARTS.tagline}`,
      CREARTS.description,
      '',
      `📱 WhatsApp: ${CREARTS.phoneDisplay}`,
      `📸 Instagram: ${CREARTS.instagramUrl}`,
    ];
    if (shareUrl !== CREARTS.instagramUrl) {
      lines.push(`🪪 Tarjeta Virtual: ${shareUrl}`);
    }
    return lines.join('\n');
  }

  // ---------------------------------------------------------------------------
  // QR Code Rendering (Styled with Crearts Brand Green)
  // ---------------------------------------------------------------------------
  function getQrPayload(mode) {
    if (mode === 'instagram') {
      return {
        data: CREARTS.instagramUrl,
        caption: 'Escanea para ir directo a @arte.crearts en Instagram',
        filename: 'Crearts-QR-Instagram.png',
      };
    }
    if (mode === 'whatsapp') {
      return {
        data: `${CREARTS.whatsappBase}?text=${encodeURIComponent('Hola Crearts, escanée tu código QR y quiero cotizar una pieza en 3D.')}`,
        caption: 'Escanea para iniciar chat en WhatsApp (+57 302 324 0333)',
        filename: 'Crearts-QR-WhatsApp.png',
      };
    }
    return {
      data: getShareUrl(),
      caption: isLocalOrigin
        ? 'Tarjeta local: al publicarla en tu dominio, este QR abrirá tu enlace web'
        : 'Escanea para abrir la tarjeta virtual de Crearts',
      filename: 'Crearts-QR-Tarjeta.png',
    };
  }

  function drawQrCode(mode) {
    activeQrMode = mode;
    const payload = getQrPayload(mode);

    qrModeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.qrMode === mode);
    });

    if (qrCaption) {
      qrCaption.textContent = payload.caption;
    }

    if (!qrCanvas) return;
    const ctx = qrCanvas.getContext('2d');
    const size = 188;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    qrCanvas.width = size * dpr;
    qrCanvas.height = size * dpr;
    qrCanvas.style.width = `${size}px`;
    qrCanvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    if (typeof window.qrcode !== 'function') {
      ctx.fillStyle = CREARTS.brandDark;
      ctx.font = '600 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('QR disponible con conexión', size / 2, size / 2);
      return;
    }

    const qr = window.qrcode(0, 'M');
    qr.addData(payload.data);
    qr.make();

    const count = qr.getModuleCount();
    const quietZone = 8;
    const cell = (size - quietZone * 2) / count;

    ctx.fillStyle = CREARTS.brandDark;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          const x = quietZone + c * cell;
          const y = quietZone + r * cell;
          ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  qrModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      drawQrCode(btn.dataset.qrMode);
    });
  });

  // ---------------------------------------------------------------------------
  // Share Modal Controls
  // ---------------------------------------------------------------------------
  function openShareModal(preferredQrMode) {
    if (!shareModal) return;
    drawQrCode(preferredQrMode || activeQrMode);
    shareModal.classList.remove('hidden');
    requestAnimationFrame(() => {
      shareModal.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeShareModal() {
    if (!shareModal) return;
    shareModal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!shareModal.classList.contains('is-open')) {
        shareModal.classList.add('hidden');
      }
    }, 240);
  }

  openShareBtns.forEach((btn) => {
    btn.addEventListener('click', () => openShareModal());
  });

  openQrBtns.forEach((btn) => {
    btn.addEventListener('click', () => openShareModal(activeQrMode));
  });

  closeShareModalBtn?.addEventListener('click', closeShareModal);

  shareModal?.addEventListener('click', (e) => {
    if (e.target === shareModal) closeShareModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && shareModal?.classList.contains('is-open')) {
      closeShareModal();
    }
  });

  // Native Web Share API Button
  nativeShareBtn?.addEventListener('click', async () => {
    const shareData = {
      title: `${CREARTS.name} · Tarjeta Virtual`,
      text: `${CREARTS.name} — ${CREARTS.tagline}. WhatsApp: ${CREARTS.phoneDisplay}`,
      url: getShareUrl(),
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showToast('¡Gracias por compartir Crearts!');
        closeShareModal();
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          copyToClipboard(getShareText(), 'Datos de la tarjeta copiados para compartir');
        }
      }
    } else {
      copyToClipboard(getShareText(), 'Datos de la tarjeta copiados para compartir');
    }
  });

  // Share via WhatsApp
  shareWhatsappBtn?.addEventListener('click', () => {
    const waShareUrl = `https://wa.me/?text=${encodeURIComponent(getShareText())}`;
    window.open(waShareUrl, '_blank', 'noopener,noreferrer');
  });

  // Copy Card Link
  copyLinkBtn?.addEventListener('click', () => {
    copyToClipboard(getShareUrl(), '¡Enlace copiado al portapapeles!');
  });

  // Copy Instagram Link
  copyIgBtn?.addEventListener('click', () => {
    copyToClipboard(CREARTS.instagramUrl, '¡Enlace de Instagram copiado!');
  });

  // Copy Phone Number from Footer Pill
  copyPhoneBtn?.addEventListener('click', () => {
    copyToClipboard(CREARTS.phoneRaw, 'Número 302 324 0333 copiado');
  });

  // Download QR Code as PNG
  downloadQrBtn?.addEventListener('click', () => {
    if (!qrCanvas) return;
    const payload = getQrPayload(activeQrMode);
    const link = document.createElement('a');
    link.download = payload.filename;
    link.href = qrCanvas.toDataURL('image/png');
    link.click();
    showToast('Código QR descargado');
  });

  // ---------------------------------------------------------------------------
  // Save Contact (.vcf vCard Download)
  // ---------------------------------------------------------------------------
  saveContactBtn?.addEventListener('click', () => {
    const vcardLines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${CREARTS.name}`,
      `ORG:${CREARTS.name};Impresión 3D y Diseño`,
      `TITLE:${CREARTS.tagline}`,
      `TEL;TYPE=CELL,VOICE,WHATSAPP:${CREARTS.phoneIntl}`,
      `URL;TYPE=Instagram:${CREARTS.instagramUrl}`,
      `NOTE:${CREARTS.description} | Instagram: ${CREARTS.instagramHandle}`,
      'END:VCARD',
    ];

    const blob = new Blob([vcardLines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CREARTS-Contacto.vcf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Contacto CREARTS (.vcf) guardado');
  });

  // Initialize default view
  renderService('personalizadas');
})();
