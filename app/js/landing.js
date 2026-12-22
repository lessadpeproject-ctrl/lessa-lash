import { BRAND_CONFIG as B } from './brand-config.js'
import { $, money, esc, modal } from './ui-utils.js'
import { pad, shapes, advise } from './eye-map.js'
import { qrSvg } from './qr.js'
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
  MINI_SITE_DEMO_SERVICES,
  MINI_SITE_DEMO_DAYS,
  APP_SUBGROUPS,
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
        tag: 'Só Arquivos · Biblioteca A4',
        price: B.pricePlanEssential,
        checkoutUrl: B.checkoutUrlEssential,
        pro: false,
        items: [
          'Para quem quer levar apenas os arquivos imprimíveis A4',
          '50 Fichas de Treino estruturadas em 5 módulos (T01 a T50)',
          '50 mapas (M01 a M50) por formato de olho, efeitos e sobrancelhas',
          '50 atividades de desenho, pinça, fans e moldes 1:1 (A01 a A50)',
          '18 materiais A4 em escala real 100% (anamnese, biossegurança e guias)'
        ]
      },
      {
        code: 'pro',
        name: 'Pro',
        tag: 'Aplicativo Completo + Arquivos A4',
        price: B.pricePlanPro,
        checkoutUrl: B.checkoutUrlPro,
        pro: true,
        items: [
          'Aplicativo Lessa Lash instalável na tela inicial (Android e iPhone)',
          'Link na Bio com 5 temas, horários exatos e Sinal configurável (50%, 30% ou qualquer % com valor calculado por serviço)',
          'Central WhatsApp (Automático pré-programado ou Manual 1 clique) + Agenda inteligente',
          'Cartão Fidelidade Digital com link da cliente, QR Code e download PNG',
          'Mapa do Olhar (Cílios + Sobrancelhas I·A·C), Caixa com despesas e Alerta da Cola',
          'Bônus incluso: toda a Biblioteca A4 (18 materiais + 50 Fichas de Treino + 50 Mapas + 50 Atividades 1:1)'
        ]
      }
    ]
  : [
      {
        code: 'pro',
        name: 'Completo',
        tag: 'Aplicativo + Arquivos A4',
        price: B.priceMain,
        checkoutUrl: B.checkoutUrlPro,
        pro: true,
        items: [
          'Aplicativo completo instalável no Android e iPhone (Link na Bio, Sinal 50%, WhatsApp, Fidelidade, Mapa e Caixa)',
          'Bônus incluso: 18 materiais imprimíveis A4 + 50 Fichas de Treino + 50 Mapas + 50 Atividades 1:1'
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
    <div class="lp-announce">Aplicativo na tela inicial (Android &amp; iPhone) · Pagamento único · Biblioteca A4 inclusa no Plano Pro</div>

    <header class="lp-header">
      <div class="lp-header-inner">
        <a class="lp-brand" href="#top">${brand}</a>
        <nav class="lp-nav" aria-label="Navegação principal">
          <a href="#temas"><span>01</span>Agendamento</a>
          <a href="#agenda"><span>02</span>WhatsApp</a>
          <a href="#fidelidade"><span>03</span>Fidelidade</a>
          <a href="#lookbook"><span>04</span>Mapa &amp; App</a>
          <a href="#materiais"><span>05</span>Arquivos A4</a>
          <a href="#tour"><span>06</span>Tour</a>
        </nav>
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
            <span class="lp-eyebrow lp-reveal">App instalável · Android &amp; iPhone · Pagamento único</span>
            <h1 class="lp-reveal">O aplicativo completo <span>do seu estúdio Lash.</span></h1>
            <p class="lp-hero-lead lp-reveal">Link na bio com sinal de 50% no Pix, confirmação no WhatsApp (automática ou manual), Cartão Fidelidade, Mapa de Cílios e Sobrancelhas e Caixa com alerta da cola — direto na tela inicial do celular. No Plano Pro, toda a Biblioteca A4 vai junto.</p>
            <div class="lp-hero-cta lp-reveal">
              <a class="lp-btn champagne" href="#oferta">Quero o aplicativo</a>
              <a class="lp-text-link" href="./app/">Testar o app agora ↗</a>
            </div>
          </div>
          <div class="lp-hero-specs lp-reveal">
            <div><strong>Android &amp; iPhone</strong><span>Atalho direto na tela inicial</span></div>
            <div><strong>Sinal 50% + WhatsApp</strong><span>QR Pix, Mercado Pago e fila</span></div>
            <div><strong>Pagamento único</strong><span>Pro com App + Arquivos A4</span></div>
          </div>
        </div>

        <div class="lp-hero-media">
          <img id="heroPhoto" src="${editorialUrl('hero-lash-atendimento.webp')}" alt="Lash designer realizando extensão de cílios em cliente no estúdio Lessa Lash" fetchpriority="high" decoding="async">
          <span class="lp-hero-caption">App na tela inicial · Android &amp; iPhone</span>
          <div class="lp-hero-widget" id="heroWidget">
            <div class="lp-widget-top">
              <span>Agenda · Amanhã 09:00</span>
              <span class="lp-status-dot" id="heroStatus">Aguardando confirmação</span>
            </div>
            <div class="lp-widget-body">
              <div>
                <strong>Marina Reis</strong>
                <small>Volume Brasileiro (Y) · Sinal 50% pronto</small>
              </div>
              <button type="button" class="lp-widget-btn" id="heroQuickConfirm">Confirmar ✓</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="temas" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Link na Bio &amp; Agendamento Online com sinal de 50%.</h2>
          <p>Sua cliente filtra seus trabalhos com foto, escolhe apenas os dias e horários que você abriu e, se você ativar o sinal (50%, 30% ou qualquer %), o app já gera o QR Code Pix oficial e calcula o valor exato do link de cada serviço no Mercado Pago ou InfinitePay.</p>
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

            <div class="lp-booking-pillars">
              <div><strong>Catálogo com fotos</strong><span>Escolha modelos prontos em 1 clique ou suba suas fotos, preços e destaque "Mais pedido".</span></div>
              <div><strong>Seus horários exatos</strong><span>Ligue e desligue cada horário aberto e bloqueie a pausa do almoço sem sobreposição.</span></div>
              <div><strong>Sinal opcional sem erro</strong><span>Você escolhe se cobra sinal (50%, 30% ou qualquer %). O app gera o QR Pix oficial e mostra o valor exato do link de cada serviço no Mercado Pago ou InfinitePay.</span></div>
            </div>

            <div class="lp-inline-actions">
              <a class="lp-btn sm" href="./app/#site">Montar meu link no app ↗</a>
              <a class="lp-btn outline sm" href="./agendar/">Testar página /agendar/ ↗</a>
            </div>
          </div>

          <div class="lp-device">
            <div class="lp-device-bar">
              <span>Prévia real · /agendar/</span>
              <span class="lp-device-url">/agendar/?estudio=studio-aurora</span>
            </div>
            <div class="lp-minisite" id="miniSitePreview"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="agenda" class="lp-band lp-stone-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Confirmação no WhatsApp + Agenda sincronizada.</h2>
          <p>Toque nos botões da conversa abaixo para ver a agenda atualizar. No app, você escolhe o modo Automático (pré-programado) ou Manual em 1 clique para confirmações de amanhã e retornos de manutenção.</p>
        </div>

        <div class="lp-wa-mode-strip" id="waModeStrip">
          <div class="lp-wa-mode-card">
            <div class="lp-wa-mode-top">
              <strong>Confirmação de amanhã</strong>
              <span class="lp-wa-mode-badge" id="waBadgeTomorrow">Pré-programado · 09:00</span>
            </div>
            <p>Todas as clientes marcadas para o dia seguinte, com opção de alternar individualmente na fila.</p>
          </div>
          <div class="lp-wa-mode-card">
            <div class="lp-wa-mode-top">
              <strong>Retorno &amp; Manutenção</strong>
              <span class="lp-wa-mode-badge is-manual" id="waBadgeReturn">Manual · 1 clique</span>
            </div>
            <p>Acompanha o prazo de cada trabalho (15, 20, 25 dias e resgate 30+ dias) sem esquecer nenhuma cliente.</p>
          </div>
          <div class="lp-wa-mode-switch">
            <span>Simular modo no app:</span>
            <div class="lp-seg-btns" id="waModeToggle">
              <button type="button" class="is-active" data-wa-demo-mode="auto">Automático</button>
              <button type="button" data-wa-demo-mode="manual">Manual 1 clique</button>
            </div>
            <small id="waModeHint">Modo Automático pré-programado roda em segundo plano ao conectar a WhatsApp Cloud API oficial; o botão Manual funciona na hora.</small>
          </div>
        </div>

        <div class="lp-sim-grid">
          <div class="lp-wa-phone">
            <div class="lp-wa-topbar">
              <div class="lp-wa-avatar" aria-hidden="true">SA</div>
              <div class="lp-wa-contact">
                <strong>Studio Aurora · ${brand}</strong>
                <span>online</span>
              </div>
              <span class="lp-wa-badge-pill">WhatsApp</span>
            </div>
            <div class="lp-wa-canvas">
              <div class="lp-wa-date-chip">HOJE</div>
              <div class="lp-wa-thread" id="waThread" aria-live="polite"></div>
            </div>
            <div class="lp-wa-actions" id="waActions"></div>
          </div>

          <div class="lp-sim-panel">
            <div class="lp-sim-head">
              <div>
                <strong>Agenda · Studio Aurora</strong>
                <small>Horários de amanhã · escolha exata de horários abertos</small>
              </div>
              <span class="lp-sim-tag" id="agendaCounter">2 de 3 confirmados</span>
            </div>
            <div class="lp-agenda-list" id="agendaList"></div>
            <div class="lp-agenda-foot">
              <span>Ao confirmar ou pedir remarcação no WhatsApp, o status aparece na hora na sua agenda.</span>
              <a class="lp-text-link" href="./app/#whatsapp">Abrir Central WhatsApp ↗</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="fidelidade" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Cartão Fidelidade Digital que a cliente guarda no celular.</h2>
          <p>Defina a meta (5, 6, 8 ou 10 selos), o prêmio do seu estúdio e carimbe automaticamente ao concluir cada atendimento. Cada cliente recebe um link exclusivo com QR Code.</p>
        </div>

        <div class="lp-loyalty-grid">
          <div class="lp-loyalty-copy">
            <div class="lp-loyalty-steps">
              <div>
                <span>01</span>
                <div>
                  <strong>Configura 1 vez em Meu Site</strong>
                  <p>Escolha a meta de selos, o prêmio (ex.: Design de Sobrancelhas grátis ou 30% OFF na manutenção) e ligue o carimbo automático ao finalizar o atendimento.</p>
                </div>
              </div>
              <div>
                <span>02</span>
                <div>
                  <strong>Envia no WhatsApp em 1 clique</strong>
                  <p>Direto da ficha da cliente você soma selos, registra resgates e envia o link exclusivo do cartão com as cores do seu estúdio.</p>
                </div>
              </div>
              <div>
                <span>03</span>
                <div>
                  <strong>Cliente salva no celular sem app de loja</strong>
                  <p>Baixa o Cartão PNG 1080×1920 estilo carteira digital, fixa na tela inicial do Android/iPhone e o sistema já nasce preparado para Carteira do Google (Google Wallet).</p>
                </div>
              </div>
            </div>

            <div class="lp-inline-actions">
              <button type="button" class="lp-btn sm" id="loyaltyDemoStamp">+1 selo na prévia</button>
              <button type="button" class="lp-btn outline sm" id="loyaltyDemoReset">Reiniciar selos</button>
              <a class="lp-text-link" href="./app/#clientes">Testar na ficha da cliente ↗</a>
            </div>
          </div>

          <div class="lp-loyalty-stage" id="loyaltyDemoCard" aria-live="polite"></div>
        </div>
      </div>
    </section>

    <section id="lookbook" class="lp-band lp-dark-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Mapa do Olhar (Cílios + Sobrancelhas I·A·C) na palma da mão.</h2>
          <p>Passe pelos efeitos mais pedidos em estúdio para ver foto macro, medidas por zona em milímetros e o diagrama de sobrancelhas I · A · C. No app, cílios e sobrancelhas ficam juntos na ficha da cliente.</p>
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

    <section id="recursos" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Cada parte da rotina organizada em subgrupos claros.</h2>
          <p>Mapa de cílios e sobrancelhas juntos, controle real de caixa e despesas da bancada, alerta da cola e atalho instalável no Android e no iPhone.</p>
        </div>
        <div class="lp-subgroups-grid">
          ${APP_SUBGROUPS.map(g => `
            <article class="lp-subgroup-card">
              <div class="lp-subgroup-top">
                <span class="lp-subgroup-num">${esc(g.num)}</span>
                <span class="lp-subgroup-tag">${esc(g.tag)}</span>
              </div>
              <h3>${esc(g.title)}</h3>
              <p>${esc(g.summary)}</p>
              <ul>
                ${g.bullets.map(b => `<li>${esc(b)}</li>`).join('')}
              </ul>
              <a class="lp-text-link" href="${esc(g.href)}">Abrir no aplicativo ↗</a>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <section id="materiais" class="lp-band lp-stone-band">
      <div class="lp-wrap">
        <div class="lp-section-head">
          <h2>Materiais Imprimíveis A4 — inclusos no Pro ou Só Arquivos no Essencial.</h2>
          <p>Além do aplicativo, você tem acesso à Biblioteca A4 em escala real 1:1 com 50 Fichas de Treino (T01–T50), 50 Mapas (M01–M50) e 50 Atividades práticas (A01–A50). No Plano Pro já vai tudo incluso; no Essencial você leva só os arquivos.</p>
        </div>

        <div class="lp-a4-highlights">
          <div><strong>50 Fichas de Treino</strong><span>T01 a T50 em 5 módulos na aba Fichas</span></div>
          <div><strong>50 Mapas 1:1</strong><span>M01 a M50 por olho, efeitos e sobrancelhas</span></div>
          <div><strong>50 Atividades Práticas</strong><span>A01 a A50 · pinça, fans e moldes reais</span></div>
          <div><strong>18 Arquivos A4</strong><span>Prontos para imprimir com o nome do estúdio</span></div>
        </div>

        <div class="lp-kit-toolbar">
          <div class="lp-kit-filters" id="kitFilters" role="tablist" aria-label="Filtrar materiais por categoria"></div>
          <div class="lp-embla-controls">
            <button type="button" class="lp-nav-arrow" id="kitPrev" aria-label="Material anterior">←</button>
            <span class="lp-embla-count" id="kitCount">01 / 18</span>
            <button type="button" class="lp-nav-arrow" id="kitNext" aria-label="Próximo material">→</button>
          </div>
        </div>

        <div class="lp-embla" id="kitEmbla" aria-roledescription="carrossel" aria-label="Vitrine dos materiais A4">
          <div class="lp-embla-track" id="kitTrack"></div>
        </div>
        <div class="lp-embla-progress" aria-hidden="true"><i id="kitBar"></i></div>
      </div>
    </section>

    <section id="tour" class="lp-band">
      <div class="lp-wrap">
        <div class="lp-section-head"><h2>Como funciona por dentro</h2><p>Telas reais do aplicativo com dados de demonstração. Escolha uma etapa e toque na imagem para ampliar.</p></div>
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
          <h2>Escolha levar só os Arquivos A4 ou o Aplicativo Completo + Arquivos.</h2>
          <p>${B.isPreviewMode ? 'Pagamento único, sem mensalidade. Prévia com valores configuráveis — nenhuma cobrança é processada até a conexão do gateway de pagamento.' : 'Pagamento único, sem mensalidade, com liberação automática pelo e-mail da compra e garantia integral de ' + B.guaranteeDays + ' dias.'}</p>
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
            <small>Aplicativo instalável para Lash Designers (Android &amp; iPhone) + Biblioteca A4 em escala 1:1</small>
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

// ---------- 2. Seletor vivo de temas + estrutura real do /agendar/ com sinal 50% ----------
let activeTheme = MINI_SITE_THEMES[0]
let msFontMode = 'editorial'
let msRadius = activeTheme.radius
let msCat = 'Todos'
let msServiceId = MINI_SITE_DEMO_SERVICES[0].id
let msDayIdx = 0
let msSlotIdx = 1
let msConfirmed = false

const msCategories = ['Todos', ...new Set(MINI_SITE_DEMO_SERVICES.map(s => s.category))]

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

  const filtered = msCat === 'Todos'
    ? MINI_SITE_DEMO_SERVICES
    : MINI_SITE_DEMO_SERVICES.filter(s => s.category === msCat)
  const pickedService = filtered.find(s => s.id === msServiceId) || filtered[0] || MINI_SITE_DEMO_SERVICES[0]
  msServiceId = pickedService.id
  const pickedDay = MINI_SITE_DEMO_DAYS[msDayIdx] || MINI_SITE_DEMO_DAYS[0]
  const pickedSlot = pickedDay.slots[msSlotIdx] || pickedDay.slots[0]
  const depositValue = pickedService.price * 0.5
  const balanceValue = pickedService.price - depositValue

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

      <div class="lp-ms-cats" role="tablist" aria-label="Categorias de serviço">
        ${msCategories.map(cat => `
          <button type="button" class="lp-ms-cat ${cat === msCat ? 'is-picked' : ''}" data-ms-cat="${esc(cat)}">${esc(cat)}</button>
        `).join('')}
      </div>

      <div class="lp-ms-services">
        ${filtered.map(sv => `
          <button type="button" class="lp-ms-service ${sv.id === pickedService.id ? 'is-picked' : ''}" data-ms-sv="${esc(sv.id)}">
            <img src="${editorialUrl(sv.image)}" alt="">
            <span>
              ${sv.featured ? '<em class="lp-ms-badge">Mais pedido</em>' : ''}
              <b>${esc(sv.name)}</b>
              <small>${esc(sv.duration)} · Sinal 50% ${money(sv.price * 0.5)}</small>
            </span>
            <span class="lp-ms-price">${money(sv.price)}</span>
          </button>
        `).join('')}
      </div>

      <div class="lp-ms-days" aria-label="Dias abertos pela profissional">
        ${MINI_SITE_DEMO_DAYS.map((d, i) => `
          <button type="button" class="lp-ms-day ${i === msDayIdx ? 'is-picked' : ''}" data-ms-day="${i}">
            <small>${esc(d.label)}</small>
            <strong>${esc(d.date)}</strong>
          </button>
        `).join('')}
      </div>

      <div class="lp-ms-slots" aria-label="Horários livres">
        ${pickedDay.slots.map((slot, i) => `
          <button type="button" class="lp-ms-slot ${i === msSlotIdx ? 'is-picked' : ''}" data-ms-slot="${i}">${slot}</button>
        `).join('')}
      </div>

      <div class="lp-ms-deposit">
        <div>
          <strong>Sinal de 50%: ${money(depositValue)}</strong>
          <small>Saldo no estúdio: ${money(balanceValue)} · QR Code Pix, Mercado Pago ou InfinitePay</small>
        </div>
      </div>

      ${msConfirmed ? `
        <div class="lp-ms-pix-box">
          <div class="lp-ms-pix-qr">${qrSvg(`PIX-DEMO-STUDIO-AURORA-${pickedService.id}-${depositValue.toFixed(2)}`)}</div>
          <div class="lp-ms-pix-copy">
            <strong>Prévia do Sinal (${money(depositValue)})</strong>
            <small>${esc(pickedService.name)} · ${esc(pickedDay.label)} ${esc(pickedDay.date)} às ${pickedSlot}</small>
            <span class="lp-ms-pay-tags">QR Pix Copia e Cola · Mercado Pago · InfinitePay</span>
          </div>
        </div>
      ` : ''}

      <button type="button" class="lp-ms-cta" id="msDemoCta">
        ${msConfirmed ? 'Horário reservado na prévia · alterar' : `Reservar ${pickedSlot} · Sinal ${money(depositValue)}`}
      </button>
    </div>
  `

  $('#themeMeta').innerHTML = `
    <div><small>Tema ativo</small><strong>${esc(t.name)}</strong></div>
    <div><small>Atmosfera</small><strong>${esc(t.mood)}</strong></div>
    <div><small>Tipografia</small><strong>${msFontMode === 'moderna' ? 'Grotesca Moderna' : esc(t.fontLabel)}</strong></div>
  `

  box.querySelectorAll('[data-ms-cat]').forEach(b => {
    b.onclick = () => { msCat = b.dataset.msCat; msConfirmed = false; renderMiniSite() }
  })
  box.querySelectorAll('[data-ms-sv]').forEach(b => {
    b.onclick = () => { msServiceId = b.dataset.msSv; msConfirmed = false; renderMiniSite() }
  })
  box.querySelectorAll('[data-ms-day]').forEach(b => {
    b.onclick = () => { msDayIdx = Number(b.dataset.msDay); msSlotIdx = 0; msConfirmed = false; renderMiniSite() }
  })
  box.querySelectorAll('[data-ms-slot]').forEach(b => {
    b.onclick = () => { msSlotIdx = Number(b.dataset.msSlot); msConfirmed = false; renderMiniSite() }
  })
  const cta = $('#msDemoCta')
  if (cta) cta.onclick = () => { msConfirmed = !msConfirmed; renderMiniSite() }
}

// ---------- 3. Cartão Fidelidade Digital (prévia interativa) ----------
let loyaltyDemoStamps = 4
const loyaltyDemoGoal = 6

function renderLoyaltyDemo() {
  const host = $('#loyaltyDemoCard')
  if (!host) return
  const done = loyaltyDemoStamps >= loyaltyDemoGoal
  const remaining = Math.max(0, loyaltyDemoGoal - loyaltyDemoStamps)
  host.innerHTML = `
    <div class="lp-pass-card">
      <div class="lp-pass-head">
        <div>
          <span>STUDIO AURORA · CARTÃO FIDELIDADE</span>
          <h3>Marina Reis</h3>
        </div>
        <strong class="lp-pass-count">${loyaltyDemoStamps}/${loyaltyDemoGoal} selos</strong>
      </div>
      <div class="lp-pass-reward">
        <small>Prêmio ao completar</small>
        <strong>Design de Sobrancelhas grátis</strong>
        <span>${done ? 'Prêmio liberado para resgate na bancada ✓' : `Faltam ${remaining} ${remaining === 1 ? 'selo' : 'selos'} · 1 selo por atendimento concluído`}</span>
      </div>
      <div class="lp-pass-stamps" aria-label="Selos do cartão fidelidade">
        ${Array.from({ length: loyaltyDemoGoal }, (_, i) => `
          <span class="${i < loyaltyDemoStamps ? 'is-stamped' : ''}">${i < loyaltyDemoStamps ? '✦' : i + 1}</span>
        `).join('')}
      </div>
      <div class="lp-pass-qr-row">
        <div class="lp-pass-qr">${qrSvg('https://lessalash.exemplo/fidelidade/?studio=studio-aurora&card=demo')}</div>
        <div class="lp-pass-meta">
          <strong>Conferência rápida na bancada</strong>
          <small>Link exclusivo da cliente: /fidelidade/?v=1</small>
          <div class="lp-pass-pills">
            <span>Salvar Cartão PNG</span>
            <span>Tela Inicial</span>
            <span>Google Wallet (pronto)</span>
          </div>
        </div>
      </div>
    </div>
  `
}

// ---------- 4. Vitrine tátil 1:1 (Embla + Atropos) ----------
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

// ---------- 5. Simulação clicável Agenda + WhatsApp em formato fiel ----------
let simState = transitionWaSimulation(WA_SIM_INITIAL, 'reset')
let waDemoMode = 'auto'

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

function renderWaModeStrip() {
  const tBadge = $('#waBadgeTomorrow')
  const rBadge = $('#waBadgeReturn')
  const hint = $('#waModeHint')
  if (!tBadge || !rBadge) return
  if (waDemoMode === 'auto') {
    tBadge.textContent = 'Pré-programado · 09:00'
    tBadge.classList.remove('is-manual')
    rBadge.textContent = 'Pré-programado · 10:00'
    rBadge.classList.remove('is-manual')
    hint.textContent = 'No modo Automático, as mensagens de amanhã e retorno ficam pré-programadas para disparo em segundo plano ao conectar a WhatsApp Cloud API oficial (com botão manual de fallback na fila).'
  } else {
    tBadge.textContent = 'Manual · 1 clique'
    tBadge.classList.add('is-manual')
    rBadge.textContent = 'Manual · 1 clique'
    rBadge.classList.add('is-manual')
    hint.textContent = 'No modo Manual, o app monta a fila de amanhã e de manutenção com os dados de cada cliente e abre seu WhatsApp pronto em 1 clique — sem mensalidade e sem risco de bloqueio.'
  }
}

function renderWaSimulation() {
  const thread = $('#waThread')
  const actions = $('#waActions')
  const list = $('#agendaList')

  thread.innerHTML = `
    <div class="lp-wa-msg in">
      <div class="lp-wa-sender">${esc(simState.studioName)}</div>
      <p>Oi ${esc(simState.firstName)}! Passando para confirmar seu horário de <strong>${esc(simState.service)}</strong> amanhã às <strong>${esc(simState.time)}</strong>.</p>
      <p style="margin-top:6px;">Para a sessão render mais: venha sem maquiagem nos olhos. Podemos confirmar?</p>
      <span class="lp-wa-time">09:00 <i class="lp-wa-ticks" aria-hidden="true">✓✓</i></span>
    </div>
    ${simState.replyClient ? `
      <div class="lp-wa-msg out">
        <p>${esc(simState.replyClient)}</p>
        <span class="lp-wa-time">09:02 <i class="lp-wa-ticks is-read" aria-hidden="true">✓✓</i></span>
      </div>
      <div class="lp-wa-msg in ${simState.status === 'confirmed' ? 'is-ok' : ''}">
        <div class="lp-wa-sender">${esc(simState.studioName)}</div>
        <p>${esc(simState.replyBot)}</p>
        <span class="lp-wa-time">09:02 <i class="lp-wa-ticks" aria-hidden="true">✓✓</i></span>
      </div>
    ` : ''}
  `

  actions.innerHTML = simState.status === 'pending'
    ? `
      <button type="button" class="lp-wa-reply-btn is-primary" data-sim="confirm">✓ Confirmar horário</button>
      <button type="button" class="lp-wa-reply-btn" data-sim="reschedule">↺ Preciso remarcar</button>
    `
    : `
      <button type="button" class="lp-wa-reply-btn" data-sim="reset">Reiniciar simulação</button>
      ${simState.status === 'reschedule' ? '<button type="button" class="lp-wa-reply-btn is-primary" data-sim="confirm">✓ Confirmar horário</button>' : ''}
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

// ---------- 6. Coreografia GSAP + ScrollTrigger + Lenis + Auto-Animate ----------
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

  gsap.from('.lp-reveal', {
    y: 18,
    opacity: 0,
    duration: 0.7,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  })

  if (ST) {
    if (window.innerWidth > 860) {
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
    }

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

function showStep(index) {
  const [file, title, detail, path] = TOUR[index]
  const src = './assets/screens/screen-' + file + '.webp'
  const stage = $('#tour-stage')
  stage.innerHTML = `<button type="button" class="tour-zoom" aria-label="Ampliar tela · ${esc(title)}"><img src="${src}" alt="${esc(title)}"><span>Ampliar ↗</span></button>
    <div class="tour-caption"><h3>0${index + 1} / ${esc(title)}</h3><p>${esc(detail)}</p><a href="./${path}">Testar na demonstração ↗</a></div>`
  document.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.step) === index))
  $('.tour-zoom').onclick = () => {
    const dialog = modal(title, `<div class="tour-full" data-lenis-prevent><img src="${src}" alt="${esc(title)}"></div><p>${esc(detail)}</p>`)
    dialog.querySelector('img').onclick = e => e.target.classList.toggle('natural')
  }
}
document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
  showStep(Number(b.dataset.step))
  if (innerWidth <= 850) $('#tour-stage').scrollIntoView({ block: 'center' })
})
showStep(0)
selectLook(LOOKBOOK_EFFECTS[0].id, false)
selectEyeShape(shapes[0])
renderMiniSite()
renderLoyaltyDemo()
renderWaModeStrip()
renderWaSimulation()
loadCatalog()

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

document.querySelectorAll('[data-look]').forEach(btn => {
  btn.addEventListener('click', () => selectLook(btn.dataset.look, true))
  if (finePointer) btn.addEventListener('mouseenter', () => selectLook(btn.dataset.look, true))
})

document.querySelectorAll('[data-shape]').forEach(btn => {
  btn.addEventListener('click', () => selectEyeShape(btn.dataset.shape))
})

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

document.querySelectorAll('[data-wa-demo-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    waDemoMode = btn.dataset.waDemoMode
    document.querySelectorAll('[data-wa-demo-mode]').forEach(b => b.classList.toggle('is-active', b === btn))
    renderWaModeStrip()
  })
})

$('#loyaltyDemoStamp')?.addEventListener('click', () => {
  loyaltyDemoStamps = loyaltyDemoStamps >= loyaltyDemoGoal ? loyaltyDemoGoal : loyaltyDemoStamps + 1
  renderLoyaltyDemo()
})
$('#loyaltyDemoReset')?.addEventListener('click', () => {
  loyaltyDemoStamps = 4
  renderLoyaltyDemo()
})

$('#kitPrev').addEventListener('click', () => emblaApi?.scrollPrev())
$('#kitNext').addEventListener('click', () => emblaApi?.scrollNext())

$('#heroQuickConfirm').addEventListener('click', () => {
  simState = transitionWaSimulation(simState, simState.status === 'confirmed' ? 'reset' : 'confirm')
  renderWaSimulation()
})

document.querySelectorAll('.lp-faq-item button').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'))
  })
})

initMotion()
