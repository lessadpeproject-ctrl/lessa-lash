import { BRAND_CONFIG as B } from './brand-config.js'
import { $, money, esc, modal } from './ui-utils.js'
import { pad, shapes, advise } from './eye-map.js'
import {
  initSalesTracking,
  isRealCheckoutUrl,
  buildCheckoutUrl,
  readTrackingParams,
  trackSalesEvent
} from './sales-tracking.js'
import {
  LOOKBOOK_EFFECTS,
  MINI_SITE_THEMES,
  TOUR,
  FALLBACK_CATALOG,
  WA_SIM_INITIAL,
  transitionWaSimulation,
  FAQ_ITEMS
} from './landing-data.js'
import autoAnimate from '../vendor/auto-animate.min.js'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
const editorialUrl = file => new URL('../assets/editorial/' + file, import.meta.url).href
const catalogUrl = new URL('../../materiais/catalogo.json', import.meta.url)

const brand = esc(B.brandName)
const plans = B.planMode === 'dual'
  ? [
      {
        code: 'essential',
        name: 'Essencial',
        tag: 'Biblioteca A4',
        price: B.pricePlanEssential,
        checkoutUrl: B.checkoutUrlEssential,
        pro: false,
        items: [
          '18 materiais imprimíveis em A4 (110 páginas)',
          '50 mapas (M01 a M50) por formato de olho, efeitos e sobrancelhas',
          '50 atividades de desenho, pinça, fans e moldes 1:1 (A01 a A50)',
          'Fichas de anamnese, biossegurança, retenção, cardápio e guias'
        ]
      },
      {
        code: 'pro',
        name: 'Pro',
        tag: 'Sistema completo + Biblioteca A4',
        price: B.pricePlanPro,
        checkoutUrl: B.checkoutUrlPro,
        pro: true,
        items: [
          'Tudo do Plano Essencial (18 materiais A4 · 110 páginas · 1:1)',
          'Web App vitalício com Agenda, Radar de Manutenção e Caixa',
          'Mapa do Olhar com Consultor de Visagismo e cartão PNG',
          'Central WhatsApp com 8 modelos editáveis e fila do dia',
          'Mini-site próprio com 5 temas, galeria e QR Code de bancada'
        ]
      }
    ]
  : [
      {
        code: 'pro',
        name: 'Completo',
        tag: 'Acesso vitalício',
        price: B.priceMain,
        checkoutUrl: B.checkoutUrlPro,
        pro: true,
        items: [
          '18 materiais imprimíveis em A4 (110 páginas · 50 mapas + 50 atividades 1:1)',
          'Web App completo com Agenda, Mapa do Olhar, WhatsApp, Mini-Site e Caixa'
        ]
      }
    ]

function browDiagram(points) {
  return `<svg viewBox="0 0 310 132" aria-label="Mapa técnico de sobrancelha pontos I, A e C" role="img">
    <rect x="6" y="6" width="298" height="120" rx="4" fill="#1C1917" stroke="rgba(255,255,255,0.12)"/>
    <path d="M46 86 Q128 36 204 44 Q244 49 272 78 Q232 62 198 60 Q130 56 54 96 Z" fill="#C8A87A" fill-opacity="0.28" stroke="#C8A87A" stroke-width="1.5"/>
    <g stroke="rgba(255,255,255,0.28)" stroke-dasharray="3 3">
      <line x1="48" y1="22" x2="48" y2="108"/>
      <line x1="202" y1="22" x2="202" y2="108"/>
      <line x1="272" y1="22" x2="272" y2="108"/>
    </g>
    <circle cx="48" cy="88" r="4.5" fill="#C8A87A"/>
    <circle cx="202" cy="44" r="4.5" fill="#C8A87A"/>
    <circle cx="272" cy="78" r="4.5" fill="#C8A87A"/>
    <text x="48" y="18" text-anchor="middle" fill="#F6F4F0" font-size="11" font-weight="700">I · Início</text>
    <text x="202" y="18" text-anchor="middle" fill="#C8A87A" font-size="11" font-weight="700">A · Ponto alto</text>
    <text x="272" y="18" text-anchor="middle" fill="#F6F4F0" font-size="11" font-weight="700">C · Cauda</text>
    <text x="155" y="118" text-anchor="middle" fill="#B6B0A8" font-size="10.5">${esc(points.I)} · ${esc(points.A)} · ${esc(points.C)}</text>
  </svg>`
}

