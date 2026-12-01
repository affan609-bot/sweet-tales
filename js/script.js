document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '923390135761';

  /* Sticky header elevation */
  const header = document.querySelector('.site-header');
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* Mobile navigation */
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelectorAll('.nav-menu a');

  const closeMenu = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (nav.classList.contains('open') && !nav.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  /* Scroll reveal animations */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('visible'));
  }

  /* Menu page search + category filter + URL query sync */
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-grid .product-card');
  const menuCount = document.getElementById('menuCount');
  const emptyState = document.getElementById('emptyState');
  const resetFiltersBtn = document.getElementById('resetFilters');

  if (searchInput && menuCards.length) {
    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get('category') || 'all';
    let currentCategory = Array.from(filterButtons).some(
      (btn) => btn.dataset.filter === initialCategory
    )
      ? initialCategory
      : 'all';

    const syncFilterButtons = () => {
      filterButtons.forEach((btn) => {
        const isActive = (btn.dataset.filter || 'all') === currentCategory;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    };

    const updateMenu = () => {
      const query = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      if (searchClear) {
        searchClear.classList.toggle('visible', query.length > 0);
      }

      menuCards.forEach((card) => {
        const categoryMatch =
          currentCategory === 'all' || card.dataset.category === currentCategory;
        const text = `${card.dataset.name || ''} ${card.textContent || ''}`.toLowerCase();
        const nameMatch = text.includes(query);
        const isVisible = categoryMatch && nameMatch;
        card.classList.toggle('hidden-product', !isVisible);
        if (isVisible) visibleCount += 1;
      });

      if (menuCount) {
        menuCount.textContent = `Showing ${visibleCount} of ${menuCards.length} handcrafted treats`;
      }
      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    };

    syncFilterButtons();
    updateMenu();

    searchInput.addEventListener('input', updateMenu);

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        updateMenu();
        searchInput.focus();
      });
    }

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        currentCategory = button.dataset.filter || 'all';
        syncFilterButtons();
        updateMenu();
      });
    });

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        currentCategory = 'all';
        syncFilterButtons();
        updateMenu();
      });
    }
  }

  /* Quick Order Modal (Home Best Sellers & Menu) */
  const orderButtons = document.querySelectorAll('[data-order-item]');
  const orderModal = document.getElementById('orderModal');

  if (orderButtons.length && orderModal) {
    const modalImg = document.getElementById('modalProductImg');
    const modalTitle = document.getElementById('modalProductTitle');
    const modalPrice = document.getElementById('modalProductPrice');
    const modalWeight = document.getElementById('modalWeight');
    const modalOccasion = document.getElementById('modalOccasion');
    const modalNotes = document.getElementById('modalNotes');
    const modalWhatsappBtn = document.getElementById('modalWhatsappBtn');
    const modalContactBtn = document.getElementById('modalContactBtn');
    const closeTriggers = orderModal.querySelectorAll('[data-close-modal]');

    let selectedItem = { name: '', price: '' };

    const updateOrderLinks = () => {
      const weight = modalWeight?.value || 'Standard';
      const occasion = modalOccasion?.value || 'Celebration';
      const notes = modalNotes?.value.trim() || 'No extra notes';
      const message = `Assalam-o-Alaikum Sweet Tales! I'd like to order "${selectedItem.name}" (${selectedItem.price}).\nSize/Qty: ${weight}\nOccasion: ${occasion}\nNotes: ${notes}`;

      if (modalWhatsappBtn) {
        modalWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      }
      if (modalContactBtn) {
        modalContactBtn.href = `contact.html?item=${encodeURIComponent(
          `${selectedItem.name} (${selectedItem.price})`
        )}&occasion=${encodeURIComponent(occasion)}`;
      }
    };

    const openOrderModal = (btn) => {
      selectedItem = {
        name: btn.dataset.orderItem || 'Custom Cake',
        price: btn.dataset.orderPrice || '',
      };
      if (modalTitle) modalTitle.textContent = selectedItem.name;
      if (modalPrice) modalPrice.textContent = selectedItem.price;
      if (modalImg) {
        modalImg.src = btn.dataset.orderImg || '';
        modalImg.alt = selectedItem.name;
      }
      updateOrderLinks();
      orderModal.classList.add('open');
      orderModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeOrderModal = () => {
      orderModal.classList.remove('open');
      orderModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    orderButtons.forEach((btn) => {
      btn.addEventListener('click', () => openOrderModal(btn));
    });

    [modalWeight, modalOccasion, modalNotes].forEach((field) => {
      field?.addEventListener('input', updateOrderLinks);
      field?.addEventListener('change', updateOrderLinks);
    });

    closeTriggers.forEach((el) => el.addEventListener('click', closeOrderModal));

    orderModal.addEventListener('click', (event) => {
      if (event.target === orderModal) closeOrderModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && orderModal.classList.contains('open')) {
        closeOrderModal();
      }
    });
  }

  /* Gallery Lightbox (Home) */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('galleryLightbox');

  if (galleryItems.length && lightbox) {
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');
    const closeBtn = lightbox.querySelector('[data-close-lightbox]');
    let currentIndex = 0;

    const showSlide = (index) => {
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentIndex];
      const img = item.querySelector('img');
      if (lightboxImg && img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = item.dataset.caption || img?.alt || '';
      }
    };

    const openLightbox = (index) => {
      showSlide(index);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index));
    });

    prevBtn?.addEventListener('click', () => showSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => showSlide(currentIndex + 1));
    closeBtn?.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('open')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showSlide(currentIndex - 1);
      if (event.key === 'ArrowRight') showSlide(currentIndex + 1);
    });
  }

  /* Contact form with pre-fill & inline confirmation */
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');

  if (form) {
    const params = new URLSearchParams(window.location.search);
    const itemParam = params.get('item');
    const occasionParam = params.get('occasion');
    const subjectField = form.querySelector('input[name="subject"]');
    const occasionField = form.querySelector('select[name="occasion"]');
    const messageField = form.querySelector('textarea[name="message"]');

    if (itemParam && subjectField && !subjectField.value) {
      subjectField.value = `Order Inquiry: ${itemParam}`;
    }
    if (occasionParam && occasionField) {
      const match = Array.from(occasionField.options).find(
        (opt) => opt.value.toLowerCase() === occasionParam.toLowerCase()
      );
      if (match) occasionField.value = match.value;
    }
    if (itemParam && messageField && !messageField.value) {
      messageField.value = `Hi Nimrah, I would like to inquire about ordering ${itemParam}.`;
    }

    const buildWhatsappMessage = () => {
      const name = form.querySelector('input[name="name"]')?.value.trim() || 'Customer';
      const phone = form.querySelector('input[name="phone"]')?.value.trim() || 'N/A';
      const occasion = occasionField?.value || 'Celebration';
      const date = form.querySelector('input[name="date"]')?.value || 'Flexible';
      const subject = subjectField?.value.trim() || 'Cake Inquiry';
      const msg = messageField?.value.trim() || '';
      return `Assalam-o-Alaikum Sweet Tales!\nName: ${name}\nPhone: ${phone}\nSubject: ${subject}\nOccasion: ${occasion}\nPreferred Date: ${date}\nDetails: ${msg}`;
    };

    if (sendWhatsappBtn) {
      sendWhatsappBtn.addEventListener('click', () => {
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          buildWhatsappMessage()
        )}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = form.querySelector('input[name="name"]')?.value.trim() || 'there';
      const subject = subjectField?.value.trim() || 'your custom order';

      if (feedback) {
        feedback.innerHTML = `<strong>Thank you, ${name}!</strong><p>Your inquiry for "${subject}" has been prepared. Nimrah's studio typically responds within a few hours—or tap "Send via WhatsApp" for instant chat.</p>`;
        feedback.classList.add('visible');
        feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      form.reset();
    });
  }
});
