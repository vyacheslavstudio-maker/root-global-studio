(function () {
  function initModalStudio() {
    const rootEl = document.getElementById('tc-modal-studio');
    if (!rootEl || rootEl.dataset.ready) return;
    rootEl.dataset.ready = '1';

    const DEFAULT_STATE = () => ({
      global: {
        useRootTokens: true,
        bgToken: '--dark-700',
        bgColor: '#151625',
        bgOpacity: 0.65,
        blur: 10,
        durIn: 0.70,
        durOut: 0.40,
        ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
        inType: 'up',
        outType: 'reverse',
        shift: 80,
        backdropClose: true,
        lockScroll: true,
        mobIn: 'up',
        mobShift: 45
      },
      dropdown: {
        align: 'trigger-center',
        offset: 12,
        edgePad: 16,
        backdrop: false,
        bgOpacity: 0.45,
        inType: 'down',
        shift: 14,
        closeDelay: 180,
        chevron: true,
        chevronSize: 12,
        chevronGap: 6
      },
      closeIcon: {
        mode: 'svg',
        masterName: 'close',
        masterFallbackUrl: '',
        customUrl: '',
        useMask: true,
        size: 44,
        offset: 24,
        innerOffset: 20,
        color: '#ffffff'
      },
      windows: [
        {
          id: 'w1',
          target: 'uc-modal-menu',
          mode: 'modal',
          trigger: 'click',
          headerSelector: '.uc-menu-fixed',
          delay: 0,
          scrollDepth: '35%',
          idleTime: 15000,
          once: 'false',
          align: 'center',
          inType: 'left',
          outType: 'reverse',
          shift: 80,
          closeSide: 'left',
          closeRotate: '-90'
        },
        {
          id: 'w2',
          target: 'uc-modal-drop-*',
          mode: 'dropdown',
          trigger: 'hover',
          headerSelector: '.uc-menu-fixed',
          delay: 0,
          scrollDepth: '35%',
          idleTime: 15000,
          once: 'false',
          align: 'trigger-center',
          inType: 'down',
          outType: 'reverse',
          shift: '',
          closeSide: 'right',
          closeRotate: '90'
        },
        {
          id: 'w3',
          target: 'uc-modal-time, uc-modal-time*',
          mode: 'banner',
          trigger: 'auto',
          headerSelector: '.uc-menu-fixed',
          delay: 1200,
          scrollDepth: '35%',
          idleTime: 15000,
          once: 'session',
          align: 'bottom-center',
          inType: 'up',
          outType: 'reverse',
          shift: '',
          closeSide: 'right',
          closeRotate: '90'
        },
        {
          id: 'w4',
          target: 'uc-modal-exit, uc-modal-exit*',
          mode: 'modal',
          trigger: 'exit',
          headerSelector: '.uc-menu-fixed',
          delay: 0,
          scrollDepth: '35%',
          idleTime: 15000,
          once: 'session',
          align: 'center',
          inType: '',
          outType: '',
          shift: '',
          closeSide: 'right',
          closeRotate: '90'
        }
      ],
      activeWinId: 'w1'
    });

    let state = DEFAULT_STATE();
    let simOpen = false;
    let simTimer = null;

    const $ = (id) => document.getElementById(id);

    function computeTriggerHint(rawTarget) {
      const first = String(rawTarget || '').split(',')[0].replace(/^\./, '').trim();
      if (!first) return '#modal';
      if (first.includes('*')) {
        const isDrop = /modal-drop/i.test(first);
        const sample = first.replace(/\*/g, isDrop ? 'services' : '1').replace(/^(?:uc-)?modal-?/, '');
        return `#modal-${sample} (маска)`;
      }
      const popMatch = first.match(/^(?:uc-)?modal-pop-up-?(.+)$/i);
      if (popMatch && popMatch[1]) return `#modal-${popMatch[1].toLowerCase()}`;
      const namedMatch = first.match(/^(?:uc-)?modal-(.+)$/i);
      if (namedMatch && namedMatch[1]) return `#modal-${namedMatch[1].toLowerCase()}`;
      return `#modal-${first.toLowerCase()}`;
    }

    function getActiveWindow() {
      return state.windows.find(w => w.id === state.activeWinId) || state.windows[0] || null;
    }

    function getPreviewCloseInnerHtml() {
      const ci = state.closeIcon;
      const defaultSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
      if (ci.mode === 'url' && ci.customUrl.trim()) {
        const url = ci.customUrl.trim();
        return ci.useMask
          ? `<span style="display:block;width:18px;height:18px;background:currentColor;-webkit-mask:url('${url}') center/contain no-repeat;mask:url('${url}') center/contain no-repeat;"></span>`
          : `<img src="${url}" alt="x" style="width:18px;height:18px;object-fit:contain;">`;
      }
      if (ci.mode === 'master' && ci.masterName.trim()) {
        const clean = ci.masterName.trim().replace(/^\.?master-/, '').replace(/^--smart-/, '');
        const fb = ci.masterFallbackUrl.trim() ? `, url('${ci.masterFallbackUrl.trim()}')` : '';
        if (getComputedStyle(document.documentElement).getPropertyValue(`--smart-${clean}`).trim() || ci.masterFallbackUrl.trim()) {
          return `<span style="display:block;width:18px;height:18px;background:currentColor;-webkit-mask:var(--smart-${clean}${fb}) center/contain no-repeat;mask:var(--smart-${clean}${fb}) center/contain no-repeat;"></span>`;
        }
      }
      return defaultSvg;
    }

    function syncFormFromState() {
      const g = state.global;
      $('gUseRootTokens').checked = g.useRootTokens;
      $('gBgToken').value = g.bgToken;
      $('gBgColorPicker').value = g.bgColor;
      $('gBgColorText').value = g.bgColor;
      $('gBgOpacity').value = g.bgOpacity;
      $('gBgOpacityVal').textContent = Number(g.bgOpacity).toFixed(2);
      $('gBlur').value = g.blur;
      $('gBlurVal').textContent = `${g.blur}px`;
      $('gIn').value = g.inType;
      $('gOut').value = g.outType;
      $('gDurIn').value = g.durIn;
      $('gDurInVal').textContent = `${Number(g.durIn).toFixed(2)}s`;
      $('gDurOut').value = g.durOut;
      $('gDurOutVal').textContent = `${Number(g.durOut).toFixed(2)}s`;
      $('gShift').value = g.shift;
      $('gShiftVal').textContent = `${g.shift}px`;
      $('gEase').value = g.ease;
      $('gBackdropClose').checked = g.backdropClose;
      $('gLockScroll').checked = g.lockScroll;
      $('gMobIn').value = g.mobIn;
      $('gMobShift').value = g.mobShift;
      $('gMobShiftVal').textContent = `${g.mobShift}px`;

      const d = state.dropdown;
      $('dAlign').value = d.align;
      $('dOffset').value = d.offset;
      $('dOffsetVal').textContent = `${d.offset}px`;
      $('dEdgePad').value = d.edgePad;
      $('dEdgePadVal').textContent = `${d.edgePad}px`;
      $('dBackdrop').checked = d.backdrop;
      $('dBgOpacity').value = d.bgOpacity;
      $('dBgOpacityVal').textContent = Number(d.bgOpacity).toFixed(2);
      $('dIn').value = d.inType;
      $('dShift').value = d.shift;
      $('dShiftVal').textContent = `${d.shift}px`;
      $('dCloseDelay').value = d.closeDelay;
      $('dCloseDelayVal').textContent = `${d.closeDelay}`;
      $('dChevron').checked = d.chevron;
      $('dChevronSize').value = d.chevronSize;
      $('dChevronSizeVal').textContent = `${d.chevronSize}px`;
      $('dChevronGap').value = d.chevronGap;
      $('dChevronGapVal').textContent = `${d.chevronGap}px`;

      const ci = state.closeIcon;
      $('cSize').value = ci.size;
      $('cSizeVal').textContent = `${ci.size}px`;
      $('cOffset').value = ci.offset;
      $('cOffsetVal').textContent = `${ci.offset}px`;
      $('cInnerOffset').value = ci.innerOffset;
      $('cInnerOffsetVal').textContent = `${ci.innerOffset}px`;
      $('cColorPicker').value = ci.color;
      $('cColorText').value = ci.color;
      $('cMasterName').value = ci.masterName;
      $('cMasterFallbackUrl').value = ci.masterFallbackUrl;
      $('cCustomUrl').value = ci.customUrl;
      $('cUseMask').checked = ci.useMask;

      const cleanMaster = ci.masterName.trim().replace(/^\.?master-/, '').replace(/^--smart-/, '') || 'close';
      $('cMasterVarPreview').textContent = `var(--smart-${cleanMaster})`;
      $('cMasterClassPreview').textContent = `.master-${cleanMaster}`;

      $('cIconMasterBox').style.display = ci.mode === 'master' ? 'block' : 'none';
      $('cIconUrlBox').style.display = ci.mode === 'url' ? 'block' : 'none';
      Array.from($('cIconModeGroup').querySelectorAll('button')).forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.iconMode === ci.mode);
      });

      renderWindowChips();
      syncActiveWindowForm();
    }

    function renderWindowChips() {
      const box = $('tcWindowChips');
      box.innerHTML = '';
      state.windows.forEach(w => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tc-mg-chip' + (w.id === state.activeWinId ? ' is-active' : '');
        btn.innerHTML = `<span>${w.target || 'новое окно'}</span><span class="tc-mg-chip-tag">${w.mode}</span>`;
        btn.addEventListener('click', () => {
          state.activeWinId = w.id;
          renderWindowChips();
          syncActiveWindowForm();
          updatePreviewVisuals();
        });
        box.appendChild(btn);
      });
    }

    function syncActiveWindowForm() {
      const w = getActiveWindow();
      const editor = $('tcWindowEditor');
      if (!w) { editor.style.display = 'none'; return; }
      editor.style.display = 'block';
      $('tcActiveWinLabel').textContent = `Окно: ${w.target || 'без имени'}`;
      $('wTarget').value = w.target;
      $('wMode').value = w.mode;
      $('wTrigger').value = w.trigger;
      $('wHeaderSelector').value = w.headerSelector || '.uc-menu-fixed';
      $('wDelay').value = w.delay;
      $('wScrollDepth').value = w.scrollDepth;
      $('wIdleTime').value = w.idleTime;
      $('wOnce').value = String(w.once);
      $('wAlign').value = w.align;
      $('wIn').value = w.inType;
      $('wOut').value = w.outType;
      $('wShift').value = w.shift;
      $('wCloseSide').value = w.closeSide;
      $('wCloseRotate').value = w.closeRotate;

      const trigHint = computeTriggerHint(w.target);
      $('wAutoTrigger').textContent = trigHint;
      $('tcStageTarget').textContent = w.target || 'uc-modal-1';
      $('tcMockTriggerLabel').textContent = trigHint.split(' ')[0];

      const isDrop = w.mode === 'dropdown';
      $('wHeaderWrap').style.display = isDrop ? 'flex' : 'none';

      const isManual = w.trigger === 'click' || w.trigger === 'hover';
      $('wTriggerExtraRow').style.display = isManual ? 'none' : 'grid';
      $('wDelayWrap').style.display = (w.trigger === 'auto' || w.trigger === 'scroll' || w.trigger === 'exit') ? 'flex' : 'none';
      $('wScrollWrap').style.display = w.trigger === 'scroll' ? 'flex' : 'none';
      $('wIdleWrap').style.display = w.trigger === 'idle' ? 'flex' : 'none';
      $('wOnceWrap').style.display = isManual ? 'none' : 'flex';
    }

    function getSimState(type, shiftPx) {
      const s = `${shiftPx}px`;
      switch (type) {
        case 'up':     return { x: '0px', y: s, scale: '1', rot: '0deg', blur: '0px' };
        case 'down':   return { x: '0px', y: `-${s}`, scale: '1', rot: '0deg', blur: '0px' };
        case 'left':   return { x: s, y: '0px', scale: '1', rot: '0deg', blur: '0px' };
        case 'right':  return { x: `-${s}`, y: '0px', scale: '1', rot: '0deg', blur: '0px' };
        case 'zoom':   return { x: '0px', y: '0px', scale: '0.65', rot: '0deg', blur: '0px' };
        case 'shrink': return { x: '0px', y: '0px', scale: '0.5', rot: '0deg', blur: '0px' };
        case 'blur':   return { x: '0px', y: '16px', scale: '0.96', rot: '0deg', blur: '12px' };
        case 'tilt':   return { x: '0px', y: '40px', scale: '0.96', rot: '3deg', blur: '0px' };
        default:       return { x: '0px', y: '0px', scale: '0.92', rot: '0deg', blur: '0px' };
      }
    }

    function hexToRgba(hex, alpha) {
      const clean = (hex || '#151625').replace('#', '');
      const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
      const num = parseInt(full, 16);
      if (isNaN(num)) return `rgba(21,22,37,${alpha})`;
      return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
    }

    function updatePreviewVisuals() {
      const g = state.global;
      const d = state.dropdown;
      const ci = state.closeIcon;
      const w = getActiveWindow();
      const overlay = $('tcSimOverlay');
      const autoBtn = $('tcSimAutoClose');
      const bannerBtn = $('tcSimBannerClose');

      const isBanner = w && w.mode === 'banner';
      const isDrop = w && w.mode === 'dropdown';

      overlay.style.setProperty('--sim-bg', hexToRgba(g.bgColor, isDrop ? d.bgOpacity : g.bgOpacity));
      overlay.style.setProperty('--sim-blur', `${isDrop ? 8 : g.blur}px`);
      overlay.style.setProperty('--sim-dur-in', `${isDrop ? 0.40 : g.durIn}s`);
      overlay.style.setProperty('--sim-dur-out', `${isDrop ? 0.25 : g.durOut}s`);
      overlay.style.setProperty('--sim-ease', g.ease);
      overlay.style.setProperty('--sim-close-size', `${Math.min(ci.size, 48)}px`);
      overlay.style.setProperty('--sim-close-offset', `${Math.min(ci.offset, 32)}px`);
      overlay.style.setProperty('--sim-close-color', ci.color);

      overlay.classList.toggle('is-banner', !!isBanner);
      overlay.classList.toggle('is-dropdown', !!isDrop);
      overlay.classList.toggle('is-nobg', !!isBanner || (!!isDrop && !d.backdrop));

      const align = (w && w.align) || (isDrop ? d.align : 'center');
      const alignMap = {
        'center': ['center', 'center'],
        'trigger-center': ['flex-start', 'center'],
        'trigger-left': ['flex-start', 'flex-start'],
        'trigger-right': ['flex-start', 'flex-end'],
        'bottom-center': ['flex-end', 'center'],
        'bottom-right': ['flex-end', 'flex-end'],
        'bottom-left': ['flex-end', 'flex-start'],
        'top-center': ['flex-start', 'center'],
        'top-right': ['flex-start', 'flex-end'],
        'top-left': ['flex-start', 'flex-start']
      };
      const [ai, jc] = alignMap[align] || alignMap.center;
      overlay.style.alignItems = ai;
      overlay.style.justifyContent = jc;

      const closeSide = (w && w.closeSide) || 'right';
      const closeRot = (w && w.closeRotate) || '90';
      overlay.style.setProperty('--sim-close-rot', `${closeRot}deg`);
      if (closeSide === 'left') { autoBtn.style.right = 'auto'; autoBtn.style.left = `var(--sim-close-offset)`; }
      else { autoBtn.style.left = 'auto'; autoBtn.style.right = `var(--sim-close-offset)`; }

      autoBtn.innerHTML = getPreviewCloseInnerHtml();
      bannerBtn.innerHTML = getPreviewCloseInnerHtml();

      $('tcSimBadge').textContent = isDrop ? 'dropdown (под шапкой)' : (isBanner ? 'banner (без фона)' : 'modal (с фоном)');
      $('tcSimTitle').textContent = w ? `Класс: .${w.target}` : 'Глобальное окно';
      $('tcSimDesc').textContent = isDrop
        ? 'Привязано к шапке. Наведите на кнопку или подменю, чтобы удерживать его открытым.'
        : (isBanner ? 'Подложка прозрачна — сайт свободно листается.' : 'Фон размыт, скролл сайта заблокирован.');

      const activeIn = (w && w.inType) || (isDrop ? d.inType : g.inType);
      const activeOut = (w && w.outType) || g.outType;
      $('tcSimMeta').textContent = `in: ${activeIn} | out: ${activeOut} | trigger: ${w ? w.trigger : 'click'}`;
    }

    function toggleSimModal(forceOpen) {
      const overlay = $('tcSimOverlay');
      const card = $('tcSimCard');
      const g = state.global;
      const d = state.dropdown;
      const w = getActiveWindow();
      const targetOpen = typeof forceOpen === 'boolean' ? forceOpen : !simOpen;

      const isDrop = w && w.mode === 'dropdown';
      const activeIn = (w && w.inType) || (isDrop ? d.inType : g.inType);
      const activeOut = (w && w.outType) || g.outType;
      const shiftPx = (w && w.shift !== '' && !isNaN(Number(w.shift))) ? Number(w.shift) : (isDrop ? d.shift : g.shift);

      clearTimeout(simTimer);

      if (targetOpen) {
        updatePreviewVisuals();
        const st = getSimState(activeIn, shiftPx);
        overlay.style.setProperty('--sim-x', st.x);
        overlay.style.setProperty('--sim-y', st.y);
        overlay.style.setProperty('--sim-scale', st.scale);
        overlay.style.setProperty('--sim-rot', st.rot);
        overlay.style.setProperty('--sim-card-blur', st.blur);

        overlay.classList.remove('is-closing');
        overlay.classList.remove('is-open');
        void card.offsetWidth;
        overlay.classList.add('is-open');
        simOpen = true;
        $('tcPreviewToggleBtn').textContent = '× Закрыть превью';
      } else {
        let outType = activeOut;
        if (outType === 'reverse') outType = activeIn;
        else if (outType === 'invert') {
          const inv = { up: 'down', down: 'up', left: 'right', right: 'left', blur: 'blur', tilt: 'down' };
          outType = inv[activeIn] || 'center';
        }
        const st = getSimState(outType, shiftPx);
        overlay.style.setProperty('--sim-x', st.x);
        overlay.style.setProperty('--sim-y', st.y);
        overlay.style.setProperty('--sim-scale', st.scale);
        overlay.style.setProperty('--sim-rot', st.rot);
        overlay.style.setProperty('--sim-card-blur', st.blur);

        overlay.classList.remove('is-open');
        overlay.classList.add('is-closing');
        simOpen = false;
        $('tcPreviewToggleBtn').textContent = '▶ Тест анимации';

        simTimer = setTimeout(() => overlay.classList.remove('is-closing'), Math.round((isDrop ? 0.25 : g.durOut) * 1000) + 40);
      }
    }

    function buildProductionCode() {
      const g = state.global;
      const d = state.dropdown;
      const ci = state.closeIcon;

      const bgColorVal = (g.useRootTokens && g.bgToken !== 'none') ? `var(${g.bgToken}, ${g.bgColor})` : g.bgColor;
      const blurVal = g.useRootTokens ? `var(--blur-4, blur(${g.blur}px))` : `blur(${g.blur}px)`;
      const blurMobVal = g.useRootTokens ? `var(--blur-3, blur(${Math.max(0, g.blur - 2)}px))` : `blur(${Math.max(0, g.blur - 2)}px)`;
      const dropBlurVal = g.useRootTokens ? `var(--blur-3, blur(8px))` : `blur(8px)`;
      const durInVal = g.useRootTokens ? `var(--dur-slow, ${Number(g.durIn).toFixed(2)}s)` : `${Number(g.durIn).toFixed(2)}s`;
      const durOutVal = g.useRootTokens ? `var(--dur-normal, ${Number(g.durOut).toFixed(2)}s)` : `${Number(g.durOut).toFixed(2)}s`;
      const easeInVal = g.useRootTokens ? `var(--ease-default, ${g.ease})` : g.ease;
      const easeOutVal = g.useRootTokens ? `var(--ease-standard, cubic-bezier(0.4, 0, 0.2, 1))` : `cubic-bezier(0.4, 0, 0.2, 1)`;
      const closeColorVal = g.useRootTokens ? `var(--light-200, ${ci.color})` : ci.color;

      const customCssBlocks = state.windows.map(w => {
        const targets = String(w.target || '').split(',').map(s => s.trim().replace(/^\./, '')).filter(Boolean);
        if (!targets.length || w.mode === 'dropdown') return '';
        const cssSelectors = targets.map(t => t.includes('*') ? `[class*="${t.replace(/\*/g, '')}"]` : `.${t}`).join(', ');
        const lines = [];
        const vars = [];
        if (w.inType) vars.push(`    --modal-in: ${w.inType};`);
        if (w.outType) vars.push(`    --modal-out: ${w.outType};`);
        if (w.shift !== '' && !isNaN(Number(w.shift))) vars.push(`    --modal-shift: ${w.shift}px;`);
        if (vars.length) lines.push(`  /* Индивидуальные настройки: ${w.target} */\n  ${cssSelectors} {\n${vars.join('\n')}\n  }`);
        if (w.closeSide === 'left') {
          const leftSel = targets.map(t => (t.includes('*') ? `[class*="${t.replace(/\*/g, '')}"]` : `.${t}`) + ' .z-modal-auto-close').join(',\n  ');
          lines.push(`  ${leftSel} {\n    right: auto !important;\n    left: var(--modal-screen-close-right, ${ci.offset}px) !important;\n  }`);
        }
        if (w.closeRotate !== '90') {
          const rotSel = targets.map(t => (t.includes('*') ? `[class*="${t.replace(/\*/g, '')}"]` : `.${t}`) + '.is-open .z-modal-auto-close:hover').join(',\n    ');
          lines.push(`  @media (hover: hover) and (pointer: fine) {\n    ${rotSel} {\n      transform: scale(1.08) rotate(${w.closeRotate}deg) !important;\n    }\n  }`);
        }
        return lines.join('\n\n');
      }).filter(Boolean).join('\n\n');

      const rulesEntries = state.windows
        .filter(w => w.target.trim() && (w.trigger !== 'click' || w.mode === 'banner' || w.mode === 'dropdown' || w.align !== 'center' || w.inType || w.outType))
        .map(w => {
          const props = [`        target: '${w.target.trim()}'`, `        mode: '${w.mode}'`, `        trigger: '${w.trigger}'`];
          if (w.mode === 'dropdown') props.push(`        headerSelector: '${(w.headerSelector || '.uc-menu-fixed').trim()}'`);
          if (w.trigger === 'auto' || ((w.trigger === 'scroll' || w.trigger === 'exit') && Number(w.delay) > 0)) props.push(`        delay: ${Number(w.delay) || 0}`);
          if (w.trigger === 'scroll') props.push(`        scrollDepth: '${w.scrollDepth || '35%'}'`);
          if (w.trigger === 'idle') props.push(`        idleTime: ${Number(w.idleTime) || 15000}`);
          if (w.align && w.align !== 'center') props.push(`        align: '${w.align}'`);
          if (w.inType) props.push(`        in: '${w.inType}'`);
          if (w.outType) props.push(`        out: '${w.outType}'`);
          if (w.trigger !== 'click' && w.trigger !== 'hover') {
            if (w.once === 'session' || w.once === 'day') props.push(`        once: '${w.once}'`);
            else if (w.once === '7' || w.once === '30') props.push(`        onceDays: ${w.once}`);
            else props.push(`        once: false`);
          }
          return `      {\n${props.join(',\n')}\n      }`;
        });
      const rulesBlock = rulesEntries.length ? `[\n${rulesEntries.join(',\n')}\n    ]` : `[]`;

      let closeIconCss = '';
      let closeIconHtmlCode = `          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n            <line x1="18" y1="6" x2="6" y2="18"></line>\n            <line x1="6" y1="6" x2="18" y2="18"></line>\n          </svg>`;
      let masterSyncSnippet = '';

      if (ci.mode === 'url' && ci.customUrl.trim()) {
        const u = ci.customUrl.trim();
        if (ci.useMask) {
          closeIconCss = `\n  .z-modal-close-icon { display: block; width: 18px; height: 18px; background-color: currentColor; -webkit-mask: url("${u}") center / contain no-repeat; mask: url("${u}") center / contain no-repeat; }\n`;
          closeIconHtmlCode = `          <span class="z-modal-close-icon"></span>`;
        } else {
          closeIconHtmlCode = `          <img src="${u}" alt="" style="width:18px;height:18px;object-fit:contain;pointer-events:none;">`;
        }
      } else if (ci.mode === 'master' && ci.masterName.trim()) {
        const clean = ci.masterName.trim().replace(/^\.?master-/, '').replace(/^--smart-/, '');
        const fb = ci.masterFallbackUrl.trim() ? `, url("${ci.masterFallbackUrl.trim()}")` : '';
        closeIconCss = `\n  .z-modal-close-icon { display: block; width: 18px; height: 18px; background-color: currentColor; -webkit-mask: var(--smart-${clean}${fb}) center / contain no-repeat; mask: var(--smart-${clean}${fb}) center / contain no-repeat; }\n`;
        closeIconHtmlCode = `          <span class="z-modal-close-icon"></span>`;
        masterSyncSnippet = `\n    (function syncCloseMasterIcon() {\n      const mEl = document.querySelector('.master-${clean}');\n      if (!mEl) return;\n      const img = mEl.querySelector('img');\n      const atom = mEl.querySelector('.tn-atom');\n      let url = (img && img.src) ? img.src : '';\n      if (!url && atom) {\n        const bg = atom.style.backgroundImage || getComputedStyle(atom).backgroundImage;\n        if (bg && bg !== 'none') url = bg.replace(/^url\\((['"]?)(.*?)\\1\\)$/, '$2');\n      }\n      if (url) document.documentElement.style.setProperty('--smart-${clean}', 'url("' + url + '")');\n    })();\n`;
      }

      const os = '<' + 'style>', cs = '<' + '/style>', ojs = '<' + 'script>', cjs = '<' + '/script>';

      return `<!-- ==========================================================================
     ZERO BLOCK MODAL SYSTEM 2.0 (Сгенерировано в Zero Modal Studio 2.0)
     SYNCED WITH GLOBAL :ROOT + @keyframes FIX + DROPDOWN SUBMENU
     ========================================================================== -->
${os}
  /* ==========================================================================
1. ГЛОБАЛЬНЫЕ НАСТРОЙКИ МОДАЛЬНОЙ СИСТЕМЫ (:root)
     ========================================================================== */
  :root {
    /* --- ФОН И РАЗМЫТИЕ (Привязка к новому global :root) --- */
    --modal-bg-color: ${bgColorVal};
    --modal-bg-opacity: ${g.bgOpacity};
    /* Важно: в global :root переменные --blur-* уже содержат blur(...),
       поэтому здесь пишем напрямую без внешней обёртки blur() */
    --modal-blur: ${blurVal};

    /* --- ТАЙМИНГИ И ФИЗИКА (Привязка к новому global :root) --- */
    --modal-dur-in: ${durInVal};
    --modal-dur-out: ${durOutVal};
    --modal-ease-in: ${easeInVal};
    --modal-ease-out: ${easeOutVal};

    /* --- АНИМАЦИЯ ВСПЛЫВАНИЯ И ЗАКРЫТИЯ (ДЕСКТОП > 960px) ---
       in:  center | zoom | up | down | left | right | blur | tilt
       out: reverse | invert | center | zoom | shrink | up | down | left | right */
    --modal-in: ${g.inType};
    --modal-out: ${g.outType};

    /* --- ДИСТАНЦИЯ СМЕЩЕНИЯ И МАСШТАБ --- */
    --modal-shift: ${g.shift}px;
    --modal-scale-center: 0.92;
    --modal-scale-zoom: 0.65;

    /* --- ПОВЕДЕНИЕ ОКНА И СКРОЛЛА --- */
    --modal-close-on-backdrop: ${g.backdropClose ? 1 : 0};
    --modal-lock-scroll: ${g.lockScroll ? 1 : 0};

    /* --- ОТСТУПЫ КРЕСТИКА ВНУТРИ КАРТОЧКИ (.modal-close-true) --- */
    --modal-close-top: ${ci.innerOffset}px;
    --modal-close-right: ${ci.innerOffset}px;

    /* --- АВТО-КРЕСТИК НА ОБЩЕМ ФОНЕ --- */
    --modal-screen-close-top: ${ci.offset}px;
    --modal-screen-close-right: ${ci.offset}px;
    --modal-screen-close-size: ${ci.size}px;
    --modal-screen-close-color: ${closeColorVal};
    --modal-screen-close-bg: color-mix(in srgb, ${closeColorVal} 12%, transparent);
    --modal-screen-close-bg-hover: color-mix(in srgb, ${closeColorVal} 24%, transparent);

    /* ========================================================================
       1.1. НАСТРОЙКИ МЕНЮ 2-ГО УРОВНЯ (DROPDOWN / HOVER-ПОДМЕНЮ)
       ======================================================================== */
    --modal-drop-z: calc(var(--z-header, 9996) - 1);
    --modal-drop-offset: ${d.offset}px;
    --modal-drop-edge-pad: ${d.edgePad}px;
    --modal-drop-align: ${d.align};

    /* Фон под шапкой: 0 = чистый кликабельный сайт, 1 = затемнение с размытием */
    --modal-drop-backdrop: ${d.backdrop ? 1 : 0};
    --modal-drop-bg-color: ${bgColorVal};
    --modal-drop-bg-opacity: ${d.bgOpacity};
    --modal-drop-blur: ${dropBlurVal};

    /* Анимация выпадающего меню */
    --modal-drop-in: ${d.inType};
    --modal-drop-out: reverse;
    --modal-drop-shift: ${d.shift}px;
    --modal-drop-dur-in: var(--dur-normal, 0.40s);
    --modal-drop-dur-out: var(--dur-fast, 0.25s);
    --modal-drop-close-delay: ${d.closeDelay};

    /* --- АВТО-СТРЕЛКА РЯДОМ С ПУНКТОМ МЕНЮ (▼) --- */
    --modal-drop-chevron: ${d.chevron ? 1 : 0};
    --modal-drop-chevron-icon: var(--down-chevron, url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"));
    --modal-drop-chevron-size: ${d.chevronSize}px;
    --modal-drop-chevron-gap: ${d.chevronGap}px;
    --modal-drop-chevron-color: currentColor;
    --modal-drop-chevron-color-active: currentColor;
    --modal-drop-chevron-rotate: 180deg;
    --modal-drop-chevron-offset-y: 1px;
    --modal-drop-chevron-dur: var(--dur-fast, 0.25s);
  }

  /* ==========================================================================
2. АДАПТАЦИЯ ДЛЯ ПЛАНШЕТОВ И МОБИЛЬНЫХ (<= 960px)
     ========================================================================== */
  @media screen and (max-width: 960px) {
    :root {
      --modal-bg-opacity: ${Math.min(1, Number(g.bgOpacity) + 0.1).toFixed(2)};
      --modal-blur: ${blurMobVal};
      --modal-dur-in: var(--dur-normal, 0.40s);
      --modal-dur-out: var(--dur-fast, 0.25s);
      --modal-in: ${g.mobIn};
      --modal-out: reverse;
      --modal-shift: ${g.mobShift}px;
      --modal-close-top: ${Math.max(10, ci.innerOffset - 6)}px;
      --modal-close-right: ${Math.max(10, ci.innerOffset - 6)}px;
      --modal-screen-close-top: ${Math.max(12, ci.offset - 8)}px;
      --modal-screen-close-right: ${Math.max(12, ci.offset - 8)}px;
      --modal-screen-close-size: ${Math.max(32, ci.size - 6)}px;
      --modal-drop-offset: 8px;
      --modal-drop-edge-pad: 12px;
    }
  }
${customCssBlocks ? '\n' + customCssBlocks + '\n' : ''}
  /* ==========================================================================
3. КЛАССЫ-МОДИФИКАТОРЫ АНИМАЦИЙ И ФОНА
     ========================================================================== */
  .modal-in-center { --modal-in: center; }
  .modal-in-zoom   { --modal-in: zoom; }
  .modal-in-up     { --modal-in: up; }
  .modal-in-down   { --modal-in: down; }
  .modal-in-left   { --modal-in: left; }
  .modal-in-right  { --modal-in: right; }
  .modal-in-blur   { --modal-in: blur; }
  .modal-in-tilt   { --modal-in: tilt; }

  .modal-out-reverse { --modal-out: reverse; }
  .modal-out-invert  { --modal-out: invert; }
  .modal-out-center  { --modal-out: center; }
  .modal-out-zoom    { --modal-out: zoom; }
  .modal-out-shrink  { --modal-out: shrink; }
  .modal-out-up      { --modal-out: up; }
  .modal-out-down    { --modal-out: down; }
  .modal-out-left    { --modal-out: left; }
  .modal-out-right   { --modal-out: right; }

  .modal-drop-dim   { --modal-drop-backdrop: 1; }
  .modal-drop-clear { --modal-drop-backdrop: 0; }

  /* ==========================================================================
4. БАЗОВАЯ АРХИТЕКТУРА ОКНА
     ========================================================================== */
  html.z-modal-scroll-locked,
  html.z-modal-scroll-locked body { overflow: hidden !important; overscroll-behavior: none !important; }

  .t-rec[class*="uc-modal-"],
  .t-rec[class*="modal-"],
  [data-modal-id],
  .z-modal-ready {
    position: fixed !important; inset: 0 !important;
    width: 100vw !important; height: 100dvh !important; z-index: 999990 !important;
    display: none; align-items: center; justify-content: center;
    overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
    padding: 20px; box-sizing: border-box; pointer-events: none;
    background-color: color-mix(in srgb, var(--modal-bg-color) calc(var(--modal-bg-opacity) * 100%), transparent);
    backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px); opacity: 0;
    transition: opacity var(--modal-dur-in) var(--modal-ease-in),
                backdrop-filter var(--modal-dur-in) var(--modal-ease-in),
                -webkit-backdrop-filter var(--modal-dur-in) var(--modal-ease-in) !important;
  }
  .t-rec[class*="uc-modal-"].is-preparing,
  .t-rec[class*="modal-"].is-preparing,
  [data-modal-id].is-preparing,
  .z-modal-ready.is-preparing { display: flex !important; }
  .t-rec[class*="uc-modal-"].is-open,
  .t-rec[class*="modal-"].is-open,
  [data-modal-id].is-open,
  .z-modal-ready.is-open {
    display: flex !important; opacity: 1; pointer-events: auto;
    backdrop-filter: var(--modal-blur); -webkit-backdrop-filter: var(--modal-blur);
  }
  .t-rec[class*="uc-modal-"].is-closing,
  .t-rec[class*="modal-"].is-closing,
  [data-modal-id].is-closing,
  .z-modal-ready.is-closing {
    display: flex !important; opacity: 0; pointer-events: none;
    backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px);
    transition: opacity var(--modal-dur-out) var(--modal-ease-out),
                backdrop-filter var(--modal-dur-out) var(--modal-ease-out),
                -webkit-backdrop-filter var(--modal-dur-out) var(--modal-ease-out) !important;
  }

  /* 4.1. РЕЖИМ ПЛАВАЮЩЕГО БАННЕРА */
  .z-modal-banner,
  .z-modal-banner.is-open,
  .z-modal-banner.is-closing,
  .z-modal-banner.is-preparing {
    background-color: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
    pointer-events: none !important; overflow: visible !important;
    --modal-close-on-backdrop: 0; --modal-lock-scroll: 0;
  }
  .z-modal-ready[data-modal-align="center"]        { align-items: center;     justify-content: center; }
  .z-modal-ready[data-modal-align="bottom-center"] { align-items: flex-end;   justify-content: center; }
  .z-modal-ready[data-modal-align="bottom-right"]  { align-items: flex-end;   justify-content: flex-end; }
  .z-modal-ready[data-modal-align="bottom-left"]   { align-items: flex-end;   justify-content: flex-start; }
  .z-modal-ready[data-modal-align="top-center"]    { align-items: flex-start; justify-content: center; }
  .z-modal-ready[data-modal-align="top-right"]     { align-items: flex-start; justify-content: flex-end; }
  .z-modal-ready[data-modal-align="top-left"]      { align-items: flex-start; justify-content: flex-start; }
  .z-modal-ready[data-modal-align^="bottom"] .t396,
  .z-modal-ready[data-modal-align^="top"] .t396 { margin: 0 !important; }

  /* 4.2. РЕЖИМ МЕНЮ 2-ГО УРОВНЯ (.z-modal-dropdown / uc-modal-drop-*) */
  .z-modal-dropdown {
    z-index: var(--modal-drop-z, 9995) !important; padding: 0 !important; overflow: visible !important;
    background-color: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
    pointer-events: none !important;
    --modal-in: var(--modal-drop-in, down); --modal-out: var(--modal-drop-out, reverse);
    --modal-shift: var(--modal-drop-shift, 14px);
    --modal-dur-in: var(--modal-drop-dur-in, 0.40s); --modal-dur-out: var(--modal-drop-dur-out, 0.25s);
    --modal-lock-scroll: 0;
    transition: opacity var(--modal-dur-in) var(--modal-ease-in),
                backdrop-filter var(--modal-dur-in) var(--modal-ease-in),
                -webkit-backdrop-filter var(--modal-dur-in) var(--modal-ease-in) !important;
  }
  .t-rec.z-modal-ready.z-modal-dropdown.is-preparing,
  .t-rec.z-modal-ready.z-modal-dropdown.is-open,
  .t-rec.z-modal-ready.z-modal-dropdown.is-closing {
    display: block !important; align-items: flex-start !important; justify-content: flex-start !important;
  }
  .z-modal-dropdown:not(.has-backdrop),
  .z-modal-dropdown:not(.has-backdrop).is-open,
  .z-modal-dropdown:not(.has-backdrop).is-closing {
    background-color: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; pointer-events: none !important;
  }
  .z-modal-dropdown.has-backdrop {
    background-color: color-mix(in srgb, var(--modal-drop-bg-color) calc(var(--modal-drop-bg-opacity) * 100%), transparent) !important;
    backdrop-filter: blur(0px) !important; -webkit-backdrop-filter: blur(0px) !important;
  }
  .z-modal-dropdown.has-backdrop.is-open {
    pointer-events: auto !important; backdrop-filter: var(--modal-drop-blur, blur(8px)) !important; -webkit-backdrop-filter: var(--modal-drop-blur, blur(8px)) !important;
  }
  .z-modal-dropdown.has-backdrop.is-closing {
    pointer-events: none !important; backdrop-filter: blur(0px) !important; -webkit-backdrop-filter: blur(0px) !important;
  }
  .z-modal-ready.z-modal-dropdown .t396 {
    position: fixed !important; top: 0; left: 0; width: 100vw !important; max-width: none !important; margin: 0 !important; pointer-events: none !important;
  }
  .z-modal-dropdown .t396__artboard { pointer-events: none !important; }
  .z-modal-dropdown.is-open .t396__elem { pointer-events: auto !important; }
  .z-modal-drop-bridge { position: fixed !important; background: transparent !important; pointer-events: none !important; z-index: 1 !important; }
  .z-modal-dropdown.is-open .z-modal-drop-bridge { pointer-events: auto !important; }

  /* 4.3. АВТО-СТРЕЛКА РЯДОМ С КНОПКОЙ МЕНЮ (.z-modal-chevron) */
  .z-modal-chevron {
    display: inline-block !important;
    width: var(--chevron-size, var(--modal-drop-chevron-size, 12px)) !important;
    height: var(--chevron-size, var(--modal-drop-chevron-size, 12px)) !important;
    margin-left: var(--chevron-gap, var(--modal-drop-chevron-gap, 6px)) !important;
    flex-shrink: 0 !important; vertical-align: middle !important; pointer-events: none !important;
    background-color: var(--chevron-color, var(--modal-drop-chevron-color, currentColor)) !important;
    -webkit-mask-image: var(--chevron-icon, var(--modal-drop-chevron-icon)) !important;
    mask-image: var(--chevron-icon, var(--modal-drop-chevron-icon)) !important;
    -webkit-mask-size: contain !important; mask-size: contain !important;
    -webkit-mask-repeat: no-repeat !important; mask-repeat: no-repeat !important;
    -webkit-mask-position: center !important; mask-position: center !important;
    transform: translateY(var(--modal-drop-chevron-offset-y, 1px)) rotate(0deg);
    transition: transform var(--modal-drop-chevron-dur, 0.25s) var(--modal-ease-in), background-color 0.25s ease !important;
  }
  .is-modal-active .z-modal-chevron,
  .is-modal-active > .z-modal-chevron {
    background-color: var(--chevron-color-active, var(--modal-drop-chevron-color-active, currentColor)) !important;
    transform: translateY(var(--modal-drop-chevron-offset-y, 1px)) rotate(var(--modal-drop-chevron-rotate, 180deg));
  }

  /* ==========================================================================
5. КОНТЕЙНЕР КОНТЕНТА ZERO BLOCK ВНУТРИ МОДАЛКИ (@keyframes БЕЗ !important)
     ========================================================================== */
  @keyframes zModalArtboardIn {
    0% { opacity: 0; transform: translate3d(var(--m-x, 0px), var(--m-y, 0px), 0) scale(var(--m-scale, 1)) rotate(var(--m-rot, 0deg)); filter: blur(var(--m-blur, 0px)); }
    100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1) rotate(0deg); filter: blur(0px); }
  }
  @keyframes zModalArtboardOut {
    0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1) rotate(0deg); filter: blur(0px); }
    100% { opacity: 0; transform: translate3d(var(--m-x, 0px), var(--m-y, 0px), 0) scale(var(--m-scale, 1)) rotate(var(--m-rot, 0deg)); filter: blur(var(--m-blur, 0px)); }
  }

  .z-modal-ready .t396 { position: relative !important; width: 100%; max-width: 100%; margin: auto; pointer-events: none; }
  .z-modal-ready .t396__artboard {
    margin: 0 auto !important; background-color: transparent !important; overflow: visible !important;
    opacity: 0;
    transform: translate3d(var(--m-x, 0px), var(--m-y, 0px), 0) scale(var(--m-scale, 1)) rotate(var(--m-rot, 0deg));
    filter: blur(var(--m-blur, 0px));
    transition: none !important;
  }
  .z-modal-ready.is-preparing .t396__artboard { opacity: 0; animation: none !important; will-change: transform, opacity, filter; }
  .z-modal-ready.is-animating .t396__artboard,
  .z-modal-ready.is-closing .t396__artboard { will-change: transform, opacity, filter; }
  .z-modal-ready .t396__elem { pointer-events: auto; }
  .z-modal-ready.is-open .t396__artboard {
    animation: zModalArtboardIn var(--modal-dur-in, 0.70s) var(--modal-ease-in, cubic-bezier(0.16, 1, 0.3, 1)) both !important;
  }
  .z-modal-ready.is-closing .t396__artboard {
    animation: zModalArtboardOut var(--modal-dur-out, 0.40s) var(--modal-ease-out, cubic-bezier(0.4, 0, 0.2, 1)) both !important;
  }
  .z-modal-ready.z-modal-dropdown.is-measuring {
    display: block !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; transition: none !important;
  }
  .z-modal-ready.z-modal-dropdown.is-measuring .t396__artboard { animation: none !important; transform: none !important; filter: none !important; transition: none !important; }
  .z-modal-ready a { color: inherit; text-decoration: none; }
  .z-modal-ready .tn-atom { text-decoration: none; }

  /* ==========================================================================
6. КНОПКИ ЗАКРЫТИЯ ВНУТРИ ZERO BLOCK
     ========================================================================== */
  .z-modal-ready .modal-close,
  .z-modal-ready .uc-modal-close,
  .z-modal-ready .modal-close-true,
  .z-modal-ready .uc-modal-close-true,
  .z-modal-ready [data-modal-close] {
    cursor: pointer !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;
    transition: opacity 0.25s ease, transform 0.25s ease, visibility 0.25s linear !important;
  }
  .z-modal-ready.is-open .modal-close,
  .z-modal-ready.is-open .uc-modal-close,
  .z-modal-ready.is-open .modal-close-true,
  .z-modal-ready.is-open .uc-modal-close-true,
  .z-modal-ready.is-open [data-modal-close] { opacity: 1 !important; visibility: visible !important; pointer-events: auto !important; }
  .z-modal-ready.is-closing .modal-close,
  .z-modal-ready.is-closing .uc-modal-close,
  .z-modal-ready.is-closing .modal-close-true,
  .z-modal-ready.is-closing .uc-modal-close-true,
  .z-modal-ready.is-closing [data-modal-close] { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
  .z-modal-ready .modal-close-true,
  .z-modal-ready .uc-modal-close-true {
    position: absolute !important; top: var(--modal-close-top, 20px) !important; right: var(--modal-close-right, 20px) !important;
    left: auto !important; bottom: auto !important; z-index: 50 !important;
  }
  @media (hover: hover) and (pointer: fine) {
    .z-modal-ready.is-open .modal-close-true:hover,
    .z-modal-ready.is-open .uc-modal-close-true:hover { transform: scale(1.1) rotate(90deg); }
  }

  /* ==========================================================================
7. АВТО-ГЕНЕРИРУЕМЫЙ КРЕСТИК (.z-modal-auto-close и .z-modal-banner-close)
     ========================================================================== */
  .z-modal-auto-close {
    position: fixed !important; top: var(--modal-screen-close-top, 24px) !important; right: var(--modal-screen-close-right, 24px) !important;
    width: var(--modal-screen-close-size, 44px) !important; height: var(--modal-screen-close-size, 44px) !important;
    padding: 0 !important; margin: 0 !important;
    border: 1px solid color-mix(in srgb, var(--modal-screen-close-color) 20%, transparent) !important;
    border-radius: 50% !important; background: var(--modal-screen-close-bg) !important; color: var(--modal-screen-close-color) !important;
    backdrop-filter: var(--blur-3, blur(8px)); -webkit-backdrop-filter: var(--blur-3, blur(8px));
    display: inline-flex !important; align-items: center !important; justify-content: center !important;
    cursor: pointer !important; z-index: 999999 !important;
    opacity: 0; visibility: hidden; pointer-events: none; transform: scale(0.85);
    transition: opacity 0.25s ease, transform 0.25s ease, background 0.25s ease, visibility 0.25s linear !important;
  }
  .z-modal-ready.is-open .z-modal-auto-close { opacity: 1; visibility: visible; pointer-events: auto; transform: scale(1); }
  .z-modal-ready.is-closing .z-modal-auto-close { opacity: 0; visibility: hidden; pointer-events: none; transform: scale(0.85); }
  @media (hover: hover) and (pointer: fine) {
    .z-modal-ready.is-open .z-modal-auto-close:hover { background: var(--modal-screen-close-bg-hover) !important; transform: scale(1.08) rotate(90deg); }
  }
  .z-modal-banner-close {
    position: absolute !important; top: 12px !important; right: 12px !important;
    width: 32px !important; height: 32px !important; padding: 0 !important; margin: 0 !important;
    border: none !important; border-radius: 50% !important;
    background: color-mix(in srgb, var(--dark-700, #151625) 12%, transparent) !important; color: var(--dark-700, #151625) !important;
    display: inline-flex !important; align-items: center !important; justify-content: center !important;
    cursor: pointer !important; z-index: 100 !important; pointer-events: none; opacity: 0;
    transition: opacity 0.25s ease, transform 0.25s ease, background 0.25s ease !important;
  }
  .z-modal-banner.is-open .z-modal-banner-close { opacity: 1; pointer-events: auto !important; }
  @media (hover: hover) and (pointer: fine) {
    .z-modal-banner.is-open .z-modal-banner-close:hover { background: color-mix(in srgb, var(--dark-700, #151625) 22%, transparent) !important; transform: scale(1.08) rotate(90deg); }
  }${closeIconCss}
${cs}

${ojs}
(function () {
  function initZeroModalSystem() {
    if (window.__zeroModalInited) return;
    window.__zeroModalInited = true;

    const DEFAULT_MODAL_RULES = ${rulesBlock};
    const MODAL_RULES = Array.isArray(window.ZERO_MODAL_RULES)
      ? [...window.ZERO_MODAL_RULES, ...DEFAULT_MODAL_RULES]
      : DEFAULT_MODAL_RULES;
${masterSyncSnippet}
    const RESERVED_MODIFIERS = /^(?:uc-)?modal-(?:close(?:-true)?|in-[a-z]+|out-[a-z]+|open|ready|drop-(?:dim|clear))$/i;
    const rawCandidates = Array.from(document.querySelectorAll('[class*="uc-modal-"], [class*="modal-"], [data-modal-id]'));
    const modals = rawCandidates.filter(el => {
      if (el.closest('.t396__artboard')) return false;
      if (el.hasAttribute('data-modal-id')) return true;
      return Array.from(el.classList).some(cls => /^(?:uc-)?modal-(.+)$/i.test(cls) && !RESERVED_MODIFIERS.test(cls));
    });
    if (!modals.length) return;

    let zCounter = 999990, openStack = [], isScrollLocked = false, isEscBound = false, isDropScrollBound = false;
    let touchStartY = 0, isInternalResize = false, resizeRaf = null, scrollTrackRaf = null, scrollTrackUntil = 0;

    const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const parseBool = (val) => {
      if (typeof val === 'boolean') return val;
      if (val === null || val === undefined) return null;
      const s = String(val).trim().toLowerCase();
      return (s === '1' || s === 'true' || s === 'yes' || s === 'on') ? true : ((s === '0' || s === 'false' || s === 'no' || s === 'off') ? false : null);
    };
    const formatIconValue = (val) => {
      if (!val) return '';
      const v = val.trim();
      if (v.startsWith('var(') || v.startsWith('url(')) return v;
      if (v.startsWith('--')) return 'var(' + v + ')';
      if (/^(https?:|\\/|data:)/i.test(v) || /\\.(svg|png|webp|jpg|jpeg)(\\?.*)?$/i.test(v)) return 'url("' + v + '")';
      return 'var(--' + v + ')';
    };

    function findRuleForModal(modal) {
      const classList = Array.from(modal.classList);
      return MODAL_RULES.find(rule => {
        if (!rule || !rule.target) return false;
        const targets = Array.isArray(rule.target) ? rule.target : String(rule.target).split(',');
        return targets.some(rawTarget => {
          const clean = rawTarget.replace(/^\\./, '').trim();
          if (!clean) return false;
          const withoutUc = clean.replace(/^uc-/, '');
          return [clean, withoutUc, 'uc-' + withoutUc].some(pattern => {
            if (pattern.includes('*')) {
              const escaped = pattern.replace(/[.+?^\${}()|[\\]\\\\]/g, '\\\\$&').replace(/\\*/g, '.*');
              return classList.some(cls => new RegExp('^' + escaped + '$', 'i').test(cls));
            }
            return classList.includes(pattern);
          });
        });
      }) || null;
    }

    const getStorageKey = (modal, rule) => 'z_modal_seen_' + (modal.getAttribute('data-modal-id') || modal.dataset.autoModalKey || modal.id || (rule && rule.target) || 'default');
    function isSuppressedByStorage(modal, rule) {
      if (!rule || (!rule.once && !rule.onceDays)) return false;
      const key = getStorageKey(modal, rule);
      try {
        if (rule.once === 'session') return sessionStorage.getItem(key) === '1';
        const raw = localStorage.getItem(key);
        if (!raw) return false;
        const exp = Number(raw);
        if (!isNaN(exp) && Date.now() < exp) return true;
        localStorage.removeItem(key);
      } catch (e) {}
      return false;
    }
    function markClosedInStorage(modal, rule) {
      if (!rule || (!rule.once && !rule.onceDays)) return;
      const key = getStorageKey(modal, rule);
      try {
        if (rule.once === 'session') sessionStorage.setItem(key, '1');
        else localStorage.setItem(key, String(Date.now() + (typeof rule.onceDays === 'number' ? rule.onceDays : 1) * 86400000));
      } catch (e) {}
    }

    let hasAnyDropdown = false;
    modals.forEach((modal) => {
      modal.classList.add('z-modal-ready');
      modal.setAttribute('data-lenis-prevent', '');
      const rule = findRuleForModal(modal);
      modal._modalRule = rule;
      const classList = Array.from(modal.classList);
      const isDropClass = classList.some(c => /^(?:uc-)?modal-drop/i.test(c) && !RESERVED_MODIFIERS.test(c));
      const isBannerClass = classList.some(c => /^(?:uc-)?modal-banner/i.test(c));
      const isDropdown = (rule && rule.mode === 'dropdown') || (!rule && isDropClass) || (rule && rule.mode !== 'modal' && rule.mode !== 'banner' && isDropClass);
      const isBanner = !isDropdown && ((rule && rule.mode === 'banner') || (!rule && isBannerClass) || (rule && rule.mode !== 'modal' && isBannerClass));

      if (isDropdown) {
        hasAnyDropdown = true;
        modal.classList.add('z-modal-dropdown');
        modal._isDropdown = true;
        if (!modal.hasAttribute('data-modal-lock-scroll')) modal.setAttribute('data-modal-lock-scroll', '0');
        if (rule && rule.align && !modal.hasAttribute('data-modal-align')) modal.setAttribute('data-modal-align', rule.align);
        if (rule && rule.offset !== undefined && !modal.hasAttribute('data-modal-offset')) modal.setAttribute('data-modal-offset', typeof rule.offset === 'number' ? rule.offset + 'px' : String(rule.offset));
        if (rule && typeof rule.backdrop === 'boolean' && !modal.hasAttribute('data-modal-backdrop')) modal.setAttribute('data-modal-backdrop', rule.backdrop ? '1' : '0');
        const bridge = document.createElement('div');
        bridge.className = 'z-modal-drop-bridge';
        modal.appendChild(bridge);
        modal._dropBridge = bridge;
      } else if (isBanner) {
        modal.classList.add('z-modal-banner');
        modal._isBanner = true;
        modal.setAttribute('data-modal-lock-scroll', '0');
        if (!modal.hasAttribute('data-modal-align')) modal.setAttribute('data-modal-align', (rule && rule.align) || 'bottom-center');
      } else if (rule && rule.align && !modal.hasAttribute('data-modal-align')) {
        modal.setAttribute('data-modal-align', rule.align);
      }

      if (rule) {
        if (rule.in && !modal.hasAttribute('data-modal-in')) modal.setAttribute('data-modal-in', rule.in);
        if (rule.out && !modal.hasAttribute('data-modal-out')) modal.setAttribute('data-modal-out', rule.out);
        if (rule.inMob && !modal.hasAttribute('data-modal-in-mob')) modal.setAttribute('data-modal-in-mob', rule.inMob);
        if (rule.outMob && !modal.hasAttribute('data-modal-out-mob')) modal.setAttribute('data-modal-out-mob', rule.outMob);
        if (typeof rule.lockScroll === 'boolean') modal.setAttribute('data-modal-lock-scroll', rule.lockScroll ? '1' : '0');
        if (typeof rule.closeOnBackdrop === 'boolean') modal.style.setProperty('--modal-close-on-backdrop', rule.closeOnBackdrop ? '1' : '0');
      }

      const extractedKeys = new Set();
      for (const cls of classList) {
        if (RESERVED_MODIFIERS.test(cls)) continue;
        const popMatch = cls.match(/^(?:uc-)?modal-pop-up-?(.+)$/i);
        if (popMatch && popMatch[1]) {
          const shortKey = popMatch[1].toLowerCase();
          extractedKeys.add(shortKey); extractedKeys.add('pop-up-' + shortKey); extractedKeys.add('pop-up' + shortKey);
          if (!modal.dataset.autoModalKey) modal.dataset.autoModalKey = shortKey;
          continue;
        }
        const namedMatch = cls.match(/^(?:uc-)?modal-(.+)$/i);
        if (namedMatch && namedMatch[1]) {
          const fullKey = namedMatch[1].toLowerCase();
          extractedKeys.add(fullKey);
          if (!modal.dataset.autoModalKey) modal.dataset.autoModalKey = fullKey;
        }
      }
      modal._modalKeys = Array.from(extractedKeys);

      const hasCustomClose = modal.querySelector('.modal-close, .uc-modal-close, .modal-close-true, .uc-modal-close-true, [data-modal-close], a[href="#close-modal"]');
      if (!hasCustomClose && !isDropdown) {
        const autoCloseBtn = document.createElement('button');
        autoCloseBtn.type = 'button';
        autoCloseBtn.setAttribute('aria-label', 'Закрыть окно');
        autoCloseBtn.innerHTML = \`\n${closeIconHtmlCode}\n        \`;
        if (isBanner) { autoCloseBtn.className = 'z-modal-banner-close'; (modal.querySelector('.t396__artboard') || modal).appendChild(autoCloseBtn); }
        else { autoCloseBtn.className = 'z-modal-auto-close'; modal.appendChild(autoCloseBtn); }
      }
      document.body.appendChild(modal);
    });

    const toMs = (str) => {
      if (!str) return 450;
      const val = parseFloat(str.trim());
      return isNaN(val) ? 450 : (str.includes('ms') ? val : val * 1000);
    };
    const getAttrParam = (modal, ad, am) => ((window.innerWidth <= 960 && modal.getAttribute(am)) ? modal.getAttribute(am) : (modal.getAttribute(ad) || '')).trim();
    const getParam = (modal, cssVar, ad, am, fb) => getAttrParam(modal, ad, am) || getComputedStyle(modal).getPropertyValue(cssVar).trim().replace(/['"]/g, '') || fb;

    function getTransformState(type, modal) {
      const cs = getComputedStyle(modal);
      const shift = cs.getPropertyValue('--modal-shift').trim() || '60px';
      const sc = cs.getPropertyValue('--modal-scale-center').trim() || '0.92';
      const sz = cs.getPropertyValue('--modal-scale-zoom').trim() || '0.65';
      switch (type) {
        case 'up':     return { x: '0px', y: shift, scale: '1', rot: '0deg', blur: '0px' };
        case 'down':   return { x: '0px', y: '-' + shift, scale: '1', rot: '0deg', blur: '0px' };
        case 'left':   return { x: shift, y: '0px', scale: '1', rot: '0deg', blur: '0px' };
        case 'right':  return { x: '-' + shift, y: '0px', scale: '1', rot: '0deg', blur: '0px' };
        case 'zoom':   return { x: '0px', y: '0px', scale: sz, rot: '0deg', blur: '0px' };
        case 'shrink': return { x: '0px', y: '0px', scale: '0.5', rot: '0deg', blur: '0px' };
        case 'blur':   return { x: '0px', y: '16px', scale: '0.96', rot: '0deg', blur: '12px' };
        case 'tilt':   return { x: '0px', y: '40px', scale: '0.96', rot: '3deg', blur: '0px' };
        default:       return { x: '0px', y: '0px', scale: sc, rot: '0deg', blur: '0px' };
      }
    }
    const applyTransformVars = (modal, st) => {
      modal.style.setProperty('--m-x', st.x); modal.style.setProperty('--m-y', st.y);
      modal.style.setProperty('--m-scale', st.scale); modal.style.setProperty('--m-rot', st.rot); modal.style.setProperty('--m-blur', st.blur);
    };

    function shouldLockScroll(modal) {
      if (modal._isBanner) return false;
      const attr = modal.getAttribute('data-modal-lock-scroll');
      if (attr !== null) return attr.trim() !== '0' && attr.trim().toLowerCase() !== 'false';
      if (modal._isDropdown) return false;
      const cssVal = getComputedStyle(modal).getPropertyValue('--modal-lock-scroll').trim();
      return cssVal !== '0' && cssVal.toLowerCase() !== 'false';
    }
    function findScrollableTarget(startNode, boundaryModal) {
      let el = startNode;
      while (el && el !== document.body && el !== document.documentElement) {
        const s = getComputedStyle(el);
        if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) return el;
        if (el === boundaryModal) break;
        el = el.parentElement;
      }
      return null;
    }
    function handleBlockedScroll(e, deltaY) {
      const locking = openStack.filter(shouldLockScroll);
      const topModal = locking[locking.length - 1];
      if (!topModal) return;
      if (!topModal.contains(e.target)) { if (e.cancelable) e.preventDefault(); return; }
      const sc = findScrollableTarget(e.target, topModal);
      if (!sc) { if (e.cancelable) e.preventDefault(); return; }
      if ((deltaY < 0 && sc.scrollTop <= 0) || (deltaY > 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1)) { if (e.cancelable) e.preventDefault(); }
    }
    const onBlockedWheel = (e) => handleBlockedScroll(e, e.deltaY);
    const onBlockedTouchStart = (e) => { if (e.touches.length === 1) touchStartY = e.touches[0].clientY; };
    const onBlockedTouchMove = (e) => { if (e.touches.length === 1) handleBlockedScroll(e, touchStartY - e.touches[0].clientY); };

    function syncScrollLock() {
      const needsLock = openStack.some(shouldLockScroll);
      if (needsLock === isScrollLocked) return;
      isScrollLocked = needsLock;
      const html = document.documentElement;
      if (needsLock) {
        const sb = window.innerWidth - html.clientWidth;
        document.body.style.paddingRight = sb > 0 ? sb + 'px' : '';
        html.classList.add('z-modal-scroll-locked');
        if (html.classList.contains('lenis')) html.classList.add('lenis-stopped');
        if (window.lenis && typeof window.lenis.stop === 'function') window.lenis.stop();
        window.addEventListener('wheel', onBlockedWheel, { passive: false });
        window.addEventListener('touchstart', onBlockedTouchStart, { passive: true });
        window.addEventListener('touchmove', onBlockedTouchMove, { passive: false });
      } else {
        window.removeEventListener('wheel', onBlockedWheel);
        window.removeEventListener('touchstart', onBlockedTouchStart);
        window.removeEventListener('touchmove', onBlockedTouchMove);
        html.classList.remove('z-modal-scroll-locked', 'lenis-stopped');
        document.body.style.paddingRight = '';
        if (window.lenis && typeof window.lenis.start === 'function') window.lenis.start();
      }
    }

    function onEscKeydown(e) {
      if (e.key !== 'Escape' || !openStack.length) return;
      for (let i = openStack.length - 1; i >= 0; i--) {
        const c = openStack[i], r = c._modalRule;
        if (r && typeof r.closeOnEsc === 'boolean' ? r.closeOnEsc : !c._isBanner) { closeModal(c, true); break; }
      }
    }
    const onDropdownScroll = () => { syncOpenDropdowns(false); trackDropdownsDuringScroll(); };
    function syncActiveListeners() {
      const hasOpen = openStack.length > 0;
      if (hasOpen !== isEscBound) { isEscBound = hasOpen; document[hasOpen ? 'addEventListener' : 'removeEventListener']('keydown', onEscKeydown); }
      const hasOpenDrop = openStack.some(m => m._isDropdown);
      if (hasOpenDrop !== isDropScrollBound) {
        isDropScrollBound = hasOpenDrop;
        if (hasOpenDrop) window.addEventListener('scroll', onDropdownScroll, { passive: true });
        else window.removeEventListener('scroll', onDropdownScroll);
      }
    }

    function getDropdownBackdropEnabled(modal, triggerEl) {
      if (triggerEl) {
        const tVal = parseBool(triggerEl.getAttribute('data-modal-backdrop'));
        if (tVal !== null) return tVal;
        const host = triggerEl.closest('.tn-elem');
        if (host) { const hVal = parseBool(host.getAttribute('data-modal-backdrop')); if (hVal !== null) return hVal; }
      }
      if (modal.classList.contains('modal-drop-dim')) return true;
      if (modal.classList.contains('modal-drop-clear')) return false;
      const mVal = parseBool(modal.getAttribute('data-modal-backdrop'));
      if (mVal !== null) return mVal;
      return parseBool(getComputedStyle(modal).getPropertyValue('--modal-drop-backdrop').trim()) === true;
    }

    function measureDropdownContent(modal) {
      const t396 = modal.querySelector('.t396'), artboard = modal.querySelector('.t396__artboard');
      if (!t396 || !artboard) return null;
      const wasOpen = modal.classList.contains('is-open');
      if (!wasOpen) { modal.classList.add('is-measuring'); isInternalResize = true; window.dispatchEvent(new Event('resize')); isInternalResize = false; }
      const t396Rect = t396.getBoundingClientRect();
      const elems = Array.from(artboard.querySelectorAll('.t396__elem')).filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none'; });
      let minL = Infinity, maxR = -Infinity, minT = Infinity, maxB = -Infinity;
      elems.forEach(el => { const r = el.getBoundingClientRect(); if (r.left < minL) minL = r.left; if (r.right > maxR) maxR = r.right; if (r.top < minT) minT = r.top; if (r.bottom > maxB) maxB = r.bottom; });
      if (!wasOpen) modal.classList.remove('is-measuring');
      if (!isFinite(minL)) { const ab = artboard.getBoundingClientRect(); return { offsetX: ab.left - t396Rect.left, offsetY: ab.top - t396Rect.top, width: ab.width, height: ab.height }; }
      return { offsetX: minL - t396Rect.left, offsetY: minT - t396Rect.top, width: maxR - minL, height: maxB - minT };
    }

    function positionDropdown(modal, triggerEl, forceMeasure) {
      if (!modal || !triggerEl) return;
      const t396 = modal.querySelector('.t396'); if (!t396) return;
      const rule = modal._modalRule || {};
      const headerSel = (triggerEl.getAttribute('data-modal-header') || rule.headerSelector || '.uc-menu-fixed').trim();
      const headerEl = headerSel ? document.querySelector(headerSel) : null;
      const trigBox = triggerEl.closest('.tn-elem') || triggerEl, trigRect = trigBox.getBoundingClientRect();
      if (headerEl && headerEl.contains(trigBox)) {
        const hRect = headerEl.getBoundingClientRect();
        if (headerEl.classList.contains('menu-hidden-up') || headerEl.classList.contains('menu-hidden-down') || hRect.bottom <= 2) {
          if (modal.classList.contains('is-open')) closeModal(modal, false); return;
        }
      }
      if (forceMeasure || !modal._dropMetrics) modal._dropMetrics = measureDropdownContent(modal);
      const m = modal._dropMetrics; if (!m) return;
      const cs = getComputedStyle(modal), hostEl = triggerEl.closest('.tn-elem');
      const rawOffset = triggerEl.getAttribute('data-modal-offset') || (hostEl && hostEl.getAttribute('data-modal-offset')) || modal.getAttribute('data-modal-offset') || cs.getPropertyValue('--modal-drop-offset').trim() || '12px';
      const offsetPx = parseFloat(rawOffset) || 0, edgePad = parseFloat(cs.getPropertyValue('--modal-drop-edge-pad').trim()) || 16;
      const anchorBottom = (headerEl && headerEl.contains(trigBox)) ? headerEl.getBoundingClientRect().bottom : trigRect.bottom;
      const targetTop = anchorBottom + offsetPx;
      const align = (triggerEl.getAttribute('data-modal-align') || (hostEl && hostEl.getAttribute('data-modal-align')) || modal.getAttribute('data-modal-align') || cs.getPropertyValue('--modal-drop-align').trim() || 'trigger-center').toLowerCase();
      const vw = window.innerWidth;
      let targetLeft = align === 'center' ? (vw - m.width) / 2 : (align === 'trigger-left' ? trigRect.left : (align === 'trigger-right' ? trigRect.right - m.width : trigRect.left + trigRect.width / 2 - m.width / 2));
      if (targetLeft + m.width > vw - edgePad) targetLeft = vw - edgePad - m.width;
      if (targetLeft < edgePad) targetLeft = edgePad;
      t396.style.left = Math.round(targetLeft - m.offsetX) + 'px';
      t396.style.top = Math.round(targetTop - m.offsetY) + 'px';
      if (modal._dropBridge) {
        const bTop = Math.min(trigRect.bottom, anchorBottom) - 2, bH = Math.max(8, targetTop - bTop + 6);
        const bLeft = Math.min(trigRect.left, targetLeft), bRight = Math.max(trigRect.right, targetLeft + m.width);
        modal._dropBridge.style.top = Math.round(bTop) + 'px'; modal._dropBridge.style.left = Math.round(bLeft) + 'px';
        modal._dropBridge.style.width = Math.round(bRight - bLeft) + 'px'; modal._dropBridge.style.height = Math.round(bH) + 'px';
      }
    }

    const scheduleDropdownClose = (modal) => { clearTimeout(modal._hoverCloseTimer); const v = parseFloat(getComputedStyle(modal).getPropertyValue('--modal-drop-close-delay')); modal._hoverCloseTimer = setTimeout(() => closeModal(modal, false), isNaN(v) ? 180 : v); };
    const cancelDropdownClose = (modal) => clearTimeout(modal._hoverCloseTimer);
    const setTriggerActiveState = (el, active) => { if (!el) return; el.classList.toggle('is-modal-active', active); const h = el.closest('.tn-elem'); if (h && h !== el) h.classList.toggle('is-modal-active', active); };
    const syncOpenDropdowns = (fm) => openStack.forEach(m => { if (m._isDropdown && m._activeTrigger) positionDropdown(m, m._activeTrigger, fm); });
    const trackDropdownsDuringScroll = () => {
      scrollTrackUntil = performance.now() + 450; if (scrollTrackRaf) return;
      const step = (now) => { if (!isDropScrollBound || now > scrollTrackUntil) { scrollTrackRaf = null; return; } syncOpenDropdowns(false); scrollTrackRaf = requestAnimationFrame(step); };
      scrollTrackRaf = requestAnimationFrame(step);
    };
    if (hasAnyDropdown) {
      window.addEventListener('resize', () => {
        if (isInternalResize || resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => { resizeRaf = null; modals.forEach(m => { if (m._isDropdown) m._dropMetrics = null; }); if (isDropScrollBound) syncOpenDropdowns(true); });
      }, { passive: true });
    }

    function openModal(modal, triggerEl) {
      if (!modal) return;
      if (modal._isDropdown) {
        cancelDropdownClose(modal);
        openStack.filter(m => m._isDropdown && m !== modal).forEach(other => { cancelDropdownClose(other); closeModal(other, false); });
        const activeTrig = triggerEl || modal._activeTrigger || modal._defaultTrigger;
        if (modal._activeTrigger && modal._activeTrigger !== activeTrig) setTriggerActiveState(modal._activeTrigger, false);
        modal._activeTrigger = activeTrig;
        modal.classList.toggle('has-backdrop', getDropdownBackdropEnabled(modal, activeTrig));
        if (modal.classList.contains('is-open')) { if (activeTrig) { setTriggerActiveState(activeTrig, true); positionDropdown(modal, activeTrig, false); } return; }
      } else if (modal.classList.contains('is-open')) return;

      clearTimeout(modal._closeTimer); clearTimeout(modal._animTimer); modal.classList.remove('is-closing');
      const customDurIn = getAttrParam(modal, 'data-modal-dur-in', 'data-modal-dur-in-mob');
      if (customDurIn) modal.style.setProperty('--modal-dur-in', customDurIn); else modal.style.removeProperty('--modal-dur-in');
      const inType = getParam(modal, '--modal-in', 'data-modal-in', 'data-modal-in-mob', modal._isDropdown ? 'down' : 'center');
      modal._lastInType = inType;
      applyTransformVars(modal, getTransformState(inType, modal));

      if (!modal._isDropdown) { zCounter += 1; modal.style.zIndex = String(zCounter); modal.scrollTop = 0; }
      else if (modal._activeTrigger) { positionDropdown(modal, modal._activeTrigger, true); setTriggerActiveState(modal._activeTrigger, true); }

      modal.classList.add('is-preparing', 'is-animating');
      if (!openStack.includes(modal)) openStack.push(modal);
      syncScrollLock(); syncActiveListeners();
      if (!modal._isDropdown) { isInternalResize = true; window.dispatchEvent(new Event('resize')); isInternalResize = false; }

      const waitInMs = toMs(getComputedStyle(modal).getPropertyValue('--modal-dur-in'));
      requestAnimationFrame(() => {
        void modal.offsetWidth;
        requestAnimationFrame(() => {
          modal.classList.remove('is-preparing'); modal.classList.add('is-open');
          modal._animTimer = setTimeout(() => modal.classList.remove('is-animating'), waitInMs + 40);
        });
      });
    }

    function closeModal(modal, byUser) {
      if (!modal || (!modal.classList.contains('is-open') && !modal.classList.contains('is-preparing'))) return;
      clearTimeout(modal._animTimer); modal.classList.remove('is-animating');
      if (modal._isDropdown) { cancelDropdownClose(modal); if (modal._activeTrigger) setTriggerActiveState(modal._activeTrigger, false); }
      if (byUser && modal._modalRule) markClosedInStorage(modal, modal._modalRule);
      const customDurOut = getAttrParam(modal, 'data-modal-dur-out', 'data-modal-dur-out-mob');
      if (customDurOut) modal.style.setProperty('--modal-dur-out', customDurOut); else modal.style.removeProperty('--modal-dur-out');
      const inType = modal._lastInType || getParam(modal, '--modal-in', 'data-modal-in', 'data-modal-in-mob', modal._isDropdown ? 'down' : 'center');
      const outType = getParam(modal, '--modal-out', 'data-modal-out', 'data-modal-out-mob', 'reverse');
      const invMap = { up: 'down', down: 'up', left: 'right', right: 'left', zoom: 'zoom-out', center: 'zoom-out', blur: 'blur', tilt: 'down' };
      let exitState;
      if (outType === 'reverse') exitState = getTransformState(inType, modal);
      else if (outType === 'invert') { const inv = invMap[inType] || 'center'; exitState = inv === 'zoom-out' ? { x: '0px', y: '0px', scale: '1.16', rot: '0deg', blur: '0px' } : getTransformState(inv, modal); }
      else if (outType === 'zoom') exitState = { x: '0px', y: '0px', scale: '1.16', rot: '0deg', blur: '0px' };
      else exitState = getTransformState(outType, modal);
      applyTransformVars(modal, exitState);
      modal.classList.remove('is-open', 'is-preparing'); modal.classList.add('is-closing');
      openStack = openStack.filter(item => item !== modal);
      syncScrollLock(); syncActiveListeners();
      const waitMs = toMs(getComputedStyle(modal).getPropertyValue('--modal-dur-out'));
      clearTimeout(modal._closeTimer); modal._closeTimer = setTimeout(() => modal.classList.remove('is-closing'), waitMs + 30);
    }

    function resolveModal(targetStr) {
      if (!targetStr) return null;
      const clean = targetStr.replace(/^#/, '').trim(), lower = clean.toLowerCase();
      if (lower === '' || lower === 'modal' || lower === 'uc-modal') return modals.find(m => (!m._modalKeys || !m._modalKeys.length) && !m.hasAttribute('data-modal-id')) || modals[0] || null;
      const byId = document.getElementById(clean); if (byId && byId.classList.contains('z-modal-ready')) return byId;
      const key = lower.replace(/^(?:uc-)?modal-?/, '');
      return modals.find(m => { const a = (m.getAttribute('data-modal-id') || '').trim().toLowerCase(); return a === lower || a === key; }) || modals.find(m => Array.isArray(m._modalKeys) && m._modalKeys.includes(key)) || null;
    }

    function attachChevronIfNeeded(triggerEl, modal) {
      const host = triggerEl.closest('.tn-elem') || triggerEl;
      if (triggerEl.classList.contains('no-chevron') || host.classList.contains('no-chevron')) return;
      const attrVal = parseBool(triggerEl.getAttribute('data-modal-chevron')) ?? parseBool(host.getAttribute('data-modal-chevron'));
      const ruleVal = modal._modalRule && typeof modal._modalRule.chevron === 'boolean' ? modal._modalRule.chevron : null;
      const cssVal = parseBool(getComputedStyle(document.documentElement).getPropertyValue('--modal-drop-chevron'));
      if (!(attrVal !== null ? attrVal : (ruleVal !== null ? ruleVal : (cssVal !== false)))) return;
      const box = triggerEl.querySelector('.tn-atom__button-content') || (triggerEl.tagName === 'A' ? triggerEl : null) || triggerEl.querySelector('a') || triggerEl.querySelector('.tn-atom') || triggerEl;
      if (!box || box.querySelector('.z-modal-chevron')) return;
      const ch = document.createElement('span'); ch.className = 'z-modal-chevron'; ch.setAttribute('aria-hidden', 'true');
      const ga = (n) => triggerEl.getAttribute(n) || host.getAttribute(n);
      if (ga('data-chevron-size')) ch.style.setProperty('--chevron-size', ga('data-chevron-size'));
      if (ga('data-chevron-gap')) ch.style.setProperty('--chevron-gap', ga('data-chevron-gap'));
      if (ga('data-chevron-color')) ch.style.setProperty('--chevron-color', ga('data-chevron-color').startsWith('--') ? 'var(' + ga('data-chevron-color') + ')' : ga('data-chevron-color'));
      if (ga('data-chevron-color-active')) ch.style.setProperty('--chevron-color-active', ga('data-chevron-color-active').startsWith('--') ? 'var(' + ga('data-chevron-color-active') + ')' : ga('data-chevron-color-active'));
      if (ga('data-chevron-icon')) ch.style.setProperty('--chevron-icon', formatIconValue(ga('data-chevron-icon')));
      box.appendChild(ch);
    }

    if (hasAnyDropdown) {
      Array.from(document.querySelectorAll('[data-modal-open], a[href^="#modal"], a[href^="#uc-modal"], .open-modal')).forEach(trigger => {
        if (trigger.dataset.zDropBound === '1') return;
        const tm = resolveModal(trigger.getAttribute('data-modal-open') || trigger.getAttribute('href') || '');
        if (!tm || !tm._isDropdown) return;
        trigger.dataset.zDropBound = '1'; if (!tm._defaultTrigger) tm._defaultTrigger = trigger;
        attachChevronIfNeeded(trigger, tm);
        const host = trigger.closest('.tn-elem') || trigger;
        const mode = (trigger.getAttribute('data-modal-trigger') || host.getAttribute('data-modal-trigger') || (tm._modalRule && tm._modalRule.trigger) || 'hover').toLowerCase();
        if (mode === 'hover') {
          host.addEventListener('mouseenter', () => { if (canHover()) openModal(tm, trigger); });
          host.addEventListener('mouseleave', () => { if (canHover()) scheduleDropdownClose(tm); });
        }
      });
      modals.forEach(modal => {
        if (!modal._isDropdown || modal._dropEventsBound) return;
        modal._dropEventsBound = true;
        modal.addEventListener('mouseover', (e) => {
          if (!canHover()) return;
          if (e.target.closest('.t396__elem, .z-modal-drop-bridge')) cancelDropdownClose(modal);
          else if (modal.classList.contains('has-backdrop') && modal.classList.contains('is-open')) scheduleDropdownClose(modal);
        });
        modal.addEventListener('mouseleave', () => { if (canHover()) scheduleDropdownClose(modal); });
      });
    }

    modals.forEach((modal) => {
      const rule = modal._modalRule;
      if (!rule || !rule.trigger || rule.trigger === 'click' || rule.trigger === 'hover' || isSuppressedByStorage(modal, rule)) return;
      const delay = typeof rule.delay === 'number' ? rule.delay : 0;
      let triggered = false;
      const fire = () => { if (triggered) return; triggered = true; setTimeout(() => { if (!isSuppressedByStorage(modal, rule)) openModal(modal); }, delay); };
      if (rule.trigger === 'auto') { if (document.readyState === 'complete') fire(); else window.addEventListener('load', fire, { once: true }); }
      else if (rule.trigger === 'scroll') {
        const raw = String(rule.scrollDepth || '40%').trim(), isPct = raw.endsWith('%'), val = parseFloat(raw) || 40;
        const onScroll = () => {
          if (triggered) { window.removeEventListener('scroll', onScroll); return; }
          const st = window.scrollY || document.documentElement.scrollTop, max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          if ((isPct ? (st / max) * 100 : st) >= val) { window.removeEventListener('scroll', onScroll); fire(); }
        };
        window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
      } else if (rule.trigger === 'exit') {
        const onOut = (e) => { if (e.clientY <= 5) { document.removeEventListener('mouseout', onOut); fire(); } };
        document.addEventListener('mouseout', onOut);
      } else if (rule.trigger === 'idle') {
        const idleMs = typeof rule.idleTime === 'number' ? rule.idleTime : 15000;
        let t; const reset = () => { if (triggered) return; clearTimeout(t); t = setTimeout(() => { ['mousemove', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.removeEventListener(ev, reset)); fire(); }, idleMs); };
        ['mousemove', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, reset, { passive: true })); reset();
      }
    });

    document.addEventListener('click', function (e) {
      const closeBtn = e.target.closest('.z-modal-banner-close, .z-modal-auto-close, .uc-modal-close, .modal-close, .uc-modal-close-true, .modal-close-true, [data-modal-close], a[href="#close-modal"]');
      if (closeBtn) { const pm = closeBtn.closest('.z-modal-ready'); if (pm) { e.preventDefault(); closeModal(pm, true); return; } }
      const trigger = e.target.closest('[data-modal-open], a[href^="#modal"], a[href^="#uc-modal"], .open-modal');
      if (trigger) {
        const tm = resolveModal(trigger.getAttribute('data-modal-open') || trigger.getAttribute('href') || 'modal');
        if (tm) {
          if (tm._isDropdown) {
            const href = (trigger.getAttribute('href') || '').trim();
            if (href && href !== '#' && !href.startsWith('#modal') && !href.startsWith('#uc-modal') && tm.classList.contains('is-open')) return;
            e.preventDefault();
            if (tm.classList.contains('is-open') && tm._activeTrigger === trigger) closeModal(tm, false);
            else openModal(tm, trigger);
            return;
          }
          e.preventDefault(); openModal(tm, trigger); return;
        }
      }
      if (isDropScrollBound && !e.target.closest('.z-modal-dropdown .t396__elem')) openStack.filter(m => m._isDropdown).forEach(d => closeModal(d, false));
      const cm = e.target.closest('.z-modal-ready');
      if (cm && !cm._isBanner && !cm._isDropdown && !e.target.closest('.t396__elem')) {
        const allow = getComputedStyle(cm).getPropertyValue('--modal-close-on-backdrop').trim();
        if (allow !== '0' && allow !== 'false') closeModal(cm, true);
      }
    });

    window.ZeroModal = {
      open: (id, triggerEl) => { const m = resolveModal(String(id)); if (m) openModal(m, triggerEl || null); },
      close: (id) => { const m = id ? resolveModal(String(id)) : openStack[openStack.length - 1]; if (m) closeModal(m, true); },
      closeAll: () => [...openStack].forEach(m => closeModal(m, true))
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initZeroModalSystem);
  else initZeroModalSystem();
})();
${cjs}`;
    }

    function updateAll() {
      const code = buildProductionCode();
      $('tcCodeOutput').textContent = code;
      $('tcCodeSize').textContent = `${(new Blob([code]).size / 1024).toFixed(1)} KB`;
      updatePreviewVisuals();
    }

    function copyText(text, btn, defaultLabel) {
      const done = () => {
        const span = btn.querySelector('span') || btn;
        const orig = defaultLabel || span.textContent;
        span.textContent = 'Скопировано!';
        setTimeout(() => { span.textContent = orig; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      else fallbackCopy(text, done);
    }
    function fallbackCopy(text, cb) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); cb();
    }

    rootEl.querySelectorAll('.tc-mg-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        rootEl.querySelectorAll('.tc-mg-tab').forEach(t => t.classList.remove('is-active'));
        rootEl.querySelectorAll('.tc-mg-tab-body').forEach(p => p.classList.remove('is-active'));
        tab.classList.add('is-active');
        rootEl.querySelector(`[data-tab-panel="${tab.dataset.tab}"]`).classList.add('is-active');
      });
    });

    const bindSection = (sectionKey, id, key, transform = v => v) => {
      const el = $(id);
      const evt = (el.type === 'checkbox' || el.tagName === 'SELECT') ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state[sectionKey][key] = transform(el.type === 'checkbox' ? el.checked : el.value);
        syncFormFromState(); updateAll();
      });
    };

    bindSection('global', 'gUseRootTokens', 'useRootTokens');
    bindSection('global', 'gBgToken', 'bgToken');
    bindSection('global', 'gBgColorPicker', 'bgColor');
    bindSection('global', 'gBgColorText', 'bgColor');
    bindSection('global', 'gBgOpacity', 'bgOpacity', Number);
    bindSection('global', 'gBlur', 'blur', Number);
    bindSection('global', 'gIn', 'inType');
    bindSection('global', 'gOut', 'outType');
    bindSection('global', 'gDurIn', 'durIn', Number);
    bindSection('global', 'gDurOut', 'durOut', Number);
    bindSection('global', 'gShift', 'shift', Number);
    bindSection('global', 'gEase', 'ease');
    bindSection('global', 'gBackdropClose', 'backdropClose');
    bindSection('global', 'gLockScroll', 'lockScroll');
    bindSection('global', 'gMobIn', 'mobIn');
    bindSection('global', 'gMobShift', 'mobShift', Number);

    bindSection('dropdown', 'dAlign', 'align');
    bindSection('dropdown', 'dOffset', 'offset', Number);
    bindSection('dropdown', 'dEdgePad', 'edgePad', Number);
    bindSection('dropdown', 'dBackdrop', 'backdrop');
    bindSection('dropdown', 'dBgOpacity', 'bgOpacity', Number);
    bindSection('dropdown', 'dIn', 'inType');
    bindSection('dropdown', 'dShift', 'shift', Number);
    bindSection('dropdown', 'dCloseDelay', 'closeDelay', Number);
    bindSection('dropdown', 'dChevron', 'chevron');
    bindSection('dropdown', 'dChevronSize', 'chevronSize', Number);
    bindSection('dropdown', 'dChevronGap', 'chevronGap', Number);

    const bindWin = (id, key) => {
      const el = $(id);
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const w = getActiveWindow(); if (!w) return;
        w[key] = el.value; renderWindowChips(); syncActiveWindowForm(); updateAll();
      });
    };
    ['wTarget:target','wMode:mode','wTrigger:trigger','wHeaderSelector:headerSelector','wDelay:delay','wScrollDepth:scrollDepth','wIdleTime:idleTime','wOnce:once','wAlign:align','wIn:inType','wOut:outType','wShift:shift','wCloseSide:closeSide','wCloseRotate:closeRotate'].forEach(p => { const [i,k] = p.split(':'); bindWin(i,k); });

    $('tcAddWindowBtn').addEventListener('click', () => {
      const num = state.windows.length + 1;
      const newWin = { id: 'w_' + Date.now(), target: `uc-modal-pop-up-${num}`, mode: 'modal', trigger: 'click', headerSelector: '.uc-menu-fixed', delay: 0, scrollDepth: '35%', idleTime: 15000, once: 'false', align: 'center', inType: '', outType: '', shift: '', closeSide: 'right', closeRotate: '90' };
      state.windows.push(newWin); state.activeWinId = newWin.id; syncFormFromState(); updateAll();
    });
    $('tcDeleteWindowBtn').addEventListener('click', () => {
      if (state.windows.length <= 1) return;
      state.windows = state.windows.filter(w => w.id !== state.activeWinId); state.activeWinId = state.windows[0].id; syncFormFromState(); updateAll();
    });
    $('tcCopyTriggerBtn').addEventListener('click', (e) => copyText($('wAutoTrigger').textContent.split(' ')[0], e.currentTarget, 'Копировать'));

    $('cIconModeGroup').querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => { state.closeIcon.mode = btn.dataset.iconMode; syncFormFromState(); updateAll(); });
    });
    bindSection('closeIcon', 'cMasterName', 'masterName');
    bindSection('closeIcon', 'cMasterFallbackUrl', 'masterFallbackUrl');
    bindSection('closeIcon', 'cCustomUrl', 'customUrl');
    bindSection('closeIcon', 'cUseMask', 'useMask');
    bindSection('closeIcon', 'cSize', 'size', Number);
    bindSection('closeIcon', 'cOffset', 'offset', Number);
    bindSection('closeIcon', 'cInnerOffset', 'innerOffset', Number);
    bindSection('closeIcon', 'cColorPicker', 'color');
    bindSection('closeIcon', 'cColorText', 'color');

    $('tcScanMastersBtn').addEventListener('click', () => {
      const foundBox = $('tcFoundMasters'), names = new Set();
      document.querySelectorAll('[class*="master-"]').forEach(el => el.classList.forEach(cls => { const m = cls.match(/^master-(.+)$/); if (m && m[1]) names.add(m[1]); }));
      foundBox.innerHTML = '';
      if (!names.size) { foundBox.innerHTML = '<span class="tc-mg-hint">Мастер-элементы <code>.master-*</code> не найдены — введите имя вручную.</span>'; return; }
      names.forEach(name => {
        const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'tc-mg-chip'; chip.textContent = `.master-${name}`;
        chip.addEventListener('click', () => { state.closeIcon.masterName = name; syncFormFromState(); updateAll(); });
        foundBox.appendChild(chip);
      });
    });

    $('tcPreviewToggleBtn').addEventListener('click', () => toggleSimModal());
    $('tcMockTriggerBtn').addEventListener('click', () => toggleSimModal(true));
    $('tcSimAutoClose').addEventListener('click', () => toggleSimModal(false));
    $('tcSimBannerClose').addEventListener('click', () => toggleSimModal(false));
    $('tcSimOverlay').addEventListener('click', (e) => {
      const w = getActiveWindow();
      if (!(w && (w.mode === 'banner' || w.mode === 'dropdown')) && state.global.backdropClose && e.target === $('tcSimOverlay')) toggleSimModal(false);
    });

    $('tcCopyCodeBtn').addEventListener('click', (e) => copyText(buildProductionCode(), e.currentTarget, 'Скопировать боевой код'));
    $('tcCopyCodeSmallBtn').addEventListener('click', (e) => copyText(buildProductionCode(), e.currentTarget, 'Копировать всё'));
    $('tcResetBtn').addEventListener('click', () => { state = DEFAULT_STATE(); if (simOpen) toggleSimModal(false); syncFormFromState(); updateAll(); });

    syncFormFromState();
    updateAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initModalStudio);
  else initModalStudio();
})();
