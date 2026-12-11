(() => {
  const state = {
    members: [],
    query: '',
    team: 'All',
    year: 'All',
    branch: 'All',
    lastTriggerEl: null,
  };

  const els = {
    searchInput: document.getElementById('member-search'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    shortcutHint: document.getElementById('shortcut-hint'),
    branchSelect: document.getElementById('branch-filter'),
    teamButtons: Array.from(document.querySelectorAll('.team-filter-btn')),
    yearButtons: Array.from(document.querySelectorAll('.year-filter-btn')),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    resultsSummary: document.getElementById('results-summary'),
    emptyState: document.getElementById('empty-state'),
    technicalSection: document.getElementById('technical'),
    nonTechnicalSection: document.getElementById('non-technical'),
    technicalGrid: document.getElementById('technical-grid'),
    nonTechnicalGrid: document.getElementById('nontechnical-grid'),
    technicalCount: document.getElementById('technical-count'),
    nonTechnicalCount: document.getElementById('nontechnical-count'),
    statTotal: document.getElementById('stat-total'),
    statTechnical: document.getElementById('stat-technical'),
    statNonTechnical: document.getElementById('stat-nontechnical'),
    mobileMenuBtn: document.getElementById('mobile-menu-trigger'),
    mobileMenuIcon: document.getElementById('mobile-menu-icon'),
    mobileMenu: document.getElementById('mobile-menu'),
    modal: document.getElementById('member-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalIcon: document.getElementById('modal-icon'),
    modalTeamBadge: document.getElementById('modal-team-badge'),
    modalName: document.getElementById('modal-member-name'),
    modalBranch: document.getElementById('modal-branch'),
    modalYear: document.getElementById('modal-year'),
    modalWelcomeMessage: document.getElementById('modal-welcome-message'),
    navLinks: Array.from(document.querySelectorAll('.nav-link')),
  };

  let cardObserver = null;

  function getMemberIcon(member) {
    const branch = member.branch.toLowerCase();
    if (member.team === 'Non-Technical') {
      if (branch.includes('quantum')) return 'lucide:atom';
      if (branch.includes('ece')) return 'lucide:radio';
      if (branch.includes('csds')) return 'lucide:bar-chart-3';
      if (branch.includes('ise')) return 'lucide:compass';
      return 'lucide:sparkles';
    }

    if (branch.includes('aiml')) return 'lucide:brain-circuit';
    if (branch.includes('csds')) return 'lucide:database';
    if (branch.includes('ise')) return 'lucide:layers';
    if (branch.includes('ece')) return 'lucide:circuit-board';
    return 'lucide:code-2';
  }

  function setupCardObserver() {
    if (cardObserver) {
      cardObserver.disconnect();
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      cardObserver = null;
      return;
    }

    cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
  }

  function createMemberCard(member, index) {
    const iconName = getMemberIcon(member);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'member-card p-6 sm:p-8 md:p-10 text-left w-full flex flex-col justify-between group cursor-pointer';
    card.style.animationDelay = `${(index % 6) * 55}ms`;
    card.setAttribute('aria-label', `${member.name}, ${member.branch}, ${member.year}, ${member.team} Team`);

    const topBlock = document.createElement('div');

    const iconWrap = document.createElement('div');
    iconWrap.className = 'mb-5 sm:mb-6 flex items-center justify-between gap-2';

    const iconEl = document.createElement('iconify-icon');
    iconEl.setAttribute('icon', iconName);
    iconEl.className = 'text-2xl text-white group-hover:text-[#40dda4] transition-colors';

    const yearTag = document.createElement('span');
    yearTag.className =
      'text-[10px] font-semibold text-zinc-500 border border-[#1f1f1f] px-2.5 py-0.5 rounded-full group-hover:border-[#40dda4]/30 group-hover:text-zinc-300 transition-colors';
    yearTag.textContent = member.year;

    iconWrap.append(iconEl, yearTag);

    const nameEl = document.createElement('h3');
    nameEl.className = 'text-lg sm:text-xl font-bold mb-1.5 text-white tracking-tight break-words';
    nameEl.textContent = member.name;

    const badgeEl = document.createElement('span');
    badgeEl.className = 'role-badge inline-block text-[9px] font-bold text-[#40dda4] uppercase tracking-widest mb-5';
    badgeEl.textContent = `${member.team} Team`;

    topBlock.append(iconWrap, nameEl, badgeEl);

    const bottomBlock = document.createElement('div');
    bottomBlock.className = 'pt-4 border-t border-[#1f1f1f]/80 flex items-center justify-between gap-3';

    const branchEl = document.createElement('span');
    branchEl.className = 'text-xs font-medium text-zinc-400';
    branchEl.textContent = member.branch;

    const welcomeEl = document.createElement('span');
    welcomeEl.className =
      'inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 group-hover:text-[#40dda4] transition-colors';
    welcomeEl.textContent = 'Welcome · 26–27';

    bottomBlock.append(branchEl, welcomeEl);
    card.append(topBlock, bottomBlock);

    card.addEventListener('click', () => openModal(member, card));

    if (cardObserver) {
      cardObserver.observe(card);
    } else {
      card.classList.add('is-visible');
    }

    return card;
  }

  function appendGridFillers(gridEl, count) {
    if (count === 0) return;
    const rem2 = count % 2;
    const rem3 = count % 3;

    const showFiller1Md = rem2 === 1;
    const showFiller1Lg = rem3 === 1 || rem3 === 2;
    const showFiller2Lg = rem3 === 1;

    if (showFiller1Md || showFiller1Lg) {
      const filler1 = document.createElement('div');
      filler1.setAttribute('aria-hidden', 'true');
      const classes1 = ['hidden', 'bg-[#0a0a0a]'];
      if (showFiller1Md && showFiller1Lg) {
        classes1.push('md:block');
      } else if (showFiller1Md) {
        classes1.push('md:block', 'lg:hidden');
      } else if (showFiller1Lg) {
        classes1.push('lg:block');
      }
      filler1.className = classes1.join(' ');
      gridEl.appendChild(filler1);
    }

    if (showFiller2Lg) {
      const filler2 = document.createElement('div');
      filler2.setAttribute('aria-hidden', 'true');
      filler2.className = 'hidden lg:block bg-[#0a0a0a]';
      gridEl.appendChild(filler2);
    }
  }

  function renderGrid(gridEl, members) {
    gridEl.innerHTML = '';
    members.forEach((member, index) => {
      gridEl.appendChild(createMemberCard(member, index));
    });
    appendGridFillers(gridEl, members.length);
  }

  function getFilteredMembers() {
    const q = state.query.trim().toLowerCase();
    return state.members.filter((member) => {
      if (state.team !== 'All' && member.team !== state.team) return false;
      if (state.year !== 'All' && member.year !== state.year) return false;
      if (state.branch !== 'All' && member.branch !== state.branch) return false;
      if (!q) return true;

      const haystack = `${member.name} ${member.branch} ${member.year} ${member.team}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  function render() {
    setupCardObserver();
    const filtered = getFilteredMembers();
    const technical = filtered.filter((m) => m.team === 'Technical');
    const nonTechnical = filtered.filter((m) => m.team === 'Non-Technical');

    renderGrid(els.technicalGrid, technical);
    renderGrid(els.nonTechnicalGrid, nonTechnical);

    els.technicalCount.textContent = String(technical.length);
    els.nonTechnicalCount.textContent = String(nonTechnical.length);

    els.technicalSection.classList.toggle('hidden', technical.length === 0);
    els.nonTechnicalSection.classList.toggle('hidden', nonTechnical.length === 0);
    els.emptyState.classList.toggle('hidden', filtered.length > 0);

    const isDefault =
      !state.query.trim() && state.team === 'All' && state.year === 'All' && state.branch === 'All';

    els.resultsSummary.textContent = isDefault
      ? `Showing all ${state.members.length} selected members`
      : `Showing ${filtered.length} of ${state.members.length} selected members`;

    els.clearSearchBtn.classList.toggle('hidden', state.query.length === 0);
  }

  function openModal(member, triggerEl) {
    state.lastTriggerEl = triggerEl || document.activeElement;
    els.modalIcon.setAttribute('icon', getMemberIcon(member));
    els.modalTeamBadge.textContent = `${member.team} Team`;
    els.modalName.textContent = member.name;
    els.modalBranch.textContent = member.branch;
    els.modalYear.textContent = member.year;
    els.modalWelcomeMessage.textContent =
      member.team === 'Technical'
        ? `Congratulations, ${member.name}! Welcome to the ATRAIC AI Club Technical Team. We are excited to build, experiment, and ship meaningful AI projects together in 2026–27.`
        : `Congratulations, ${member.name}! Welcome to the ATRAIC AI Club Non-Technical Team. We are thrilled to have your creativity, leadership, and energy driving our community in 2026–27.`;

    els.modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    els.modalCloseBtn.focus();
  }

  function closeModal() {
    if (els.modal.classList.contains('hidden')) return;
    els.modal.classList.add('hidden');
    document.body.style.overflow = '';
    if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
      state.lastTriggerEl.focus();
    }
  }

  function updatePressedState(buttons, activeValue, dataAttr) {
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset[dataAttr] === activeValue));
    });
  }

  function resetFilters() {
    state.query = '';
    state.team = 'All';
    state.year = 'All';
    state.branch = 'All';
    els.searchInput.value = '';
    els.branchSelect.value = 'All';
    updatePressedState(els.teamButtons, 'All', 'team');
    updatePressedState(els.yearButtons, 'All', 'year');
    render();
  }

  function populateBranches(members) {
    const branches = Array.from(new Set(members.map((m) => m.branch))).sort((a, b) =>
      a.localeCompare(b)
    );
    branches.forEach((branch) => {
      const option = document.createElement('option');
      option.value = branch;
      option.textContent = branch;
      els.branchSelect.appendChild(option);
    });
  }

  function wireEvents() {
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    if (isMac && els.shortcutHint) {
      els.shortcutHint.textContent = '⌘ K';
    }

    els.searchInput.addEventListener('input', (event) => {
      state.query = event.target.value;
      render();
    });

    els.clearSearchBtn.addEventListener('click', () => {
      state.query = '';
      els.searchInput.value = '';
      els.searchInput.focus();
      render();
    });

    els.teamButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.team = btn.dataset.team;
        updatePressedState(els.teamButtons, state.team, 'team');
        render();
      });
    });

    els.yearButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.year = btn.dataset.year;
        updatePressedState(els.yearButtons, state.year, 'year');
        render();
      });
    });

    els.branchSelect.addEventListener('change', (event) => {
      state.branch = event.target.value;
      render();
    });

    els.resetFiltersBtn.addEventListener('click', resetFilters);

    function setMobileMenuOpen(isOpen) {
      els.mobileMenu.classList.toggle('hidden', !isOpen);
      els.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      if (els.mobileMenuIcon) {
        els.mobileMenuIcon.setAttribute('icon', isOpen ? 'lucide:x' : 'lucide:menu');
      }
    }

    els.mobileMenuBtn.addEventListener('click', () => {
      const isOpen = els.mobileMenu.classList.contains('hidden');
      setMobileMenuOpen(isOpen);
    });

    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (
        !els.mobileMenu.classList.contains('hidden') &&
        !els.mobileMenu.contains(event.target) &&
        !els.mobileMenuBtn.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });

    const sectionIds = ['overview', 'technical', 'non-technical', 'coordinator'];
    function updateActiveNav(activeId) {
      els.navLinks.forEach((link) => {
        const isActive = link.dataset.nav === activeId;
        link.classList.toggle('text-white', isActive);
        link.classList.toggle('border-b', isActive);
        link.classList.toggle('border-[#40dda4]', isActive);
        link.classList.toggle('pb-1', isActive);
      });
    }

    els.navLinks.forEach((link) => {
      link.addEventListener('click', () => updateActiveNav(link.dataset.nav));
    });

    let scrollTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          const offset = window.scrollY + 140;
          let current = 'overview';
          sectionIds.forEach((id) => {
            const section = document.getElementById(id);
            if (section && !section.classList.contains('hidden') && section.offsetTop <= offset) {
              current = id;
            }
          });
          updateActiveNav(current);
          scrollTicking = false;
        });
      },
      { passive: true }
    );

    els.modalCloseBtn.addEventListener('click', closeModal);
    els.modal.addEventListener('click', (event) => {
      if (event.target === els.modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
        return;
      }

      if (event.key === 'Escape') {
        if (!els.modal.classList.contains('hidden')) {
          closeModal();
        } else if (!els.mobileMenu.classList.contains('hidden')) {
          setMobileMenuOpen(false);
        } else if (document.activeElement === els.searchInput && state.query) {
          state.query = '';
          els.searchInput.value = '';
          render();
        }
      }
    });
  }

  async function loadMemberData() {
    if (window.location.protocol !== 'file:') {
      try {
        const response = await fetch('data/members.json', { cache: 'no-store' });
        if (response.ok) {
          return await response.json();
        }
      } catch {
        // Fall back to window.ATRAIC_DATA loaded from data/members.js
      }
    }

    if (window.ATRAIC_DATA && Array.isArray(window.ATRAIC_DATA.members)) {
      return window.ATRAIC_DATA;
    }

    throw new Error('Unable to load ATRAIC member data.');
  }

  async function init() {
    wireEvents();
    try {
      const data = await loadMemberData();
      state.members = data.members || [];

      const technicalTotal = state.members.filter((m) => m.team === 'Technical').length;
      const nonTechnicalTotal = state.members.filter((m) => m.team === 'Non-Technical').length;

      els.statTotal.textContent = String(state.members.length);
      els.statTechnical.textContent = String(technicalTotal);
      els.statNonTechnical.textContent = String(nonTechnicalTotal);

      populateBranches(state.members);
      render();
    } catch (error) {
      els.resultsSummary.textContent = 'Could not load the member roster.';
      els.emptyState.classList.remove('hidden');
      console.error(error);
    }
  }

  init();
})();