function renderShell() {
  const faq = FAQ_ITEMS(B.guaranteeDays)
  $('#lpRoot').innerHTML = `
    <div class="lp-announce">18 materiais A4 (110 pág.) · 50 mapas · 50 atividades 1:1 · App vitalício</div>

    <header class="lp-header">
      <div class="lp-header-inner">
        <nav class="lp-nav" aria-label="Navegação principal">
          <a href="#lookbook"><span>01</span>Visagismo</a>
          <a href="#temas"><span>02</span>Temas</a>
          <a href="#materiais"><span>03</span>Materiais</a>
          <a href="#agenda"><span>04</span>Agenda</a>
          <a href="#tour"><span>05</span>Tour</a>
        </nav>
        <a class="lp-brand" href="#top">${brand}</a>
        <div class="lp-head-actions">
          <a class="lp-text-link" href="./app/">Abrir app ↗</a>
          <a class="lp-btn sm" href="#oferta">Planos</a>
        </div>
      </div>
    </header>

    <section id="top" class="lp-hero">
      <div class="lp-hero-grid">
        <div class="lp-hero-copy">
          <div class="lp-hero-main">
            <h1 class="lp-reveal">A precisão técnica <span>do seu estúdio.</span></h1>
            <p class="lp-hero-lead lp-reveal">Mapa do Olhar com visagismo, agenda que confirma pelo WhatsApp, mini-site com link próprio e 18 materiais imprimíveis em A4 em escala real 1:1.</p>
            <div class="lp-hero-cta lp-reveal">
              <a class="lp-btn champagne" href="#oferta">Ver planos vitalícios</a>
              <a class="lp-text-link" href="./app/">Explorar prévia do app ↗</a>
            </div>
          </div>
          <div class="lp-hero-specs lp-reveal">
            <div><strong>18 arquivos A4</strong><span>110 páginas · moldes 1:1</span></div>
            <div><strong>50 + 50</strong><span>Mapas e atividades práticas</span></div>
            <div><strong>Pagamento único</strong><span>Android, iPhone e PC</span></div>
          </div>
        </div>

        <div class="lp-hero-media">
          <img id="heroPhoto" src="${editorialUrl('bancada-app-caderno-lifestyle.webp')}" alt="Bancada editorial de lash designer com pinças, caderno de treino aberto e aplicativo" fetchpriority="high" decoding="async">
          <span class="lp-hero-caption">Kit físico A4 + Web App</span>
          <div class="lp-hero-widget" id="heroWidget">
            <div class="lp-widget-top">
              <span>Agenda · Amanhã 09:00</span>
              <span class="lp-status-dot" id="heroStatus">Aguardando confirmação</span>
            </div>
            <div class="lp-widget-body">
              <div>
                <strong>Marina Reis</strong>
                <small>Volume Brasileiro (Y) · Studio Aurora</small>
              </div>
              <button type="button" class="lp-widget-btn" id="heroQuickConfirm">Confirmar ✓</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="lookbook" class="lp-band lp-dark-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Passe por cada técnica e veja o mapa responder.</h2>
          <p>Toque ou passe o mouse nos efeitos mais pedidos em estúdio para revelar a foto macro, as medidas por zona em milímetros e a leitura de visagismo.</p>
        </div>

        <div class="lp-lookbook-grid">
          <div class="lp-look-list" id="lookList" role="tablist" aria-label="Efeitos do lookbook">
            ${LOOKBOOK_EFFECTS.map((ef, i) => `
              <button type="button" class="lp-look-item ${i === 0 ? 'is-active' : ''}" role="tab" aria-selected="${i === 0}" data-look="${ef.id}">
                <span class="lp-look-num">${ef.index}</span>
                <span class="lp-look-name">
                  <strong>${esc(ef.name)}</strong>
                  <small>${esc(ef.family)}</small>
                </span>
                <span class="lp-look-arrow" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>

          <figure class="lp-look-stage">
            <img id="lookPhoto" src="${editorialUrl(LOOKBOOK_EFFECTS[0].image)}" alt="${esc(LOOKBOOK_EFFECTS[0].alt)}" decoding="async">
            <figcaption class="lp-look-meta-bar">
              <span id="lookMetaCurve">Curva ${esc(LOOKBOOK_EFFECTS[0].curve)}</span>
              <span id="lookMetaThick">${esc(LOOKBOOK_EFFECTS[0].thickness)}</span>
            </figcaption>
          </figure>

          <div class="lp-look-spec" id="lookSpec" aria-live="polite"></div>
        </div>

        <div class="lp-visagismo-bar">
          <span>Testar formato de olho</span>
          <div class="lp-shape-chips" id="shapeChips">
            ${shapes.map((s, i) => `<button type="button" class="lp-shape-chip ${i === 0 ? 'is-active' : ''}" data-shape="${esc(s)}">${esc(s)}</button>`).join('')}
          </div>
          <div class="lp-visagismo-out" id="visagismoOut" aria-live="polite"></div>
        </div>
      </div>
    </section>

    <section id="temas" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Cinco identidades prontas para o link da sua bio.</h2>
          <p>Escolha o clima do seu estúdio, ajuste tipografia e formato dos botões e gere o QR Code para a bancada, sem depender de mensalidade.</p>
        </div>

        <div class="lp-theme-grid">
          <div class="lp-theme-controls">
            <div class="lp-theme-swatches" id="themeSwatches" role="radiogroup" aria-label="Temas do mini-site">
              ${MINI_SITE_THEMES.map((t, i) => `
                <button type="button" class="lp-theme-btn ${i === 0 ? 'is-active' : ''}" role="radio" aria-checked="${i === 0}" data-theme="${t.id}">
                  <span class="lp-theme-palette">
                    <i style="background:${t.bg}"></i>
                    <i style="background:${t.surface}"></i>
                    <i style="background:${t.accent}"></i>
                  </span>
                  <span>
                    <strong>${esc(t.name)}</strong>
                    <small>${esc(t.mood.split('·')[0].trim())}</small>
                  </span>
                </button>
              `).join('')}
            </div>

            <div class="lp-theme-meta" id="themeMeta"></div>

            <div class="lp-style-toggles">
              <div class="lp-seg-group">
                <span>Tipografia</span>
                <div class="lp-seg-btns" id="fontSeg">
                  <button type="button" class="is-active" data-ms-font="editorial">Editorial</button>
                  <button type="button" data-ms-font="moderna">Grotesca</button>
                </div>
              </div>
              <div class="lp-seg-group">
                <span>Botões</span>
                <div class="lp-seg-btns" id="radiusSeg">
                  <button type="button" class="is-active" data-ms-radius="4px">Reto</button>
                  <button type="button" data-ms-radius="12px">Suave</button>
                  <button type="button" data-ms-radius="999px">Pílula</button>
                </div>
              </div>
            </div>

            <div>
              <a class="lp-btn outline" href="./app/#site">Personalizar com meu nome no app ↗</a>
            </div>
          </div>

          <div class="lp-device">
            <div class="lp-device-bar">
              <span>Prévia ao vivo</span>
              <span class="lp-device-url">/agendar/?estudio=studio-aurora</span>
            </div>
            <div class="lp-minisite" id="miniSitePreview"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="materiais" class="lp-band lp-stone-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Folheie os 18 materiais A4 antes de imprimir.</h2>
          <p>110 páginas prontas para impressão em papel A4 (escala 100%), somando 50 mapas (M01 a M50) e 50 atividades de desenho, pinça e moldes 1:1 (A01 a A50). Arraste para o lado ou clique para ampliar.</p>
        </div>

        <div class="lp-kit-toolbar">
          <div class="lp-kit-filters" id="kitFilters" role="tablist" aria-label="Filtrar materiais por categoria"></div>
          <div class="lp-embla-controls">
            <button type="button" class="lp-nav-arrow" id="kitPrev" aria-label="Material anterior">←</button>
            <span class="lp-embla-count" id="kitCount">01 / 18</span>
            <button type="button" class="lp-nav-arrow" id="kitNext" aria-label="Próximo material">→</button>
          </div>
        </div>

        <div class="lp-embla" id="kitEmbla" aria-roledescription="carrossel" aria-label="Vitrine dos 18 materiais A4">
          <div class="lp-embla-track" id="kitTrack"></div>
        </div>
        <div class="lp-embla-progress" aria-hidden="true"><i id="kitBar"></i></div>
      </div>
    </section>

    <section id="agenda" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Clique na mensagem e veja a agenda atualizar.</h2>
          <p>Teste o fluxo de confirmação abaixo. No app, a Central WhatsApp organiza sua fila diária com 8 gatilhos editáveis e já tem backend preparado para a API oficial da Meta.</p>
        </div>

        <div class="lp-sim-grid">
          <div class="lp-sim-panel">
            <div class="lp-sim-head">
              <div>
                <strong>${brand} · Confirmação</strong>
                <small>Simulação interativa · dados ilustrativos</small>
              </div>
              <span class="lp-sim-tag">WhatsApp</span>
            </div>
            <div class="lp-wa-thread" id="waThread" aria-live="polite"></div>
            <div class="lp-wa-actions" id="waActions"></div>
          </div>

          <div class="lp-sim-panel">
            <div class="lp-sim-head">
              <div>
                <strong>Agenda · Studio Aurora</strong>
                <small>Horários de amanhã</small>
              </div>
              <span class="lp-sim-tag" id="agendaCounter">2 de 3 confirmados</span>
            </div>
            <div class="lp-agenda-list" id="agendaList"></div>
          </div>
        </div>

      </div>
    </section>

    <section id="tour" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head"><h2>Como funciona por dentro</h2><p>Telas reais do sistema com dados de demonstração. Escolha uma etapa e toque na imagem para ver os detalhes.</p></div>
        <div class="tour-layout">
          <div id="tour-stage" aria-live="polite"></div>
          <div class="tour-steps" aria-label="Etapas da demonstração">
            ${TOUR.map(([file,title],i)=>`<button type="button" data-step="${i}"><span>0${i+1}</span><img src="./assets/screens/screen-${file}.webp" width="70" height="48" alt=""><strong>${esc(title)}</strong></button>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <section id="oferta" class="lp-band lp-stone-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Um único pagamento. Sem mensalidade.</h2>
          <p>${B.isPreviewMode ? 'Prévia com valores configuráveis. Nenhuma cobrança é processada até a conexão do gateway de pagamento.' : 'Pagamento único com liberação automática pelo e-mail da compra e garantia integral de ' + B.guaranteeDays + ' dias.'}</p>
        </div>

        <div class="lp-plans-grid">
          ${plans.map(p => {
            const liveCheckout = isRealCheckoutUrl(p.checkoutUrl, B.isPreviewMode)
            return `
            <article class="lp-plan ${p.pro ? 'is-pro' : ''}">
              <div class="lp-plan-top">
                <h3>Plano ${esc(p.name)}</h3>
                <span class="lp-plan-tag">${esc(p.tag)}</span>
              </div>
              <div class="lp-plan-price">
                ${money(p.price)}
                <small>Pagamento único · acesso vitalício</small>
              </div>
              <ul class="lp-plan-list">
                ${p.items.map(item => `<li>${esc(item)}</li>`).join('')}
              </ul>
              <button type="button" class="lp-btn ${p.pro ? 'champagne' : ''}" data-checkout-plan="${esc(p.code)}">${liveCheckout ? 'Quero o Plano ' + esc(p.name) : 'Escolher Plano ' + esc(p.name)}</button>
            </article>
          `}).join('')}
        </div>

        <div class="lp-guarantee">
          <strong>Garantia de ${B.guaranteeDays} dias após a compra (CDC Art. 49).</strong>
          <a class="lp-text-link" href="./app/">Testar o aplicativo completo antes de comprar ↗</a>
        </div>
      </div>
    </section>

    <section class="lp-band">
      <div class="lp-wrap lp-faq-grid">
        <div>
          <h2 style="font:600 clamp(28px,3vw,42px)/1.08 Jakarta,sans-serif;letter-spacing:-0.04em;">Perguntas frequentes</h2>
        </div>
        <div class="lp-faq-list">
          ${faq.map(([q, a]) => `
            <div class="lp-faq-item">
              <button type="button" aria-expanded="false">${esc(q)}</button>
              <div class="lp-faq-panel"><div><p>${esc(a)}</p></div></div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <footer class="lp-footer">
      <div class="lp-wrap lp-footer-stack">
        <div class="lp-footer-inner">
          <div class="lp-footer-brand">
            <strong>${brand}</strong>
            <small>Agenda, Mapa do Olhar, Mini-Site e Biblioteca A4 em escala 1:1</small>
          </div>
          <div class="lp-footer-cta">
            <a class="lp-btn outline-dark sm" href="./agendar/">Ver exemplo de agendamento ↗</a>
            <a class="lp-btn champagne sm" href="./app/">Abrir App (Prévia) ↗</a>
          </div>
        </div>
        <div class="lp-footer-legal">
          <nav class="lp-footer-links" aria-label="Links institucionais e conformidade">
            <a href="./termos/">Termos de Uso</a>
            <a href="./privacidade/">Privacidade (LGPD)</a>
            <a href="./reembolso/">Garantia e Reembolso</a>
            <a href="./obrigado/">Acesso pós-compra</a>
          </nav>
          <p class="lp-footer-meta">Suporte: ${esc(B.supportEmail)} · ${esc(B.legalEntityNotice)}</p>
        </div>
      </div>
    </footer>
  `
}

// ---------- 1. Lookbook interativo + Mapa do Olhar ----------
let activeLookId = LOOKBOOK_EFFECTS[0].id
let activeZone = 2

function renderLookSpec(ef) {
  const specEl = $('#lookSpec')
  const visual = ef.kind === 'brow'
    ? browDiagram(ef.points)
    : `${pad(ef.zones, true)}
       <div class="lp-zone-readout" id="zoneReadout">
         <span>Toque em uma zona do pad</span>
         <strong>Zona ${activeZone + 1}: ${ef.zones[activeZone]} mm</strong>
       </div>`

  specEl.innerHTML = `
    <div class="lp-look-spec-head">
      <h3>${esc(ef.name)}</h3>
      <span>${ef.index} / 05</span>
    </div>
    <div class="lp-pad-wrap">${visual}</div>
    <div class="lp-spec-kv">
      <div><small>Curvatura / Direção</small><strong>${esc(ef.curve)}</strong></div>
      <div><small>Fios / Protocolo</small><strong>${esc(ef.thickness)}</strong></div>
      <div style="grid-column:1/-1"><small>Indicação de visagismo</small><strong>${esc(ef.shapeFit)}</strong></div>
    </div>
    <p class="lp-spec-note">${esc(ef.note)}</p>
    <div class="lp-spec-avoid"><strong>Ponto de atenção:</strong> ${esc(ef.avoid)}</div>
  `

  specEl.querySelectorAll('[data-zone]').forEach(g => {
    const idx = Number(g.dataset.zone)
    if (idx === activeZone) g.classList.add('is-hi')
    const pick = () => {
      activeZone = idx
      specEl.querySelectorAll('[data-zone]').forEach(el => el.classList.toggle('is-hi', Number(el.dataset.zone) === idx))
      const labels = ['Canto interno', 'Transição interna', 'Centro / íris', 'Transição externa', 'Canto externo']
      const out = $('#zoneReadout')
      if (out) out.innerHTML = `<span>${labels[idx]}</span><strong>Zona ${idx + 1}: ${ef.zones[idx]} mm</strong>`
    }
    g.addEventListener('click', pick)
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick() } })
  })
}

function selectLook(id, animate = true) {
  const ef = LOOKBOOK_EFFECTS.find(x => x.id === id) || LOOKBOOK_EFFECTS[0]
  const changed = ef.id !== activeLookId
  activeLookId = ef.id
  activeZone = 2

  document.querySelectorAll('[data-look]').forEach(b => {
    const on = b.dataset.look === ef.id
    b.classList.toggle('is-active', on)
    b.setAttribute('aria-selected', String(on))
  })

  const img = $('#lookPhoto')
  const nextSrc = editorialUrl(ef.image)
  $('#lookMetaCurve').textContent = (ef.kind === 'brow' ? '' : 'Curva ') + ef.curve
  $('#lookMetaThick').textContent = ef.thickness
  renderLookSpec(ef)

  if (changed && img.src !== nextSrc) {
    img.alt = ef.alt
    if (animate && !reducedMotion && window.gsap) {
      window.gsap.to(img, {
        opacity: 0.35,
        scale: 1.03,
        duration: 0.16,
        ease: 'power2.out',
        onComplete: () => {
          img.src = nextSrc
          window.gsap.to(img, { opacity: 1, scale: 1, duration: 0.36, ease: 'power3.out' })
        }
      })
    } else {
      img.src = nextSrc
    }
  }
}

function selectEyeShape(shapeName) {
  document.querySelectorAll('[data-shape]').forEach(b => b.classList.toggle('is-active', b.dataset.shape === shapeName))
  const rec = advise(shapeName, shapeName === 'Redondo' ? 'Alongar' : shapeName === 'Pequeno/Fundo' ? 'Abrir o olhar' : 'Levantar canto externo')
  $('#visagismoOut').innerHTML = `<strong>${esc(rec.style)}</strong> · Curva ${esc(rec.curve)} · ${rec.z.join('-')} mm`
}

// ---------- 2. Seletor vivo de temas do mini-site ----------
let activeTheme = MINI_SITE_THEMES[0]
let msFontMode = 'editorial'
let msRadius = activeTheme.radius
let msServiceIdx = 0
let msSlotIdx = 1

const demoServices = [
  ['Volume Brasileiro (Y)', '120 min', 'R$ 160,00'],
  ['Manutenção 15–20 dias', '75 min', 'R$ 95,00'],
  ['Fio a Fio Clássico', '90 min', 'R$ 130,00']
]
const demoSlots = ['09:00', '10:30', '14:00', '16:30']

function renderMiniSite() {
  const t = activeTheme
  const fontStack = msFontMode === 'moderna' ? 'Jakarta, sans-serif' : t.font
  const box = $('#miniSitePreview')
  box.style.setProperty('--ms-bg', t.bg)
  box.style.setProperty('--ms-surface', t.surface)
  box.style.setProperty('--ms-subtle', t.subtle)
  box.style.setProperty('--ms-text', t.text)
  box.style.setProperty('--ms-muted', t.muted)
  box.style.setProperty('--ms-accent', t.accent)
  box.style.setProperty('--ms-on-accent', t.onAccent)
  box.style.setProperty('--ms-border', t.border)
  box.style.setProperty('--ms-font', fontStack)
  box.style.setProperty('--ms-radius', msRadius)

  box.innerHTML = `
    <div class="lp-ms-cover">
      <img src="${editorialUrl(t.cover)}" alt="Capa do mini-site no tema ${esc(t.name)}" decoding="async">
    </div>
    <div class="lp-ms-body">
      <div class="lp-ms-head">
        <div class="lp-ms-avatar" aria-hidden="true">SA</div>
        <div class="lp-ms-id">
          <strong>Studio Aurora</strong>
          <small>Jardins · São Paulo · @aurora.exemplo</small>
        </div>
      </div>
      <div>
        <div class="lp-ms-title">${esc(t.title)}</div>
        <p class="lp-ms-bio">${esc(t.bio)}</p>
      </div>
      <div class="lp-ms-services">
        ${demoServices.map(([name, dur, price], i) => `
          <button type="button" class="lp-ms-service ${i === msServiceIdx ? 'is-picked' : ''}" data-ms-sv="${i}">
            <img src="${editorialUrl(["mapping-wispy-brasileiro.webp","mapping-gatinho.webp","mapping-natural.webp"][i])}" alt=""><span>${esc(name)} <small>· ${dur}</small></span>
            <span>${price}</span>
          </button>
        `).join('')}
      </div>
      <div class="lp-ms-slots">
        ${demoSlots.map((slot, i) => `
          <button type="button" class="lp-ms-slot ${i === msSlotIdx ? 'is-picked' : ''}" data-ms-slot="${i}">${slot}</button>
        `).join('')}
      </div>
      <button type="button" class="lp-ms-cta" id="msDemoCta">Reservar ${demoSlots[msSlotIdx]} · ${esc(demoServices[msServiceIdx][0].split(' ')[0])}</button>
    </div>
  `

  $('#themeMeta').innerHTML = `
    <div><small>Tema ativo</small><strong>${esc(t.name)}</strong></div>
    <div><small>Atmosfera</small><strong>${esc(t.mood)}</strong></div>
    <div><small>Tipografia</small><strong>${msFontMode === 'moderna' ? 'Grotesca Moderna' : esc(t.fontLabel)}</strong></div>
  `

  box.querySelectorAll('[data-ms-sv]').forEach(b => {
    b.onclick = () => { msServiceIdx = Number(b.dataset.msSv); renderMiniSite() }
  })
  box.querySelectorAll('[data-ms-slot]').forEach(b => {
    b.onclick = () => { msSlotIdx = Number(b.dataset.msSlot); renderMiniSite() }
  })
  const cta = $('#msDemoCta')
  if (cta) cta.onclick = () => { cta.textContent = 'Horário selecionado · teste completo no app ↗' }
}

// ---------- 3. Vitrine tátil 1:1 (Embla + Atropos + Auto-Animate) ----------
let allMaterials = FALLBACK_CATALOG
let activeCategory = 'Todas'
let emblaApi = null
let atroposInstances = []

function destroyAtropos() {
  for (const inst of atroposInstances) {
    try { inst.destroy() } catch { /* noop */ }
  }
  atroposInstances = []
}

function initAtropos() {
  destroyAtropos()
  if (reducedMotion || !finePointer || typeof window.Atropos !== 'function') return
  document.querySelectorAll('#kitTrack .atropos').forEach(el => {
    try {
      atroposInstances.push(window.Atropos({
        el,
        activeOffset: 24,
        rotateXMax: 8,
        rotateYMax: 8,
        shadow: false,
        highlight: true,
        rotateTouch: false
      }))
    } catch { /* noop */ }
  })
}

function updateEmblaHud(count) {
  if (!emblaApi) return
  const snaps = emblaApi.scrollSnapList().length || 1
  const current = emblaApi.selectedScrollSnap()
  const totalLabel = String(count).padStart(2, '0')
  const currLabel = String(Math.min(count, current + 1)).padStart(2, '0')
  $('#kitCount').textContent = `${currLabel} / ${totalLabel}`
  $('#kitPrev').disabled = !emblaApi.canScrollPrev()
  $('#kitNext').disabled = !emblaApi.canScrollNext()
  const progress = Math.max(0, Math.min(1, emblaApi.scrollProgress()))
  const bar = $('#kitBar')
  const widthPct = Math.max(12, Math.round((1 / snaps) * 100))
  bar.style.width = `${widthPct}%`
  bar.style.transform = `translateX(${progress * ((100 / widthPct) - 1) * 100}%)`
}

function renderKitSlides() {
  const items = activeCategory === 'Todas'
    ? allMaterials
    : allMaterials.filter(item => item.category === activeCategory)

  destroyAtropos()
  if (emblaApi) { emblaApi.destroy(); emblaApi = null }

  const track = $('#kitTrack')
  track.innerHTML = items.map(item => {
    const imgSrc = /^preview-prints\/[\w-]+\.(png|jpg|webp)$/i.test(item.previewImage || '')
      ? new URL(item.previewImage, catalogUrl).href
      : editorialUrl('capa-kit-lash.webp')
    const fileHref = item.file ? new URL(item.file, catalogUrl).href : './app/#fichas'
    return `
      <div class="lp-embla-slide">
        <article class="lp-sheet-card">
          <div class="atropos lp-sheet-stage">
            <div class="atropos-scale">
              <div class="atropos-rotate">
                <div class="atropos-inner">
                  <div class="lp-sheet-paper">
                    <img src="${esc(imgSrc)}" alt="Capa do material ${esc(item.title)}" decoding="async" data-atropos-offset="0">
                    ${item.pages ? `<span class="lp-sheet-badge" data-atropos-offset="4">${item.pages} pág · A4</span>` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="lp-sheet-info">
            <span class="lp-sheet-cat">${esc(item.category || 'Material A4')}</span>
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.subtitle || '')}</p>
          </div>
          <div class="lp-sheet-foot">
            <button type="button" class="lp-inspect-btn" data-inspect="${esc(item.id)}">Ampliar folha</button>
            <a class="lp-sheet-open" href="${esc(fileHref)}" target="_blank" rel="noreferrer">Abrir A4 ↗</a>
          </div>
        </article>
      </div>
    `
  }).join('')

  track.querySelectorAll('[data-inspect]').forEach(btn => {
    btn.onclick = () => {
      const found = items.find(i => i.id === btn.dataset.inspect)
      if (!found) return
      const imgSrc = /^preview-prints\/[\w-]+\.(png|jpg|webp)$/i.test(found.previewImage || '')
        ? new URL(found.previewImage, catalogUrl).href
        : editorialUrl('capa-kit-lash.webp')
      const fileHref = found.file ? new URL(found.file, catalogUrl).href : './app/#fichas'
      modal(found.title, `
        <div class="lp-dialog-grid">
          <div class="lp-dialog-sheet">
            <img src="${esc(imgSrc)}" alt="Prévia ampliada de ${esc(found.title)}">
          </div>
          <div class="lp-dialog-body">
            <span class="lp-eyebrow">${esc(found.category || 'Material A4')} · ${found.pages || 1} páginas</span>
            <p>${esc(found.subtitle || '')}</p>
            <p style="font-size:13px;color:#5C5853;">Imprima em papel A4 com escala 100% para preservar medidas em milímetros e moldes 1:1. No app, o cabeçalho já sai preenchido com o nome e o Instagram do seu estúdio.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">
              <a class="lp-btn sm" href="${esc(fileHref)}" target="_blank" rel="noreferrer">Abrir material A4 ↗</a>
              <a class="lp-btn outline sm" href="./app/#fichas">Ver biblioteca no app</a>
            </div>
          </div>
        </div>
      `)
    }
  })

  if (typeof window.EmblaCarousel === 'function') {
    emblaApi = window.EmblaCarousel($('#kitEmbla'), {
      align: 'start',
      containScroll: 'trimSnaps',
      dragFree: false
    })
    emblaApi.on('select', () => updateEmblaHud(items.length))
    emblaApi.on('scroll', () => updateEmblaHud(items.length))
    emblaApi.on('reInit', () => updateEmblaHud(items.length))
    updateEmblaHud(items.length)
  } else {
    $('#kitCount').textContent = `01 / ${String(items.length).padStart(2, '0')}`
  }

  initAtropos()
}

function renderKitFilters() {
  const cats = ['Todas', ...new Set(allMaterials.map(i => i.category).filter(Boolean))]
  const wrap = $('#kitFilters')
  wrap.innerHTML = cats.map(cat => {
    const count = cat === 'Todas' ? allMaterials.length : allMaterials.filter(i => i.category === cat).length
    const on = cat === activeCategory
    return `<button type="button" class="lp-filter-btn ${on ? 'is-active' : ''}" role="tab" aria-selected="${on}" data-cat="${esc(cat)}">${esc(cat === 'Todas' ? 'Todos' : cat)} (${count})</button>`
  }).join('')
  wrap.querySelectorAll('[data-cat]').forEach(btn => {
    btn.onclick = () => {
      activeCategory = btn.dataset.cat
      renderKitFilters()
      renderKitSlides()
    }
  })
}

async function loadCatalog() {
  try {
    const res = await fetch(catalogUrl, { cache: 'no-store' })
    if (res.ok && res.status !== 204) {
      const json = await res.json()
      if (Array.isArray(json?.items) && json.items.length) allMaterials = json.items
    }
  } catch { /* fallback local mantido */ }
  renderKitFilters()
  renderKitSlides()
}

// ---------- 4. Simulação clicável Agenda + WhatsApp ----------
let simState = transitionWaSimulation(WA_SIM_INITIAL, 'reset')

function syncHeroWidget() {
  const statusEl = $('#heroStatus')
  const btnEl = $('#heroQuickConfirm')
  if (!statusEl || !btnEl) return
  if (simState.status === 'confirmed') {
    statusEl.textContent = 'Confirmado via WhatsApp'
    statusEl.classList.add('is-confirmed')
    btnEl.textContent = 'Confirmado ✓'
    btnEl.classList.add('is-done')
  } else if (simState.status === 'reschedule') {
    statusEl.textContent = 'Remarcação solicitada'
    statusEl.classList.remove('is-confirmed')
    btnEl.textContent = 'Confirmar ✓'
    btnEl.classList.remove('is-done')
  } else {
    statusEl.textContent = 'Aguardando confirmação'
    statusEl.classList.remove('is-confirmed')
    btnEl.textContent = 'Confirmar ✓'
    btnEl.classList.remove('is-done')
  }
}

function renderWaSimulation() {
  const thread = $('#waThread')
  const actions = $('#waActions')
  const list = $('#agendaList')

  thread.innerHTML = `
    <div class="lp-bubble">
      Olá ${esc(simState.firstName)}, passando para confirmar seu horário de <strong>${esc(simState.service)}</strong> no <strong>${esc(simState.studioName)}</strong> (${esc(simState.dateLabel.toLowerCase())} às ${esc(simState.time)}).
      <span class="lp-bubble-meta">${brand} · Confirmação 24h</span>
    </div>
    ${simState.replyClient ? `
      <div class="lp-bubble out">
        ${esc(simState.replyClient)}
        <span class="lp-bubble-meta">${esc(simState.clientName)} · agora</span>
      </div>
      <div class="lp-bubble ${simState.status === 'confirmed' ? 'reply-ok' : ''}">
        ${esc(simState.replyBot)}
        <span class="lp-bubble-meta">Resposta automática · status sincronizado</span>
      </div>
    ` : ''}
  `

  actions.innerHTML = simState.status === 'pending'
    ? `
      <button type="button" class="lp-btn sm" data-sim="confirm">Confirmar horário</button>
      <button type="button" class="lp-btn outline sm" data-sim="reschedule">Pedir remarcação</button>
    `
    : `
      <button type="button" class="lp-btn outline sm" data-sim="reset">Reiniciar simulação</button>
      ${simState.status === 'reschedule' ? '<button type="button" class="lp-btn sm" data-sim="confirm">Confirmar horário</button>' : ''}
    `

  actions.querySelectorAll('[data-sim]').forEach(btn => {
    btn.onclick = () => {
      simState = transitionWaSimulation(simState, btn.dataset.sim)
      renderWaSimulation()
    }
  })

  const confirmedCount = simState.status === 'confirmed' ? 3 : 2
  $('#agendaCounter').textContent = `${confirmedCount} de 3 confirmados`

  const rows = [
    {
      time: simState.time,
      client: simState.clientName,
      service: simState.service,
      state: simState.status,
      label: simState.statusLabel,
      highlight: true
    },
    { time: '12:30', client: 'Laura Nunes', service: 'Manutenção 15 dias', state: 'confirmed', label: 'Confirmado', highlight: false },
    { time: '15:00', client: 'Alice Castro', service: 'Fio a Fio Clássico', state: 'confirmed', label: 'Confirmado', highlight: false }
  ]

  list.innerHTML = rows.map(r => `
    <div class="lp-agenda-row ${r.highlight ? 'is-highlight' : ''} ${r.state === 'confirmed' ? 'is-confirmed' : r.state === 'reschedule' ? 'is-reschedule' : ''}">
      <span class="lp-agenda-time">${r.time}</span>
      <div>
        <strong>${esc(r.client)}</strong>
        <small>${esc(r.service)}</small>
      </div>
      <span class="lp-agenda-pill ${r.state === 'confirmed' ? 'is-confirmed' : r.state === 'reschedule' ? 'is-reschedule' : ''}">${esc(r.label)}</span>
    </div>
  `).join('')

  syncHeroWidget()
}

// ---------- 5. Coreografia GSAP + ScrollTrigger + Lenis + Auto-Animate ----------
function initMotion() {
  if (!reducedMotion && typeof autoAnimate === 'function') {
    const waThread = $('#waThread')
    if (waThread) autoAnimate(waThread, { duration: 240, easing: 'ease-out' })
  }

  if (reducedMotion || !window.gsap) return
  const gsap = window.gsap
  const ST = window.ScrollTrigger
  if (ST) gsap.registerPlugin(ST)
  if (window.Flip) gsap.registerPlugin(window.Flip)

  // Lenis conectado ao ticker do GSAP
  let lenis = null
  if (typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.0,
      smoothWheel: true,
      touchMultiplier: 1.15
    })
    if (ST) lenis.on('scroll', ST.update)
    gsap.ticker.add(time => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'))
        if (!target) return
        e.preventDefault()
        lenis.scrollTo(target, { offset: -68 })
      })
    })
  }

  // Entrada editorial suave do Hero (sem bloquear LCP)
  gsap.from('.lp-reveal', {
    y: 18,
    opacity: 0,
    duration: 0.7,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  })

  // Parallax sutil na foto principal da bancada
  if (ST) {
    gsap.to('#heroPhoto', {
      yPercent: 6,
      ease: 'none',
      scrollTrigger: {
        trigger: '.lp-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })

    // Reveals das cabeças de seção
    gsap.utils.toArray('.lp-section-head').forEach(head => {
      gsap.from(head, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: head, start: 'top 86%', once: true }
      })
    })
  }
}

// ---------- Boot ----------
initSalesTracking(B, {
  viewContent: {
    content_name: B.brandName,
    content_category: 'Lash Design',
    value: B.pricePlanPro,
    currency: 'BRL'
  }
})
renderShell()
function showStep(index){
  const [file,title,detail,path]=TOUR[index]
  const src='./assets/screens/screen-'+file+'.webp'
  const stage=$('#tour-stage')
  stage.innerHTML=`<button type="button" class="tour-zoom" aria-label="Ampliar tela · ${esc(title)}"><img src="${src}" alt="${esc(title)}"><span>Ampliar ↗</span></button>
    <div class="tour-caption"><h3>0${index+1} / ${esc(title)}</h3><p>${esc(detail)}</p><a href="./${path}">Testar na demonstração ↗</a></div>`
  document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.step)===index))
  $('.tour-zoom').onclick=()=>{
    const dialog=modal(title,`<div class="tour-full" data-lenis-prevent><img src="${src}" alt="${esc(title)}"></div><p>${esc(detail)}</p>`)
    dialog.querySelector('img').onclick=e=>e.target.classList.toggle('natural')
  }
}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  showStep(Number(b.dataset.step))
  if(innerWidth<=850)$('#tour-stage').scrollIntoView({block:'center'})
})
showStep(0)
selectLook(LOOKBOOK_EFFECTS[0].id, false)
selectEyeShape(shapes[0])
renderMiniSite()
renderWaSimulation()
loadCatalog()

// Ação comercial dos botões de plano (checkout real com UTMs ou modal transparente aguardando gateway)
document.querySelectorAll('[data-checkout-plan]').forEach(btn => {
  btn.addEventListener('click', () => {
    const plan = plans.find(p => p.code === btn.dataset.checkoutPlan) || plans[0]
    if (!plan) return
    if (isRealCheckoutUrl(plan.checkoutUrl, B.isPreviewMode)) {
      trackSalesEvent('InitiateCheckout', {
        content_name: `${B.brandName} · Plano ${plan.name}`,
        content_ids: [plan.code],
        value: plan.price,
        currency: 'BRL'
      }, B)
      const targetUrl = buildCheckoutUrl(plan.checkoutUrl, readTrackingParams(), { plan: plan.code })
      window.location.href = targetUrl
      return
    }
    modal('Checkout aguardando gateway', `
      <div class="lp-checkout-modal">
        <div class="lp-checkout-summary">
          <span class="lp-eyebrow">Resumo do plano selecionado</span>
          <div>
            <strong>${brand} · Plano ${esc(plan.name)}</strong>
            <span class="lp-checkout-price">${money(plan.price)} · pagamento único</span>
          </div>
          <ul class="lp-checkout-items">
            ${plan.items.map(item => `<li>${esc(item)}</li>`).join('')}
          </ul>
        </div>
        <div class="lp-checkout-notice">
          <strong>Nenhuma cobrança é feita nesta etapa.</strong>
          <p>O link de pagamento está em configuração final enquanto o gateway oficial é conectado. Garantia integral de ${B.guaranteeDays} dias após a ativação comercial (CDC Art. 49).</p>
        </div>
        <div class="lp-checkout-actions">
          <a class="lp-btn sm" href="./app/">Testar o app agora ↗</a>
          <a class="lp-btn outline sm" href="./reembolso/">Ver garantia de ${B.guaranteeDays} dias</a>
        </div>
      </div>
    `)
  })
})

// Eventos do Lookbook (hover desktop + clique/toque universal)
document.querySelectorAll('[data-look]').forEach(btn => {
  btn.addEventListener('click', () => selectLook(btn.dataset.look, true))
  if (finePointer) {
    btn.addEventListener('mouseenter', () => selectLook(btn.dataset.look, true))
  }
})

document.querySelectorAll('[data-shape]').forEach(btn => {
  btn.addEventListener('click', () => selectEyeShape(btn.dataset.shape))
})

// Eventos do Seletor de Temas
document.querySelectorAll('[data-theme]').forEach(btn => {
  btn.addEventListener('click', () => {
    const found = MINI_SITE_THEMES.find(t => t.id === btn.dataset.theme)
    if (!found) return
    activeTheme = found
    msRadius = found.radius
    document.querySelectorAll('[data-theme]').forEach(b => {
      const on = b.dataset.theme === found.id
      b.classList.toggle('is-active', on)
      b.setAttribute('aria-checked', String(on))
    })
    document.querySelectorAll('[data-ms-radius]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.msRadius === msRadius)
    })
    renderMiniSite()
  })
})

document.querySelectorAll('[data-ms-font]').forEach(btn => {
  btn.addEventListener('click', () => {
    msFontMode = btn.dataset.msFont
    document.querySelectorAll('[data-ms-font]').forEach(b => b.classList.toggle('is-active', b === btn))
    renderMiniSite()
  })
})

document.querySelectorAll('[data-ms-radius]').forEach(btn => {
  btn.addEventListener('click', () => {
    msRadius = btn.dataset.msRadius
    document.querySelectorAll('[data-ms-radius]').forEach(b => b.classList.toggle('is-active', b === btn))
    renderMiniSite()
  })
})

// Controles do Embla
$('#kitPrev').addEventListener('click', () => emblaApi?.scrollPrev())
$('#kitNext').addEventListener('click', () => emblaApi?.scrollNext())

// Widget rápido do Hero sincronizado com a simulação Agenda + WhatsApp
$('#heroQuickConfirm').addEventListener('click', () => {
  simState = transitionWaSimulation(simState, simState.status === 'confirmed' ? 'reset' : 'confirm')
  renderWaSimulation()
})

// FAQ accordion
document.querySelectorAll('.lp-faq-item button').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'))
  })
})

initMotion()
