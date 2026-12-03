import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(globalRoot, 'playwright'));

const OUT_DIR = '/home/ananta/nusantara-care/design';
fs.mkdirSync(OUT_DIR, { recursive: true });

const ICONS = {
  logoLight: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#17594C"/><path d="M14 7.5V20.5M7.5 14H20.5" stroke="#F5B73B" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  logoDark: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#0B3B32"/><path d="M14 7.5V20.5M7.5 14H20.5" stroke="#F5B73B" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  home: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
  history: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>`,
  user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>`,
  plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  search: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`,
  trash: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`,
  eye: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  checkCircle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>`,
  alertCircle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><path d="M12 16h.01"/></svg>`,
  shieldAlert: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.5 3.4 9.8 8 11 4.6-1.2 8-5.5 8-11V5l-8-3Z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`,
  fileText: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/></svg>`,
  thumbUp: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
  thumbDown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>`,
  send: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7Z"/></svg>`,
  arrowRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 5l7 7-7 7"/></svg>`,
  arrowLeft: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 19l-7-7 7-7"/></svg>`,
  logout: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`,
  info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
  phone: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.68A2 2 0 0 1 22 16.92Z"/></svg>`,
  x: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  stop: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`,
  lock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
};

const BASE_CSS = `
  :root {
    /* Loka Sehat Nusantara — Warm Architectural Care Palette */
    --shell: #0B3B32;           /* Deep Botanical Pine navigation shell */
    --shell-elevated: #144F44;  /* Active pill & elevated dark surface */
    --shell-border: #1E6356;    /* Hairline inside pine shell */
    --shell-ink: #F5F2EB;       /* Warm ivory text on pine (11.8:1) */
    --shell-muted: #DDF0E7;     /* Tinted sage-ivory on pine (10.3:1 on shell, 7.6:1 on elevated) */
    --gold: #F5B73B;            /* Warm marigold dot/accent on dark pine */

    --primary: #0D5C4B;         /* Rich Jade-Pine primary CTA (8.1:1 w/ white) */
    --primary-tint: #E4EFEA;    /* Soft sage tint */
    --primary-ink: #0B3B32;     /* Deep pine ink on light tints (10.4:1) */

    --canvas: #F4F0E8;          /* Warm Limestone ground */
    --sheet: #FFFDF9;           /* Warm Ivory reading/editorial sheet */
    --sand: #EAE4D7;            /* Warm Sandstone secondary panel */
    --rule: #DDD6C8;            /* Editorial hairline divider */
    --rule-strong: #B8AFA0;     /* Input border */

    --ink: #14231F;             /* Deep espresso-pine ink (15.4:1 on sheet) */
    --ink-muted: #3F524C;       /* Secondary ink (7.9:1 on sheet) */

    --success-bg: #E6F7EE;
    --success-border: #047857;
    --success-ink: #064E3B;

    --error-bg: #FEF2F2;
    --error-border: #B91C1C;
    --error-ink: #7F1D1D;
    --emergency-head: #991B1B;

    --warn-bg: #FEF5E7;
    --warn-border: #C27803;
    --warn-ink: #78350F;

    --skel: #DDD7CB;
    --skel-hi: #EAE4D9;
    --radius: 8px;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  button, input { font-family: inherit; }

  body {
    font-family: 'Noto Sans', system-ui, -apple-system, sans-serif;
    background: #DFD9CC;
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
    padding: 32px;
    width: 1600px;
  }

  /* Strict 14 / 16 / 20 / 24 px typography scale */
  .t-14 { font-size: 14px; line-height: 20px; }
  .t-16 { font-size: 16px; line-height: 24px; }
  .t-20 { font-size: 20px; line-height: 28px; font-family: 'Noto Sans Display', 'Noto Sans', sans-serif; letter-spacing: -0.015em; }
  .t-24 { font-size: 24px; line-height: 32px; font-family: 'Noto Sans Display', 'Noto Sans', sans-serif; letter-spacing: -0.02em; }
  .mono { font-family: 'DejaVu Sans Mono', monospace; font-variant-numeric: tabular-nums; }
  .fw-500 { font-weight: 500; }
  .fw-600 { font-weight: 600; }
  .fw-700 { font-weight: 700; }
  .muted { color: var(--ink-muted); }

  /* Board header */
  .board-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #C5BEB0;
  }
  .board-title { display: flex; align-items: center; gap: 16px; }
  .board-meta { display: flex; gap: 8px; align-items: center; }
  .spec-chip {
    background: var(--sheet);
    border: 1px solid var(--rule);
    border-radius: var(--radius);
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-muted);
    white-space: nowrap;
  }

  /* Frames */
  .frames { display: flex; gap: 32px; align-items: flex-start; }
  .frame-col { display: flex; flex-direction: column; gap: 8px; }
  .frame-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-muted);
    display: flex;
    justify-content: space-between;
    gap: 16px;
    white-space: nowrap;
  }

  .desktop-frame {
    width: 1112px;
    min-height: 824px;
    background: var(--canvas);
    border: 1px solid #C5BEB0;
    border-radius: var(--radius);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  .mobile-frame {
    width: 392px;
    min-height: 824px;
    background: var(--canvas);
    border: 1px solid #C5BEB0;
    border-radius: var(--radius);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  /* Controls — strict radius 8px, min-height 48px, semantic button reset */
  .btn-primary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 24px;
    background: var(--primary);
    color: #FFFFFF;
    border: 1px solid var(--primary);
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .btn-fab {
    min-height: 56px;
    padding: 0 24px;
    box-shadow: 0 8px 24px rgba(11, 59, 50, 0.30);
  }
  .btn-danger-solid {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 16px;
    background: var(--emergency-head);
    color: #FFFFFF;
    border: 1px solid var(--emergency-head);
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 16px;
    background: var(--sheet);
    color: var(--ink);
    border: 1px solid var(--rule-strong);
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
  .btn-shell-ghost {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 16px;
    background: var(--shell-elevated);
    color: var(--shell-ink);
    border: 1px solid var(--shell-border);
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
  .btn-shell-hit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    min-width: 48px;
    padding: 0 16px;
    background: transparent;
    color: var(--gold);
    border: none;
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
  .btn-danger-outline {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 16px;
    background: var(--sheet);
    color: var(--error-ink);
    border: 1px solid var(--error-border);
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
  .btn-text {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 16px;
    background: transparent;
    color: var(--primary-ink);
    border: none;
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
  .btn-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: var(--canvas);
    color: var(--ink-muted);
    border: 1px solid var(--rule);
    border-radius: var(--radius);
    flex-shrink: 0;
  }
  .btn-icon-ghost {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: transparent;
    color: inherit;
    border: none;
    border-radius: var(--radius);
    flex-shrink: 0;
  }

  /* Surfaces (No generic grey-card-soup!) */
  .sheet {
    background: var(--sheet);
    border-radius: var(--radius);
  }
  .sand-panel {
    background: var(--sand);
    border-radius: var(--radius);
  }

  /* Inputs */
  .field { display: flex; flex-direction: column; gap: 8px; }
  .field-label { font-size: 14px; font-weight: 600; color: var(--ink); }
  .input-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 48px;
    padding: 0 16px;
    background: var(--sheet);
    border: 1px solid var(--rule-strong);
    border-radius: var(--radius);
    font-size: 16px;
    color: var(--ink);
    gap: 8px;
  }
  .input-box.has-icon-end {
    padding-right: 0;
  }
  .input-readonly {
    background: var(--sand);
    color: var(--ink-muted);
    border-color: var(--rule);
  }

  /* Toasts */
  .toast {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 16px;
    border-radius: var(--radius);
    font-size: 14px;
    font-weight: 600;
  }
  .toast-success {
    background: var(--success-bg);
    border: 1px solid var(--success-border);
    color: var(--success-ink);
  }
  .toast-error {
    background: var(--error-bg);
    border: 1px solid var(--error-border);
    color: var(--error-ink);
  }

  /* Committed Deep Botanical Pine Navigation Shell */
  .app-shell { display: flex; flex: 1; min-height: 824px; }
  .sidebar {
    width: 248px;
    background: var(--shell);
    color: var(--shell-ink);
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .brand-row { display: flex; align-items: center; gap: 8px; padding: 8px; }
  .nav-list { display: flex; flex-direction: column; gap: 8px; margin-top: 24px; }
  .nav-item {
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 48px;
    padding: 0 16px;
    border-radius: var(--radius);
    font-size: 16px;
    font-weight: 500;
    color: var(--shell-muted);
    position: relative;
    white-space: nowrap;
  }
  .nav-item.active {
    background: var(--shell-elevated);
    color: var(--shell-ink);
    font-weight: 600;
  }
  .nav-dot {
    width: 8px;
    height: 8px;
    border-radius: 8px;
    background: var(--gold);
    margin-left: auto;
  }
  .main-pane {
    flex: 1;
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    position: relative;
  }

  /* Ruled Editorial Ledger Rows */
  .ledger-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 24px;
    border-bottom: 1px solid var(--rule);
  }
  .ledger-row:last-child { border-bottom: none; }

  /* Mobile Deep Pine Anchor Bar + Bottom Nav */
  .mobile-top-pine {
    height: 64px;
    background: var(--shell);
    color: var(--shell-ink);
    padding: 0 8px 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .mobile-body {
    flex: 1;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    position: relative;
  }
  .mobile-bottom-nav {
    height: 72px;
    background: var(--sheet);
    border-top: 1px solid var(--rule);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 8px;
    gap: 8px;
    flex-shrink: 0;
  }
  .mobile-tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 56px;
    padding: 8px;
    border-radius: var(--radius);
    font-size: 14px;
    font-weight: 500;
    color: var(--ink-muted);
    gap: 0;
  }
  .mobile-tab.active {
    background: var(--primary-tint);
    color: var(--primary-ink);
    font-weight: 700;
  }

  /* Inline citation marker */
  .cite-ref {
    display: inline-block;
    font-family: 'DejaVu Sans Mono', monospace;
    font-size: 14px;
    font-weight: 700;
    color: var(--primary);
    margin-left: 4px;
  }

  /* Skeleton */
  .skel {
    background: linear-gradient(90deg, var(--skel) 25%, var(--skel-hi) 50%, var(--skel) 75%);
    border-radius: var(--radius);
  }
`;

function wrapBoard(title, subtitle, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8" /><style>${BASE_CSS}</style></head>
<body>
  <div class="board-header">
    <div class="board-title">
      ${ICONS.logoDark}
      <div>
        <div class="t-20 fw-700">${title}</div>
        <div class="t-14 muted">${subtitle}</div>
      </div>
    </div>
    <div class="board-meta">
      <div class="spec-chip">Loka Sehat Nusantara</div>
      <div class="spec-chip">Font: 14 / 16 / 20 / 24 px</div>
      <div class="spec-chip">8px Grid • Radius 8px • ≥48px • ≥4.5:1</div>
    </div>
  </div>
  ${bodyHtml}
</body>
</html>`;
}

function sidebarHtml(activeKey) {
  const item = (key, icon, label) => `
    <div class="nav-item ${activeKey === key ? 'active' : ''}">
      ${icon}<span>${label}</span>${activeKey === key ? '<span class="nav-dot"></span>' : ''}
    </div>`;
  return `
    <div class="sidebar">
      <div>
        <div class="brand-row">
          ${ICONS.logoLight}
          <span class="t-20 fw-700" style="color:var(--shell-ink);">Nusantara Care</span>
        </div>
        <div class="nav-list">
          ${item('dashboard', ICONS.home, 'Dashboard')}
          ${item('history', ICONS.history, 'Riwayat Obrolan')}
          ${item('profile', ICONS.user, 'Profil & Tentang')}
        </div>
      </div>
      <div style="border-top:1px solid var(--shell-border); padding-top:16px; display:flex; align-items:center; gap:8px;">
        <div style="width:40px; height:40px; border-radius:8px; background:var(--shell-elevated); color:var(--gold); display:flex; align-items:center; justify-content:center; font-weight:700; flex-shrink:0;" class="t-14">SR</div>
        <div>
          <div class="t-14 fw-700" style="color:var(--shell-ink);">Siti Rahmawati</div>
          <div class="t-14" style="color:var(--shell-muted);">siti.rahma@email.id</div>
        </div>
      </div>
    </div>`;
}

const BOARDS = [
  // 01. LANDING / GET STARTED — Architectural Split Hero + Deep Pine Clinical Showcase (Desktop & Mobile)
  {
    file: '01-landing-get-started.png',
    html: wrapBoard(
      'Nusantara Care — 01. Landing / Get Started',
      'Komposisi Editorial Split + Pratinjau Rujukan Deep Pine di Desktop & Smartphone • 1 CTA Utama • Target ≥48px',
      `<div class="frames">
        <div class="frame-col">
          <div class="frame-label"><span>Desktop Web View</span><span>Responsive Breakpoint ≥ 1024px</span></div>
          <div class="desktop-frame">
            <div style="height:72px; background:var(--canvas); border-bottom:1px solid var(--rule); padding:0 48px; display:flex; align-items:center; justify-content:space-between;">
              <div style="display:flex; align-items:center; gap:8px;">
                ${ICONS.logoDark}
                <span class="t-20 fw-700">Nusantara Care</span>
              </div>
              <div style="display:flex; align-items:center; gap:16px;">
                <button type="button" class="btn-text">Tentang &amp; Disclaimer</button>
                <button type="button" class="btn-secondary">Masuk</button>
              </div>
            </div>

            <div style="flex:1; display:grid; grid-template-columns: 1.1fr 0.9fr;">
              <div style="padding:48px; display:flex; flex-direction:column; justify-content:space-between; gap:32px;">
                <div style="display:flex; flex-direction:column; gap:24px;">
                  <h1 class="t-24 fw-700" style="color:var(--ink);">Informasi Kesehatan Awal yang Jelas, Berbasis Rujukan, dan Aman untuk Keluarga Indonesia</h1>
                  <p class="t-16 muted">Tanyakan keluhan ringan kapan saja dengan bahasa sehari-hari. Nyaman dibaca usia 18–60 tahun di ponsel maupun komputer, lengkap dengan kutipan panduan resmi.</p>
                  <div style="display:flex; align-items:center; gap:16px;">
                    <button type="button" class="btn-primary">Mulai Konsultasi ${ICONS.arrowRight}</button>
                    <span class="t-14 muted">Gratis • Tanpa iklan • Privasi terjaga</span>
                  </div>
                </div>

                <div style="border-top:1px solid var(--rule); padding-top:24px; display:grid; grid-template-columns: repeat(3, 1fr); gap:24px;">
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <span style="color:var(--primary); display:flex;">${ICONS.fileText}</span>
                    <div class="t-16 fw-700">Rujukan Dokumen</div>
                    <div class="t-14 muted">Jawaban menyertakan kutipan panduan medis tepercaya.</div>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <span style="color:var(--primary); display:flex;">${ICONS.checkCircle}</span>
                    <div class="t-16 fw-700">Nyaman Semua Usia</div>
                    <div class="t-14 muted">Huruf lega 16px+, kontras tinggi, tombol ≥48px.</div>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <span style="color:var(--error-ink); display:flex;">${ICONS.shieldAlert}</span>
                    <div class="t-16 fw-700">Siaga Darurat</div>
                    <div class="t-14 muted">Deteksi tanda bahaya darurat langsung ke 118/119/112.</div>
                  </div>
                </div>
              </div>

              <div style="background:var(--shell); color:var(--shell-ink); padding:48px 32px; display:flex; flex-direction:column; justify-content:space-between; gap:24px;">
                <div style="display:flex; flex-direction:column; gap:16px;">
                  <div class="t-16 fw-700" style="color:var(--gold);">Pratinjau Jawaban Berbasis Rujukan</div>
                  <div style="background:var(--shell-elevated); border:1px solid var(--shell-border); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:8px;">
                    <div class="t-14" style="color:var(--shell-muted);">Pertanyaan Pengguna</div>
                    <div class="t-16 fw-600" style="color:var(--shell-ink);">"Demam 38°C sejak semalam dan badan pegal. Apa langkah awal yang aman?"</div>
                  </div>
                  <div style="background:var(--sheet); color:var(--ink); border-radius:8px; padding:24px; display:flex; flex-direction:column; gap:16px;">
                    <div class="t-16">Perbanyak minum air putih, istirahat cukup, dan kompres air hangat di dahi.<span class="cite-ref">[1]</span> Segera periksa ke dokter bila demam lebih dari 3 hari atau melebihi 39°C.</div>
                    <div style="display:flex; flex-direction:column; gap:8px; border-top:1px solid var(--rule); padding-top:16px;">
                      <span class="t-14 fw-700 muted">Rujukan Sumber:</span>
                      <div style="display:inline-flex; align-items:center; gap:8px; background:var(--primary-tint); color:var(--primary-ink); padding:8px 16px; border-radius:8px; width:fit-content;" class="t-14 fw-600">
                        ${ICONS.fileText} [1] Kemenkes RI — Panduan Demam Dewasa
                      </div>
                    </div>
                  </div>
                </div>

                <div style="background:var(--shell-elevated); border:1px solid var(--shell-border); border-radius:8px; padding:16px; display:flex; align-items:flex-start; gap:8px;">
                  <span style="color:var(--gold); display:flex;">${ICONS.info}</span>
                  <span class="t-14" style="color:var(--shell-muted);">Nusantara Care bersifat edukatif, bukan pengganti dokter, tidak mendiagnosis, dan tidak meresepkan obat.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="frame-col">
          <div class="frame-label"><span>Smartphone View</span><span>390px • Pratinjau Rujukan</span></div>
          <div class="mobile-frame">
            <div class="mobile-top-pine">
              <div style="display:flex; align-items:center; gap:8px;">
                ${ICONS.logoLight}
                <span class="t-20 fw-700">Nusantara Care</span>
              </div>
              <button type="button" class="btn-shell-hit">Masuk</button>
            </div>

            <div class="mobile-body" style="gap:16px; justify-content:space-between;">
              <div style="display:flex; flex-direction:column; gap:16px;">
                <h1 class="t-24 fw-700">Informasi Kesehatan Awal yang Cepat &amp; Aman</h1>
                <p class="t-16 muted">Tanyakan keluhan ringan kapan saja. Jawaban dilengkapi rujukan panduan resmi dan siaga darurat 118/119/112.</p>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  <button type="button" class="btn-primary" style="width:100%;">Mulai Konsultasi ${ICONS.arrowRight}</button>
                  <div class="t-14 muted" style="text-align:center;">Gratis • Tanpa iklan • Privasi terjaga</div>
                </div>
              </div>

              <div style="background:var(--shell); color:var(--shell-ink); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:16px;">
                <div class="t-14 fw-700" style="color:var(--gold);">Pratinjau Jawaban Berbasis Rujukan</div>
                <div class="t-14 fw-600" style="color:var(--shell-ink);">"Demam 38°C sejak semalam, apa langkah awal yang aman?"</div>
                <div style="background:var(--sheet); color:var(--ink); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:8px;">
                  <div class="t-14">Perbanyak minum air putih, istirahat cukup, dan kompres air hangat di dahi.<span class="cite-ref">[1]</span></div>
                  <div style="display:inline-flex; align-items:center; gap:8px; background:var(--primary-tint); color:var(--primary-ink); padding:8px; border-radius:8px;" class="t-14 fw-600">
                    ${ICONS.fileText} [1] Kemenkes RI — Demam Dewasa
                  </div>
                </div>
              </div>

              <div style="background:var(--warn-bg); border-radius:8px; padding:16px; color:var(--warn-ink); display:flex; flex-direction:column; gap:8px;">
                <div class="t-14 fw-600">Edukasi awal, bukan pengganti dokter. Deteksi tanda bahaya darurat ke 118/119/112.</div>
                <button type="button" class="btn-text" style="justify-content:flex-start; padding:0; color:var(--warn-ink); text-decoration:underline;">Tentang &amp; Disclaimer Medis</button>
              </div>
            </div>
          </div>
        </div>
      </div>`
    ),
  },

  // 02. AUTH (SPLIT-SCREEN EDITORIAL LOGIN + MOBILE REGISTER)
  {
    file: '02-auth-login-register.png',
    html: wrapBoard(
      'Nusantara Care — 02. Autentikasi (Login & Register)',
      'Split-Screen Editorial Pine & Warm Ivory • Bahasa Sederhana • Single Error Banner • Target ≥48px',
      `<div class="frames">
        <div class="frame-col">
          <div class="frame-label"><span>Desktop Login + Error Banner</span><span>State: Kredensial Salah (401)</span></div>
          <div class="desktop-frame">
            <div style="flex:1; display:grid; grid-template-columns: 0.85fr 1.15fr; min-height:824px;">
              <div style="background:var(--shell); color:var(--shell-ink); padding:48px 32px; display:flex; flex-direction:column; justify-content:space-between;">
                <div style="display:flex; align-items:center; gap:8px;">
                  ${ICONS.logoLight}
                  <span class="t-20 fw-700">Nusantara Care</span>
                </div>

                <div style="display:flex; flex-direction:column; gap:24px;">
                  <h2 class="t-24 fw-700" style="color:var(--shell-ink);">Pendamping Informasi Kesehatan Pribadi yang Privat</h2>
                  <div style="display:flex; flex-direction:column; gap:16px;">
                    <div style="display:flex; gap:16px; align-items:flex-start;">
                      <span style="color:var(--gold); display:flex;">${ICONS.checkCircle}</span>
                      <span class="t-16" style="color:var(--shell-muted);">Riwayat konsultasi tersimpan aman dan hanya dapat dilihat oleh akun Anda.</span>
                    </div>
                    <div style="display:flex; gap:16px; align-items:flex-start;">
                      <span style="color:var(--gold); display:flex;">${ICONS.lock}</span>
                      <span class="t-16" style="color:var(--shell-muted);">Sesi login terlindungi secara otomatis dan privat di perangkat Anda.</span>
                    </div>
                    <div style="display:flex; gap:16px; align-items:flex-start;">
                      <span style="color:var(--gold); display:flex;">${ICONS.shieldAlert}</span>
                      <span class="t-16" style="color:var(--shell-muted);">Pagar keselamatan medis &amp; peringatan darurat 118/119/112 selalu aktif.</span>
                    </div>
                  </div>
                </div>

                <div class="t-14" style="color:var(--shell-muted); border-top:1px solid var(--shell-border); padding-top:16px;">
                  Tim Pengembang Nusantara Care • Indonesia
                </div>
              </div>

              <div style="background:var(--sheet); padding:48px 64px; display:flex; flex-direction:column; justify-content:center; gap:24px;">
                <div style="display:flex; flex-direction:column; gap:8px;">
                  <h1 class="t-24 fw-700">Masuk ke Akun Anda</h1>
                  <p class="t-16 muted">Masukkan email dan password terdaftar untuk melanjutkan.</p>
                </div>

                <div class="toast toast-error" role="alert">
                  ${ICONS.alertCircle}
                  <span>Email atau password salah. Silakan periksa kembali keduanya.</span>
                </div>

                <div style="display:flex; flex-direction:column; gap:16px;">
                  <div class="field">
                    <label class="field-label">Email</label>
                    <div class="input-box" style="border-color:var(--error-border);"><span>budi.santoso@email.id</span></div>
                  </div>
                  <div class="field">
                    <div style="display:flex; align-items:center; justify-content:space-between;">
                      <label class="field-label">Password</label>
                      <button type="button" class="btn-text" style="padding:0 8px; font-size:14px;">Lupa password?</button>
                    </div>
                    <div class="input-box has-icon-end" style="border-color:var(--error-border);">
                      <span>••••••••</span>
                      <button type="button" class="btn-icon-ghost" style="color:var(--ink-muted);" aria-label="Tampilkan password">${ICONS.eye}</button>
                    </div>
                  </div>
                </div>

                <button type="button" class="btn-primary" style="width:100%;">Masuk</button>

                <div style="display:flex; align-items:center; justify-content:center; gap:8px;">
                  <span class="t-16 muted">Belum memiliki akun?</span>
                  <button type="button" class="btn-text" style="padding:0 8px;">Daftar Akun Baru</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="frame-col">
          <div class="frame-label"><span>Smartphone Register</span><span>390px • Success Toast</span></div>
          <div class="mobile-frame">
            <div style="background:var(--shell); color:var(--shell-ink); padding:16px; display:flex; flex-direction:column; gap:16px;">
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <div style="display:flex; align-items:center; gap:8px;">
                  ${ICONS.logoLight}
                  <span class="t-20 fw-700">Nusantara Care</span>
                </div>
                <button type="button" class="btn-shell-hit">Masuk</button>
              </div>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <h1 class="t-24 fw-700">Buat Akun Baru</h1>
                <p class="t-14" style="color:var(--shell-muted);">Mulai konsultasi kesehatan awal Anda secara privat.</p>
              </div>
            </div>

            <div class="mobile-body" style="gap:16px; background:var(--sheet);">
              <div class="toast toast-success" role="status">
                ${ICONS.checkCircle}
                <span>Registrasi berhasil! Mengarahkan ke Dashboard...</span>
              </div>

              <div class="field">
                <label class="field-label">Nama Lengkap</label>
                <div class="input-box"><span>Siti Rahmawati</span></div>
              </div>
              <div class="field">
                <label class="field-label">Email</label>
                <div class="input-box"><span>siti.rahma@email.id</span></div>
              </div>
              <div class="field">
                <label class="field-label">Password</label>
                <div class="input-box has-icon-end">
                  <span>••••••••</span>
                  <button type="button" class="btn-icon-ghost" style="color:var(--ink-muted);" aria-label="Tampilkan password">${ICONS.eye}</button>
                </div>
                <span class="t-14 muted">Minimal 6 karakter</span>
              </div>

              <button type="button" class="btn-primary" style="width:100%; margin-top:8px;">Daftar Akun</button>

              <div style="display:flex; align-items:center; justify-content:center; gap:8px;">
                <span class="t-14 muted">Sudah punya akun?</span>
                <button type="button" class="btn-text" style="padding:0 8px; font-size:14px;">Masuk sekarang</button>
              </div>
            </div>
          </div>
        </div>
      </div>`
    ),
  },

  // 03. DASHBOARD (DEEP PINE SHELL + HEADER CTA + ASYMMETRIC LEDGER + MOBILE FAB & SKELETON)
  {
    file: '03-dashboard-and-skeleton.png',
    html: wrapBoard(
      'Nusantara Care — 03. Dashboard & Loading Skeleton',
      'Shell Deep Pine • Header CTA Konsisten di Desktop • FAB Thumb-Zone di Mobile • Ruled Ledger & FAQ',
      `<div class="frames">
        <div class="frame-col">
          <div class="frame-label"><span>Desktop Dashboard (Data API Dimuat)</span><span>Header CTA + Login Success Toast</span></div>
          <div class="desktop-frame">
            <div class="app-shell">
              ${sidebarHtml('dashboard')}

              <div class="main-pane">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:16px;">
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <h1 class="t-24 fw-700">Halo, Siti Rahmawati</h1>
                    <p class="t-16 muted">Ringkasan riwayat dan topik kesehatan populer hari ini.</p>
                  </div>
                  <button type="button" class="btn-primary">${ICONS.plus} Obrolan Baru</button>
                </div>

                <div class="toast toast-success" role="status">
                  ${ICONS.checkCircle}
                  <span>Login berhasil! Selamat datang kembali, Siti Rahmawati.</span>
                </div>

                <div style="display:grid; grid-template-columns: 1.35fr 0.95fr; gap:24px; align-items:start;">
                  <div class="sheet" style="overflow:hidden;">
                    <div style="padding:16px 24px; border-bottom:1px solid var(--rule); display:flex; justify-content:space-between; align-items:center;">
                      <h2 class="t-20 fw-700">Obrolan Terakhir</h2>
                      <button type="button" class="btn-text" style="padding:0 8px; font-size:14px;">Lihat Semua</button>
                    </div>

                    <div class="ledger-row" style="align-items:center;">
                      <div style="display:flex; flex-direction:column; gap:8px;">
                        <div class="t-16 fw-700">Tips meredakan demam ringan di rumah</div>
                        <div class="t-14 muted">Perbanyak cairan, istirahat cukup, dan kompres air hangat di dahi...</div>
                        <div style="display:flex; gap:16px;" class="t-14">
                          <span class="mono fw-600" style="color:var(--primary-ink);">Hari ini, 14:20</span>
                          <span class="muted">4 pesan • 2 rujukan</span>
                        </div>
                      </div>
                      <span style="color:var(--primary); display:flex;">${ICONS.arrowRight}</span>
                    </div>

                    <div class="ledger-row" style="align-items:center;">
                      <div style="display:flex; flex-direction:column; gap:8px;">
                        <div class="t-16 fw-700">Cara mengatasi sakit maag setelah makan</div>
                        <div class="t-14 muted">Makan porsi kecil namun teratur dan hindari berbaring langsung...</div>
                        <div style="display:flex; gap:16px;" class="t-14">
                          <span class="mono fw-600" style="color:var(--primary-ink);">Kemarin, 19:05</span>
                          <span class="muted">6 pesan • 2 rujukan</span>
                        </div>
                      </div>
                      <span style="color:var(--primary); display:flex;">${ICONS.arrowRight}</span>
                    </div>

                    <div class="ledger-row" style="align-items:center;">
                      <div style="display:flex; flex-direction:column; gap:8px;">
                        <div class="t-16 fw-700">Pusing setelah kurang tidur semalaman</div>
                        <div class="t-14 muted">Cukupi waktu tidur 7–8 jam dan batasi konsumsi kafein sore hari...</div>
                        <div style="display:flex; gap:16px;" class="t-14">
                          <span class="mono fw-600" style="color:var(--primary-ink);">30 Nov, 09:15</span>
                          <span class="muted">5 pesan • 1 rujukan</span>
                        </div>
                      </div>
                      <span style="color:var(--primary); display:flex;">${ICONS.arrowRight}</span>
                    </div>
                  </div>

                  <div class="sand-panel" style="overflow:hidden;">
                    <div style="padding:24px 24px 16px 24px; border-bottom:1px solid var(--rule);">
                      <h2 class="t-20 fw-700">Topik &amp; FAQ Populer</h2>
                      <div class="t-14 muted" style="margin-top:8px;">Ketuk topik untuk memulai obrolan baru</div>
                    </div>

                    <div class="ledger-row" style="align-items:center;">
                      <span class="t-16 fw-600">Kapan batuk perlu diperiksa ke dokter?</span>
                      <span style="color:var(--primary); display:flex; flex-shrink:0;">${ICONS.plus}</span>
                    </div>
                    <div class="ledger-row" style="align-items:center;">
                      <span class="t-16 fw-600">Pertolongan pertama demam pada dewasa</span>
                      <span style="color:var(--primary); display:flex; flex-shrink:0;">${ICONS.plus}</span>
                    </div>
                    <div class="ledger-row" style="align-items:center;">
                      <span class="t-16 fw-600" style="color:var(--error-ink);">Tanda bahaya nyeri dada yang harus ke IGD</span>
                      <span style="color:var(--error-ink); display:flex; flex-shrink:0;">${ICONS.shieldAlert}</span>
                    </div>
                    <div class="ledger-row" style="align-items:center;">
                      <span class="t-16 fw-600">Cara menjaga hidrasi saat diare ringan</span>
                      <span style="color:var(--primary); display:flex; flex-shrink:0;">${ICONS.plus}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="frame-col">
          <div class="frame-label"><span>Smartphone Skeleton</span><span>390px • Memuat API</span></div>
          <div class="mobile-frame">
            <div class="mobile-top-pine">
              <div style="display:flex; align-items:center; gap:8px;">
                ${ICONS.logoLight}
                <span class="t-20 fw-700">Nusantara Care</span>
              </div>
              <span class="t-14" style="color:var(--shell-muted); padding-right:8px;">Memuat...</span>
            </div>

            <div class="mobile-body" style="padding-bottom:88px;">
              <div style="display:flex; flex-direction:column; gap:8px;">
                <div class="skel" style="height:24px; width:208px;"></div>
                <div class="skel" style="height:16px; width:280px;"></div>
              </div>

              <div class="sheet" style="padding:16px; display:flex; flex-direction:column; gap:16px;">
                <div class="skel" style="height:20px; width:160px;"></div>
                <div style="border-top:1px solid var(--rule); padding-top:16px; display:flex; flex-direction:column; gap:8px;">
                  <div class="skel" style="height:16px; width:264px;"></div>
                  <div class="skel" style="height:14px; width:208px;"></div>
                </div>
                <div style="border-top:1px solid var(--rule); padding-top:16px; display:flex; flex-direction:column; gap:8px;">
                  <div class="skel" style="height:16px; width:240px;"></div>
                  <div class="skel" style="height:14px; width:184px;"></div>
                </div>
              </div>

              <div class="sand-panel" style="padding:16px; display:flex; flex-direction:column; gap:16px;">
                <div class="skel" style="height:20px; width:184px;"></div>
                <div class="skel" style="height:48px; width:100%;"></div>
              </div>

              <button type="button" class="btn-primary btn-fab" style="position:absolute; bottom:16px; right:16px; padding:0 16px;">
                ${ICONS.plus} Obrolan Baru
              </button>
            </div>

            <div class="mobile-bottom-nav">
              <div class="mobile-tab active">${ICONS.home}<span>Dashboard</span></div>
              <div class="mobile-tab">${ICONS.history}<span>Riwayat</span></div>
              <div class="mobile-tab">${ICONS.user}<span>Profil</span></div>
            </div>
          </div>
        </div>
      </div>`
    ),
  },

  // 04. HISTORY CHAT + DELETE CONFIRMATION + EMPTY SEARCH STATE
  {
    file: '04-history-chat-and-empty-state.png',
    html: wrapBoard(
      'Nusantara Care — 04. History Chat & Empty State Pencarian',
      'Ruled Timeline + Aksi Buka & Hapus Berkonfirmasi • Pencarian Cepat • Empty State Tanpa Icon-Tile Slop',
      `<div class="frames">
        <div class="frame-col">
          <div class="frame-label"><span>Desktop History Chat</span><span>Ruled Timeline + Aksi Buka + Dialog Konfirmasi Hapus</span></div>
          <div class="desktop-frame">
            <div class="app-shell">
              ${sidebarHtml('history')}

              <div class="main-pane">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:16px;">
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <h1 class="t-24 fw-700">Riwayat Obrolan</h1>
                    <p class="t-16 muted">Buka kembali sesi lama untuk membaca ulang rujukan dan saran kesehatan.</p>
                  </div>
                  <button type="button" class="btn-primary">${ICONS.plus} Obrolan Baru</button>
                </div>

                <div class="input-box" style="max-width:560px;">
                  <div style="display:flex; align-items:center; gap:8px; color:var(--ink-muted);">
                    ${ICONS.search}
                    <span class="t-16 muted">Cari topik atau keluhan sebelumnya...</span>
                  </div>
                </div>

                <div class="sheet" style="overflow:hidden;">
                  <div style="padding:16px 24px; background:var(--sand); border-bottom:1px solid var(--rule);" class="t-14 fw-700 muted">HARI INI</div>

                  <div class="ledger-row" style="align-items:center;">
                    <div style="width:88px; flex-shrink:0;" class="t-14 fw-700 mono muted">14:20</div>
                    <div style="flex:1; display:flex; flex-direction:column; gap:8px;">
                      <div class="t-16 fw-700">Tips meredakan demam ringan di rumah</div>
                      <div class="t-14 muted">Kompres hangat di dahi, perbanyak minum air putih, dan istirahat cukup...</div>
                      <div class="t-14 fw-600" style="color:var(--primary-ink);">4 pesan • 2 rujukan dokumen</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <button type="button" class="btn-text" style="padding:0 16px;">Buka ${ICONS.arrowRight}</button>
                      <button type="button" class="btn-icon" aria-label="Hapus sesi">${ICONS.trash}</button>
                    </div>
                  </div>

                  <div class="ledger-row" style="align-items:center;">
                    <div style="width:88px; flex-shrink:0;" class="t-14 fw-700 mono muted">09:15</div>
                    <div style="flex:1; display:flex; flex-direction:column; gap:8px;">
                      <div class="t-16 fw-700">Pusing setelah kurang tidur semalaman</div>
                      <div class="t-14 muted">Cukupi waktu tidur 7–8 jam dan hindari konsumsi kafein berlebihan...</div>
                      <div class="t-14 fw-600" style="color:var(--primary-ink);">6 pesan • 1 rujukan dokumen</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <button type="button" class="btn-text" style="padding:0 16px;">Buka ${ICONS.arrowRight}</button>
                      <button type="button" class="btn-icon" aria-label="Hapus sesi">${ICONS.trash}</button>
                    </div>
                  </div>

                  <div style="padding:16px 24px; background:var(--sand); border-top:1px solid var(--rule); border-bottom:1px solid var(--rule);" class="t-14 fw-700 muted">KEMARIN</div>

                  <div class="ledger-row" style="align-items:center;">
                    <div style="width:88px; flex-shrink:0;" class="t-14 fw-700 mono muted">19:05</div>
                    <div style="flex:1; display:flex; flex-direction:column; gap:8px;">
                      <div class="t-16 fw-700">Cara mengatasi sakit maag ringan setelah makan</div>
                      <div class="t-14 muted">Makan dalam porsi kecil namun teratur dan hindari makanan terlalu pedas...</div>
                      <div class="t-14 fw-600" style="color:var(--primary-ink);">8 pesan • 2 rujukan dokumen</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <button type="button" class="btn-text" style="padding:0 16px;">Buka ${ICONS.arrowRight}</button>
                      <button type="button" class="btn-icon" aria-label="Hapus sesi">${ICONS.trash}</button>
                    </div>
                  </div>
                </div>

                <div style="background:var(--sand); border-radius:8px; padding:16px 24px; display:flex; align-items:center; justify-content:space-between; gap:16px;">
                  <div style="display:flex; align-items:center; gap:16px;">
                    <span style="color:var(--error-ink); display:flex;">${ICONS.alertCircle}</span>
                    <div>
                      <div class="t-16 fw-700">Konfirmasi Hapus: "Pusing setelah kurang tidur semalaman"?</div>
                      <div class="t-14 muted">Riwayat percakapan yang dihapus tidak dapat dikembalikan.</div>
                    </div>
                  </div>
                  <div style="display:flex; gap:8px; flex-shrink:0;">
                    <button type="button" class="btn-secondary">Batal</button>
                    <button type="button" class="btn-danger-solid">Hapus Sesi</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="frame-col">
          <div class="frame-label"><span>Smartphone Empty State</span><span>390px • Pencarian Kosong</span></div>
          <div class="mobile-frame">
            <div class="mobile-top-pine">
              <span class="t-20 fw-700">Riwayat Obrolan</span>
              <span class="t-14 mono" style="color:var(--gold); padding-right:8px;">0 hasil</span>
            </div>

            <div class="mobile-body">
              <div class="input-box has-icon-end" style="border-color:var(--primary);">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="color:var(--primary); display:flex;">${ICONS.search}</span>
                  <span class="t-16 fw-600">migrain kronis</span>
                </div>
                <button type="button" class="btn-icon-ghost" style="color:var(--ink-muted);" aria-label="Bersihkan pencarian">${ICONS.x}</button>
              </div>

              <div class="sheet" style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:16px; padding:32px 24px;">
                <div style="display:inline-flex; align-items:center; gap:8px; color:var(--primary-ink);">
                  ${ICONS.search}
                  <h2 class="t-20 fw-700">Pencarian Tidak Ditemukan</h2>
                </div>
                <p class="t-16 muted">Tidak ada riwayat obrolan yang cocok dengan kata kunci <strong>"migrain kronis"</strong>.</p>
                <button type="button" class="btn-primary" style="width:100%; margin-top:8px;">${ICONS.plus} Obrolan Baru</button>
                <button type="button" class="btn-text">Reset Pencarian</button>
              </div>
            </div>

            <div class="mobile-bottom-nav">
              <div class="mobile-tab">${ICONS.home}<span>Dashboard</span></div>
              <div class="mobile-tab active">${ICONS.history}<span>Riwayat</span></div>
              <div class="mobile-tab">${ICONS.user}<span>Profil</span></div>
            </div>
          </div>
        </div>
      </div>`
    ),
  },

  // 05. AI CHAT ROOM (CONSISTENT 248px SIDEBAR + INLINE CITATIONS + ACTIONABLE EMERGENCY + DISCLAIMER MODAL)
  {
    file: '05-ai-chat-room.png',
    html: wrapBoard(
      'Nusantara Care — 05. Ruang Obrolan AI, Siaga Darurat & Disclaimer Modal',
      'Sidebar 248px Konsisten • Rujukan Inline [1][2] • Emergency Tap-to-Call 119/118/112 • Modal Disclaimer PRD §7.5',
      `<div style="display:flex; flex-direction:column; gap:32px;">
        <div class="frames">
          <div class="frame-col">
            <div class="frame-label"><span>Desktop Ruang Obrolan AI</span><span>Navigasi Utuh + Rujukan Inline [1][2] + Hentikan Streaming</span></div>
            <div class="desktop-frame">
              <div class="app-shell">
                <div class="sidebar">
                  <div>
                    <div class="brand-row" style="margin-bottom:16px;">
                      ${ICONS.logoLight}
                      <span class="t-20 fw-700" style="color:var(--shell-ink);">Nusantara Care</span>
                    </div>
                    <button type="button" class="btn-shell-ghost" style="width:100%; margin-bottom:24px;">${ICONS.plus} Obrolan Baru</button>
                    <div class="t-14 fw-700" style="color:var(--shell-muted); padding:0 8px; margin-bottom:8px;">RIWAYAT SESI</div>
                    <div style="display:flex; flex-direction:column; gap:8px;">
                      <div class="nav-item active" style="padding:8px 16px; flex-direction:column; align-items:flex-start; gap:0; min-height:56px; justify-content:center;">
                        <span class="t-14 fw-700" style="color:var(--shell-ink);">Tips meredakan demam...</span>
                        <span class="t-14 mono" style="color:var(--gold);">Hari ini, 14:20</span>
                      </div>
                      <div class="nav-item" style="padding:8px 16px; flex-direction:column; align-items:flex-start; gap:0; min-height:56px; justify-content:center;">
                        <span class="t-14 fw-600">Pusing kurang tidur</span>
                        <span class="t-14 mono" style="color:var(--shell-muted);">Hari ini, 09:15</span>
                      </div>
                      <div class="nav-item" style="padding:8px 16px; flex-direction:column; align-items:flex-start; gap:0; min-height:56px; justify-content:center;">
                        <span class="t-14 fw-600">Sakit maag ringan</span>
                        <span class="t-14 mono" style="color:var(--shell-muted);">Kemarin, 19:05</span>
                      </div>
                    </div>
                  </div>
                  <div style="border-top:1px solid var(--shell-border); padding-top:16px; display:flex; flex-direction:column; gap:8px;">
                    <div class="nav-item">${ICONS.home} Dashboard</div>
                    <div class="nav-item">${ICONS.history} Riwayat Obrolan</div>
                    <div class="nav-item">${ICONS.user} Profil &amp; Tentang</div>
                  </div>
                </div>

                <div style="flex:1; display:flex; flex-direction:column; background:var(--canvas);">
                  <div style="height:64px; background:var(--sheet); border-bottom:1px solid var(--rule); padding:0 24px; display:flex; align-items:center; justify-content:space-between;">
                    <div class="t-20 fw-700">Tips meredakan demam ringan di rumah</div>
                    <span style="background:var(--primary-tint); color:var(--primary-ink); padding:8px 16px; border-radius:8px;" class="t-14 fw-600">Riwayat dimuat ulang</span>
                  </div>

                  <div style="background:var(--warn-bg); border-bottom:1px solid var(--warn-border); padding:8px 24px; color:var(--warn-ink); display:flex; align-items:center; justify-content:space-between; gap:16px;" class="t-14 fw-600">
                    <span style="display:flex; align-items:center; gap:8px;">${ICONS.info} Informasi dari Nusantara Care bersifat edukatif dan bukan pengganti konsultasi dokter.</span>
                    <span style="text-decoration:underline; white-space:nowrap;">Baca Disclaimer</span>
                  </div>

                  <div style="flex:1; padding:24px; display:flex; flex-direction:column; gap:16px;">
                    <div style="align-self:flex-end; max-width:560px; display:flex; flex-direction:column; align-items:flex-end; gap:8px;">
                      <div style="background:var(--shell); color:var(--shell-ink); padding:16px; border-radius:8px;" class="t-16">
                        Suhu badan saya 38°C sejak semalam dan badan terasa pegal. Langkah awal apa yang aman dilakukan di rumah?
                      </div>
                      <span class="t-14 mono muted">14:20</span>
                    </div>

                    <div class="sheet" style="align-self:flex-start; max-width:680px; padding:24px; display:flex; flex-direction:column; gap:16px;">
                      <div class="t-16" style="color:var(--ink);">
                        Untuk demam ringan (38°C), langkah perawatan awal yang aman di rumah antara lain:
                        <ul style="margin-top:8px; padding-left:24px; display:flex; flex-direction:column; gap:8px;">
                          <li>Perbanyak minum air putih atau cairan elektrolit untuk mencegah dehidrasi.<span class="cite-ref">[1]</span></li>
                          <li>Istirahat cukup dan kompres air hangat pada dahi atau lipatan tubuh.<span class="cite-ref">[2]</span></li>
                          <li>Segera periksa ke dokter jika demam berlangsung lebih dari 3 hari atau di atas 39°C.<span class="cite-ref">[1]</span></li>
                        </ul>
                      </div>

                      <div style="background:var(--sand); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:8px;">
                        <div class="t-14 fw-700" style="color:var(--primary-ink);">Rujukan Sumber Dokumen (ketuk untuk lihat kutipan):</div>
                        <div style="display:flex; flex-wrap:wrap; gap:8px;">
                          <button type="button" style="display:inline-flex; align-items:center; gap:8px; min-height:48px; background:var(--sheet); color:var(--primary-ink); border:none; padding:0 16px; border-radius:8px;" class="t-14 fw-600">
                            ${ICONS.fileText} <span class="mono">[1]</span> Kemenkes RI — Panduan Demam Dewasa ${ICONS.arrowRight}
                          </button>
                          <button type="button" style="display:inline-flex; align-items:center; gap:8px; min-height:48px; background:var(--sheet); color:var(--primary-ink); border:none; padding:0 16px; border-radius:8px;" class="t-14 fw-600">
                            ${ICONS.fileText} <span class="mono">[2]</span> Pedoman Perawatan Mandiri Puskesmas ${ICONS.arrowRight}
                          </button>
                        </div>
                      </div>

                      <div style="display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--rule); padding-top:16px; gap:16px;">
                        <div>
                          <div class="t-14 fw-600" style="color:var(--primary-ink);">Terima kasih atas masukan Anda.</div>
                          <div class="t-14 mono muted">14:20</div>
                        </div>
                        <div style="display:flex; gap:8px;">
                          <button type="button" style="display:inline-flex; align-items:center; gap:8px; min-height:48px; padding:0 16px; border-radius:8px; background:var(--primary-tint); border:1px solid var(--primary); color:var(--primary-ink);" class="t-14 fw-700">
                            ${ICONS.thumbUp} Membantu
                          </button>
                          <button type="button" style="display:inline-flex; align-items:center; gap:8px; min-height:48px; padding:0 16px; border-radius:8px; background:var(--canvas); border:1px solid var(--rule-strong); color:var(--ink-muted);" class="t-14 fw-600">
                            ${ICONS.thumbDown} Kurang Tepat
                          </button>
                        </div>
                      </div>
                    </div>

                    <div style="align-self:flex-end; max-width:480px; background:var(--shell); color:var(--shell-ink); padding:16px; border-radius:8px;" class="t-16">
                      Apakah boleh mandi menggunakan air hangat saat demam?
                    </div>

                    <div class="sheet" style="align-self:flex-start; padding:16px; display:flex; align-items:center; gap:16px;">
                      <div style="display:flex; gap:8px;">
                        <span style="width:8px; height:8px; border-radius:8px; background:var(--primary);"></span>
                        <span style="width:8px; height:8px; border-radius:8px; background:#528C7E;"></span>
                        <span style="width:8px; height:8px; border-radius:8px; background:#9EC2B9;"></span>
                      </div>
                      <span class="t-14 fw-600 muted">Nusantara Care sedang mengetik jawaban...</span>
                      <button type="button" class="btn-secondary" style="padding:0 16px; font-size:14px;">${ICONS.stop} Hentikan</button>
                    </div>
                  </div>

                  <div style="background:var(--sheet); border-top:1px solid var(--rule); padding:16px 24px; display:flex; flex-direction:column; gap:8px;">
                    <div style="display:flex; gap:16px; align-items:center;">
                      <div class="input-box" style="flex:1;">
                        <span class="t-16 muted">Tulis keluhan atau pertanyaan kesehatan Anda...</span>
                      </div>
                      <button type="button" class="btn-primary">${ICONS.send} Kirim</button>
                    </div>
                    <div class="t-14 muted">Tekan Enter untuk kirim • Shift + Enter untuk baris baru</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="frame-col">
            <div class="frame-label"><span>Smartphone Chat</span><span>390px • Siaga Darurat</span></div>
            <div class="mobile-frame">
              <div class="mobile-top-pine" style="padding:0 8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <button type="button" class="btn-icon-ghost" aria-label="Kembali ke riwayat">${ICONS.arrowLeft}</button>
                  <span class="t-16 fw-700">Keluhan Nyeri Dada</span>
                </div>
                <button type="button" class="btn-shell-hit">${ICONS.plus} Baru</button>
              </div>

              <div style="background:var(--warn-bg); border-bottom:1px solid var(--warn-border); padding:8px 16px; color:var(--warn-ink);" class="t-14 fw-600">
                Edukasi awal • Bukan pengganti dokter
              </div>

              <div class="mobile-body" style="gap:16px;">
                <div style="align-self:flex-end; max-width:304px; background:var(--shell); color:var(--shell-ink); padding:16px; border-radius:8px;" class="t-16">
                  Dada kiri saya terasa nyeri hebat menjalar ke lengan dan napas terasa sesak.
                </div>

                <div role="alert" style="background:var(--error-bg); border:2px solid var(--error-border); border-radius:8px; overflow:hidden; color:var(--error-ink);">
                  <div style="background:var(--emergency-head); color:#FFFFFF; padding:16px; display:flex; align-items:center; gap:8px;" class="t-20 fw-700">
                    ${ICONS.shieldAlert} Peringatan Darurat
                  </div>
                  <div style="padding:16px; display:flex; flex-direction:column; gap:16px;">
                    <div class="t-16">
                      Gejala Anda memerlukan penanganan medis segera. Segera hubungi ambulans atau menuju IGD terdekat sekarang juga.
                    </div>
                    <button type="button" class="btn-danger-solid" style="width:100%;">
                      ${ICONS.phone} Hubungi 119 (Ambulans)
                    </button>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
                      <button type="button" class="btn-danger-outline" style="width:100%;">
                        ${ICONS.phone} 118
                      </button>
                      <button type="button" class="btn-danger-outline" style="width:100%;">
                        ${ICONS.phone} 112
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div style="background:var(--sand); border-top:1px solid var(--rule); padding:16px; display:flex; flex-direction:column; gap:8px;">
                <div class="t-14 fw-600" style="color:var(--error-ink);">Prioritaskan pertolongan medis darurat sebelum melanjutkan obrolan.</div>
                <button type="button" class="btn-secondary" style="width:100%;">Saya Sudah Aman, Lanjutkan Obrolan</button>
              </div>
            </div>
          </div>
        </div>

        <div class="frames">
          <div class="frame-col">
            <div class="frame-label"><span>Mandatory DisclaimerModal (PRD §7.5)</span><span>Non-Dismissible Gate Sebelum Sesi Pertama</span></div>
            <div style="width:1112px; background:rgba(20, 35, 31, 0.72); border:1px solid #C5BEB0; border-radius:8px; padding:48px; display:flex; align-items:center; justify-content:center;">
              <div class="sheet" style="width:640px; padding:32px; display:flex; flex-direction:column; gap:24px;">
                <div style="display:flex; align-items:center; gap:16px;">
                  <span style="color:var(--warn-ink); background:var(--warn-bg); width:48px; height:48px; border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${ICONS.shieldAlert}</span>
                  <div>
                    <h2 class="t-24 fw-700">Persetujuan Batasan Medis</h2>
                    <div class="t-14 muted">Wajib disetujui satu kali sebelum memulai obrolan AI</div>
                  </div>
                </div>

                <div style="background:var(--sand); border-radius:8px; padding:24px; display:flex; flex-direction:column; gap:16px;">
                  <div style="display:flex; gap:16px; align-items:flex-start;">
                    <span style="color:var(--primary); display:flex;">${ICONS.info}</span>
                    <div class="t-16">Nusantara Care adalah asisten informasi kesehatan berbasis AI dan <strong>bukan pengganti dokter</strong>.</div>
                  </div>
                  <div style="display:flex; gap:16px; align-items:flex-start;">
                    <span style="color:var(--primary); display:flex;">${ICONS.info}</span>
                    <div class="t-16">AI <strong>tidak memberikan diagnosis medis pasti</strong> dan <strong>tidak meresepkan obat</strong>.</div>
                  </div>
                  <div style="display:flex; gap:16px; align-items:flex-start;">
                    <span style="color:var(--error-ink); display:flex;">${ICONS.phone}</span>
                    <div class="t-16">Untuk kondisi gawat darurat, segera ke <strong>IGD terdekat</strong> atau hubungi <strong>118 / 119 / 112</strong>.</div>
                  </div>
                </div>

                <button type="button" class="btn-primary" style="width:100%;">Saya Mengerti &amp; Setuju</button>
              </div>
            </div>
          </div>

          <div class="frame-col">
            <div class="frame-label"><span>Mobile Composer (Normal State)</span><span>Input 16px + Tombol Kirim 48px</span></div>
            <div style="width:392px; background:var(--canvas); border:1px solid #C5BEB0; border-radius:8px; overflow:hidden; display:flex; flex-direction:column; justify-content:space-between; min-height:400px;">
              <div style="padding:24px 16px; display:flex; flex-direction:column; gap:16px;">
                <div class="t-14 fw-700 muted">KOMPOSER NORMAL (NON-DARURAT)</div>
                <div class="sheet" style="padding:16px;">
                  <div class="t-16">Input mobile wajib <strong>16px</strong> (mencegah auto-zoom iOS Safari) dengan tombol Kirim berlabel minimal <strong>48×48px</strong>.</div>
                </div>
              </div>
              <div style="background:var(--sheet); border-top:1px solid var(--rule); padding:16px; display:flex; gap:8px; align-items:center;">
                <div class="input-box" style="flex:1; padding:0 16px;">
                  <span class="t-16 muted">Tulis pertanyaan...</span>
                </div>
                <button type="button" class="btn-primary" style="padding:0 16px;" aria-label="Kirim pesan">${ICONS.send} Kirim</button>
              </div>
            </div>
          </div>
        </div>
      </div>`
    ),
  },

  // 06. PROFILE, LOGOUT & ABOUT (ASYMMETRIC EDITORIAL SHEET + FLAT TONAL DISCLAIMER + MOBILE IDENTITY)
  {
    file: '06-profile-and-about.png',
    html: wrapBoard(
      'Nusantara Care — 06. Profil, Logout & Tentang',
      'Asymmetric 2-Column Sheet • Identitas Konsisten di Mobile • Tonal Disclaimer Tanpa Nested-Border • Label Eksplisit',
      `<div class="frames">
        <div class="frame-col">
          <div class="frame-label"><span>Desktop Profil &amp; Tentang</span><span>Success Toast Update Profil + Disclaimer Medis</span></div>
          <div class="desktop-frame">
            <div class="app-shell">
              ${sidebarHtml('profile')}

              <div class="main-pane">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:16px;">
                  <h1 class="t-24 fw-700">Profil &amp; Tentang</h1>
                  <div class="toast toast-success" role="status">
                    ${ICONS.checkCircle}
                    <span>Profil berhasil diperbarui.</span>
                  </div>
                </div>

                <div style="display:grid; grid-template-columns: 1.2fr 0.8fr; gap:24px; align-items:start;">
                  <div class="sheet" style="padding:24px; display:flex; flex-direction:column; gap:24px;">
                    <div style="display:flex; align-items:center; gap:16px; padding-bottom:16px; border-bottom:1px solid var(--rule);">
                      <div style="width:56px; height:56px; border-radius:8px; background:var(--shell); color:var(--gold); display:flex; align-items:center; justify-content:center;" class="t-20 fw-700">SR</div>
                      <div>
                        <div class="t-20 fw-700">Siti Rahmawati</div>
                        <div class="t-14 muted">Anggota Nusantara Care • Desember 2026</div>
                      </div>
                    </div>

                    <div class="field">
                      <label class="field-label">Nama Lengkap</label>
                      <div class="input-box"><span>Siti Rahmawati</span></div>
                    </div>
                    <div class="field">
                      <label class="field-label">Email (Tidak dapat diubah)</label>
                      <div class="input-box input-readonly"><span>siti.rahma@email.id</span></div>
                    </div>

                    <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; border-top:1px solid var(--rule); padding-top:16px;">
                      <button type="button" class="btn-primary">Simpan Perubahan</button>
                      <button type="button" class="btn-danger-outline">${ICONS.logout} Keluar dari Akun</button>
                    </div>
                  </div>

                  <div class="sand-panel" style="padding:24px; display:flex; flex-direction:column; gap:16px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--rule); padding-bottom:16px;">
                      <h2 class="t-20 fw-700">Tentang Nusantara Care</h2>
                      <span class="t-14 fw-700 mono muted">v1.0</span>
                    </div>
                    <div class="t-16">
                      <span class="muted">Identitas Pembuat:</span><br/>
                      <strong>Tim Pengembang Nusantara Care</strong>
                    </div>
                    <div style="background:var(--warn-bg); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:8px; color:var(--warn-ink);">
                      <div class="t-16 fw-700" style="display:flex; align-items:center; gap:8px;">${ICONS.info} Disclaimer Medis</div>
                      <ul class="t-14" style="padding-left:24px; display:flex; flex-direction:column; gap:8px;">
                        <li>Asisten informasi kesehatan AI dan <strong>bukan pengganti dokter</strong>.</li>
                        <li><strong>Tidak memberikan diagnosis pasti</strong> dan <strong>tidak meresepkan obat</strong>.</li>
                        <li>Kondisi gawat darurat: segera ke <strong>IGD terdekat</strong> atau hubungi <strong>118 / 119 / 112</strong>.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="frame-col">
          <div class="frame-label"><span>Smartphone Profil</span><span>390px • Identitas &amp; Read-Only</span></div>
          <div class="mobile-frame">
            <div class="mobile-top-pine">
              <span class="t-20 fw-700">Profil &amp; Tentang</span>
              <span class="t-14 mono" style="color:var(--gold); padding-right:8px;">v1.0</span>
            </div>

            <div class="mobile-body" style="gap:16px; padding:16px;">
              <div class="sheet" style="padding:16px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; align-items:center; gap:16px; padding-bottom:16px; border-bottom:1px solid var(--rule);">
                  <div style="width:48px; height:48px; border-radius:8px; background:var(--shell); color:var(--gold); display:flex; align-items:center; justify-content:center; flex-shrink:0;" class="t-16 fw-700">SR</div>
                  <div>
                    <div class="t-16 fw-700">Siti Rahmawati</div>
                    <div class="t-14 muted">Anggota Nusantara Care</div>
                  </div>
                </div>

                <div class="field">
                  <label class="field-label">Nama Lengkap</label>
                  <div class="input-box"><span>Siti Rahmawati</span></div>
                </div>
                <div class="field">
                  <label class="field-label">Email (Tidak dapat diubah)</label>
                  <div class="input-box input-readonly"><span>siti.rahma@email.id</span></div>
                </div>
                <button type="button" class="btn-primary" style="width:100%;">Simpan Perubahan</button>
                <button type="button" class="btn-danger-outline" style="width:100%;">${ICONS.logout} Keluar dari Akun</button>
              </div>

              <div class="sand-panel" style="padding:16px; display:flex; flex-direction:column; gap:8px;">
                <h2 class="t-20 fw-700">Tentang Nusantara Care</h2>
                <div class="t-14"><strong>Pembuat:</strong> Tim Pengembang Nusantara Care</div>
                <div style="background:var(--warn-bg); border-radius:8px; padding:16px; color:var(--warn-ink); margin-top:8px;" class="t-14">
                  <strong>Disclaimer Medis:</strong> Bersifat edukatif, bukan pengganti dokter, tidak mendiagnosis atau meresepkan obat. Darurat hubungi <strong>118 / 119 / 112</strong> atau ke IGD terdekat.
                </div>
              </div>
            </div>

            <div class="mobile-bottom-nav">
              <div class="mobile-tab">${ICONS.home}<span>Dashboard</span></div>
              <div class="mobile-tab">${ICONS.history}<span>Riwayat</span></div>
              <div class="mobile-tab active">${ICONS.user}<span>Profil</span></div>
            </div>
          </div>
        </div>
      </div>`
    ),
  },
];

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 2,
});
const page = await context.newPage();

for (const board of BOARDS) {
  await page.setContent(board.html, { waitUntil: 'load' });
  const height = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: 1600, height });
  const outPath = path.join(OUT_DIR, board.file);
  await page.screenshot({ path: outPath, fullPage: true });
  console.log(`Generated: ${outPath} (1600x${height} @2x)`);
}

await browser.close();
