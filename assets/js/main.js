(function () {
  const navLinks = document.querySelector('.nav-links');
  const menuToggle = document.querySelector('.menu-toggle');

  if (menuToggle && navLinks) {
    if (!navLinks.id) {
      navLinks.id = 'site-navigation';
    }
    menuToggle.setAttribute('aria-controls', navLinks.id);
    menuToggle.setAttribute('aria-expanded', 'false');
    navLinks.setAttribute('data-menu-state', 'closed');

    let previousFocus = null;

    function isMenuOpen() {
      return navLinks.classList.contains('mobile-open');
    }

    function focusFirstNavLink() {
      const firstLink = navLinks.querySelector('a, button');
      if (firstLink && typeof firstLink.focus === 'function') {
        firstLink.focus();
      }
    }

    function openMenu() {
      previousFocus = document.activeElement;
      navLinks.classList.add('mobile-open');
      menuToggle.setAttribute('aria-expanded', 'true');
      navLinks.setAttribute('data-menu-state', 'open');
      focusFirstNavLink();
    }

    function closeMenu() {
      if (!isMenuOpen()) {
        return;
      }
      navLinks.classList.remove('mobile-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      navLinks.setAttribute('data-menu-state', 'closed');
      if (previousFocus && typeof previousFocus.focus === 'function') {
        menuToggle.focus();
      }
      previousFocus = null;
    }

    function toggleMenu() {
      if (isMenuOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    menuToggle.addEventListener('click', function () {
      toggleMenu();
    });

    menuToggle.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleMenu();
      }
      if (event.key === 'Escape') {
        closeMenu();
      }
    });

    navLinks.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
      }
    });

    document.addEventListener('click', function (event) {
      if (!navLinks.contains(event.target) && event.target !== menuToggle) {
        closeMenu();
      }
    });
  }

  const consentBanner = document.querySelector('.banner-consent');
  const consentStorageKey = 'cj_consent_mode';

  function applyConsent(choice) {
    if (!window.dataLayer) {
      window.dataLayer = [];
    }
    window.dataLayer.push({
      event: 'consent_update',
      consent: {
        ad_storage: choice ? 'granted' : 'denied',
        analytics_storage: choice ? 'granted' : 'denied',
        functionality_storage: 'granted',
        personalization_storage: choice ? 'granted' : 'denied',
        security_storage: 'granted'
      }
    });
  }

  function hideBanner() {
    if (consentBanner) {
      consentBanner.style.display = 'none';
    }
  }

  function showBanner() {
    if (consentBanner) {
      consentBanner.style.display = 'block';
    }
  }

  const storedConsent = localStorage.getItem(consentStorageKey);
  if (storedConsent === null) {
    showBanner();
  } else {
    applyConsent(storedConsent === 'accept');
  }

  if (consentBanner) {
    const acceptBtn = consentBanner.querySelector('.accept');
    const rejectBtn = consentBanner.querySelector('.reject');

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        localStorage.setItem(consentStorageKey, 'accept');
        applyConsent(true);
        hideBanner();
      });
    }

    if (rejectBtn) {
      rejectBtn.addEventListener('click', function () {
        localStorage.setItem(consentStorageKey, 'reject');
        applyConsent(false);
        hideBanner();
      });
    }
  }

  function handleLeadForm(form) {
    const successBox = form.querySelector('.alert-success');
    const errorBox = form.querySelector('.alert-error');

    function resetAlerts() {
      if (successBox) successBox.style.display = 'none';
      if (errorBox) errorBox.style.display = 'none';
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      resetAlerts();
      const formData = new FormData(form);
      const required = ['nombre', 'email', 'telefono', 'ubicacion', 'presupuesto'];
      const missing = required.filter(function (field) {
        const value = (formData.get(field) || '').trim();
        return value.length === 0;
      });

      if (missing.length > 0) {
        if (errorBox) {
          errorBox.textContent = 'Revisa los campos obligatorios antes de enviar el formulario.';
          errorBox.style.display = 'block';
        }
        return;
      }

      const payload = {};
      formData.forEach(function (value, key) {
        payload[key] = value;
      });

      if (successBox) {
        successBox.textContent = 'Hemos recibido tu solicitud. Te contactaremos en menos de 5 minutos en horario laboral.';
        successBox.style.display = 'block';
      }

      form.reset();
    });
  }

  document.querySelectorAll('[data-form="lead"]').forEach(handleLeadForm);

  const projectTypesData = [
    { label: 'Reforma integral de vivienda', category: 'Reformas residenciales' },
    { label: 'Reforma integral con redistribución completa', category: 'Reformas residenciales' },
    { label: 'Reforma exprés para alquiler', category: 'Reformas residenciales' },
    { label: 'Reforma de vivienda unifamiliar', category: 'Reformas residenciales' },
    { label: 'Reforma de ático con terraza', category: 'Reformas residenciales' },
    { label: 'Reforma de piso con aislamiento acústico', category: 'Reformas residenciales' },
    { label: 'Reforma integral con eficiencia energética', category: 'Reformas residenciales' },
    { label: 'Reforma parcial de salón y comedor', category: 'Reformas residenciales' },
    { label: 'Reforma de baño principal', category: 'Baños y cocinas' },
    { label: 'Reforma de baño accesible', category: 'Baños y cocinas' },
    { label: 'Sustitución de bañera por plato de ducha', category: 'Baños y cocinas' },
    { label: 'Reforma de baño en suite', category: 'Baños y cocinas' },
    { label: 'Reforma de cocina con isla', category: 'Baños y cocinas' },
    { label: 'Reforma de cocina abierta al salón', category: 'Baños y cocinas' },
    { label: 'Diseño de cocina exterior cubierta', category: 'Baños y cocinas' },
    { label: 'Impermeabilización de cubierta plana', category: 'Exterior y envolvente' },
    { label: 'Rehabilitación de fachada con SATE', category: 'Exterior y envolvente' },
    { label: 'Fachada ventilada con aplacado cerámico', category: 'Exterior y envolvente' },
    { label: 'Restauración de fachada histórica', category: 'Exterior y envolvente' },
    { label: 'Refuerzo estructural de forjados', category: 'Comunidades y edificios' },
    { label: 'Instalación de ascensor en edificio existente', category: 'Comunidades y edificios' },
    { label: 'Reforma de portal comunitario', category: 'Comunidades y edificios' },
    { label: 'Legalización de cambio de uso a vivienda', category: 'Comunidades y edificios' },
    { label: 'Redistribución de local comercial', category: 'Locales y oficinas' },
    { label: 'Acondicionamiento de local hostelería', category: 'Locales y oficinas' },
    { label: 'Implantación de clínica sanitaria', category: 'Locales y oficinas' },
    { label: 'Reforma de oficinas híbridas', category: 'Locales y oficinas' },
    { label: 'Obra nueva llave en mano', category: 'Obra nueva y ampliaciones' },
    { label: 'Ampliación de chalet con estructura ligera', category: 'Obra nueva y ampliaciones' },
    { label: 'Proyecto de vivienda modular', category: 'Obra nueva y ampliaciones' },
    { label: 'Construcción de piscina de hormigón', category: 'Paisajismo y exteriores' },
    { label: 'Diseño de jardín con riego automático', category: 'Paisajismo y exteriores' },
    { label: 'Pérgola bioclimática y cerramiento de terraza', category: 'Paisajismo y exteriores' },
    { label: 'Instalación fotovoltaica residencial', category: 'Instalaciones y energía' },
    { label: 'Sistema de aerotermia con suelo radiante', category: 'Instalaciones y energía' },
    { label: 'Renovación de instalación eléctrica', category: 'Instalaciones y energía' },
    { label: 'Instalación de puntos de recarga para vehículos eléctricos', category: 'Instalaciones y energía' },
    { label: 'Adecuación acústica de estudio', category: 'Trabajos especiales' },
    { label: 'Demolición interior controlada', category: 'Trabajos especiales' },
    { label: 'Reforma accesible para personas con movilidad reducida', category: 'Trabajos especiales' }
  ];

  const normalizeText = function (str) {
    return str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  };

  const normalizedProjectTypes = projectTypesData.map(function (item) {
    return Object.assign({}, item, { key: normalizeText(item.label) });
  });

  function setupProjectAutocomplete(input) {
    const list = input.parentElement.querySelector('.autocomplete-list');
    if (!list) return;
    let currentIndex = -1;

    function clearActive(options) {
      options.forEach(function (option) {
        option.classList.remove('active');
        option.setAttribute('aria-selected', 'false');
      });
    }

    function hideList() {
      list.classList.remove('active');
      list.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      currentIndex = -1;
    }

    function selectOption(option) {
      input.value = option.dataset.value;
      hideList();
      input.dispatchEvent(new Event('change'));
    }

    function renderSuggestions(value) {
      const term = normalizeText(value.trim());
      let results = normalizedProjectTypes;
      if (term) {
        results = normalizedProjectTypes.filter(function (item) {
          return item.key.includes(term);
        }).sort(function (a, b) {
          return a.key.indexOf(term) - b.key.indexOf(term);
        });
      }
      results = results.slice(0, 12);
      list.innerHTML = '';
      if (results.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'autocomplete-empty';
        empty.textContent = 'Sin resultados. Describe tu proyecto y te asesoramos.';
        list.appendChild(empty);
        list.classList.add('active');
        input.setAttribute('aria-expanded', 'true');
        return;
      }

      results.forEach(function (item) {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'autocomplete-option';
        option.dataset.value = item.label;
        option.setAttribute('role', 'option');
        option.innerHTML = '<span>' + item.label + '</span>' + (item.category ? '<small>' + item.category + '</small>' : '');
        option.addEventListener('mousedown', function (event) {
          event.preventDefault();
          selectOption(option);
        });
        option.addEventListener('mouseenter', function () {
          const options = list.querySelectorAll('.autocomplete-option');
          clearActive(options);
          option.classList.add('active');
          option.setAttribute('aria-selected', 'true');
          currentIndex = Array.prototype.indexOf.call(options, option);
        });
        list.appendChild(option);
      });

      list.classList.add('active');
      input.setAttribute('aria-expanded', 'true');
      currentIndex = -1;
    }

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');

    input.addEventListener('focus', function () {
      renderSuggestions(input.value);
    });

    input.addEventListener('input', function () {
      renderSuggestions(input.value);
    });

    input.addEventListener('keydown', function (event) {
      if (!list.classList.contains('active')) return;
      const options = list.querySelectorAll('.autocomplete-option');
      if (!options.length) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        currentIndex = currentIndex + 1;
        if (currentIndex >= options.length) currentIndex = 0;
        clearActive(options);
        options[currentIndex].classList.add('active');
        options[currentIndex].setAttribute('aria-selected', 'true');
        options[currentIndex].scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        currentIndex = currentIndex - 1;
        if (currentIndex < 0) currentIndex = options.length - 1;
        clearActive(options);
        options[currentIndex].classList.add('active');
        options[currentIndex].setAttribute('aria-selected', 'true');
        options[currentIndex].scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'Enter') {
        if (currentIndex >= 0 && options[currentIndex]) {
          event.preventDefault();
          selectOption(options[currentIndex]);
        }
      } else if (event.key === 'Escape') {
        hideList();
      }
    });

    input.addEventListener('blur', function () {
      setTimeout(function () {
        hideList();
      }, 150);
    });

    document.addEventListener('click', function (event) {
      if (!list.contains(event.target) && event.target !== input) {
        hideList();
      }
    });
  }

  document.querySelectorAll('.js-project-autocomplete').forEach(setupProjectAutocomplete);

})();
