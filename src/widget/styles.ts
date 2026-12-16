// Estilos del widget; viven dentro de su Shadow DOM.
export const WIDGET_CSS = `
  :host { display: block; font-family: var(--w-font); color: var(--w-text); background: var(--w-bg); line-height: 1.45; text-align: left; }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:focus-visible, input:focus-visible, a:focus-visible { outline: 2px solid #3b82f6; outline-offset: -2px; }
  .wrap { border: 1px solid var(--w-line); border-radius: 8px; overflow: hidden; container-type: inline-size; }
  .top { background: var(--w-primary); color: var(--w-on-primary); padding: 18px 20px; }
  .top h2 { font-family: var(--w-serif); font-size: 21px; font-weight: 600; margin: 0 0 2px; }
  .top p { margin: 0; font-size: 12px; opacity: 0.8; }
  .content { padding: 16px 20px; }
  .picks { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; margin-bottom: 10px; }
  .pick { padding: 9px 12px; font-size: 13px; font-weight: 600; text-align: left; background: var(--w-bg);
    border: 1px solid var(--w-line); border-radius: var(--w-radius); }
  .pick small { display: block; font-size: 11px; font-weight: 400; opacity: 0.7; }
  .pick.active { background: var(--w-primary); border-color: var(--w-primary); color: var(--w-on-primary); }
  .modal-body .history { margin-top: 12px; font-size: 12px; color: var(--w-muted); }
  .scope { margin: 0 0 10px; font-size: 12px; color: var(--w-muted); }
  .contrast { margin-top: 14px; }
  .contrast ul { margin: 0; padding-left: 16px; }
  .types { display: flex; flex-wrap: wrap; }
  .types .pick { border-radius: 999px; padding: 6px 14px; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 4px 0 12px; }
  .stat { display: grid; grid-template-columns: auto 1fr; column-gap: 8px; align-items: center; text-align: left; padding: 10px 12px;
    background: var(--w-bg); border: 1px solid var(--w-line); border-top: 4px solid var(--w-line); border-radius: var(--w-radius); opacity: 0.5; }
  .stat.active { opacity: 1; }
  .stat b { font-family: var(--w-serif); font-size: 26px; font-weight: 700; line-height: 1; }
  .stat span { font-size: 13px; font-weight: 600; }
  .stat small { grid-column: 1 / -1; font-size: 11px; color: var(--w-muted); margin-top: 4px; }
  .stat.active.automatica { border-top-color: #2f855a; }
  .stat.active.parcial { border-top-color: #c98a12; }
  .stat.active.solo { border-top-color: #64748b; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 6px; }
  .search { flex: 1; min-width: 180px; padding: 9px 12px; font: inherit; font-size: 13px; border: 1px solid var(--w-line);
    border-radius: var(--w-radius); background: var(--w-soft); color: var(--w-text); }
  .export { font-size: 12px; font-weight: 600; padding: 8px 14px; background: var(--w-bg); border: 1px solid var(--w-primary);
    border-radius: var(--w-radius); }
  .export:disabled { opacity: 0.4; cursor: default; }
  .status { font-size: 11px; color: var(--w-muted); margin-bottom: 8px; }
  .theme { border: 1px solid var(--w-line); border-radius: var(--w-radius); margin-bottom: 8px; overflow: hidden; }
  .theme-head { display: flex; width: 100%; align-items: center; gap: 10px; padding: 11px 12px; text-align: left; border: none;
    background: var(--w-soft); font-size: 13px; font-weight: 700; }
  .theme-head i { flex: none; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-style: normal;
    font-size: 11px; background: var(--w-primary); color: var(--w-on-primary); }
  .theme-head span { flex: 1; }
  .theme-head em { font-style: normal; font-weight: 400; color: var(--w-muted); }
  .row { display: flex; width: 100%; gap: 14px; text-align: left; padding: 12px 14px; background: var(--w-bg); border: none;
    border-top: 1px solid var(--w-line); border-left: 4px solid var(--w-line); }
  .row:hover { background: var(--w-soft); }
  .row.automatica { border-left-color: #2f855a; }
  .row.parcial { border-left-color: #c98a12; }
  .row.solo { border-left-color: #64748b; }
  .main { flex: 1; min-width: 0; }
  .main strong { display: block; font-size: 13.5px; font-weight: 600; }
  .excerpt { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12px;
    color: var(--w-muted); margin-top: 3px; }
  .meta { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
  .side { display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between; gap: 8px; }
  .more { font-size: 11px; font-weight: 600; white-space: nowrap; color: var(--w-muted); }
  .row:hover .more { color: var(--w-text); }
  .code { font-family: ui-monospace, monospace; font-size: 10.5px; opacity: 0.7; }
  .only { font-size: 10px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: var(--w-dif-bg); color: #7a4f00;
    border: 1px solid var(--w-dif-line); }
  .badge { font-size: 10.5px; padding: 3px 8px; border-radius: 999px; font-weight: 700; white-space: nowrap; }
  .automatica.badge, .review.automatica { background: var(--w-ok-bg); color: var(--w-ok-fg); }
  .parcial.badge, .review.parcial { background: var(--w-cond-bg); color: var(--w-cond-fg); }
  .solo.badge, .review.solo { background: var(--w-rec-bg); color: var(--w-rec-fg); }
  mark { background: #fde68a; color: #1f2933; padding: 0 1px; }
  dialog { width: min(760px, calc(100vw - 24px)); max-height: 88vh; padding: 0; border: none; border-radius: 10px; overflow: auto;
    background: var(--w-bg); color: var(--w-text); box-shadow: 0 24px 60px rgba(0,0,0,0.35); }
  dialog::backdrop { background: rgba(15, 23, 42, 0.6); }
  .modal-head { position: relative; background: var(--w-primary); color: var(--w-on-primary); padding: 20px 56px 16px 24px; }
  .kicker { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75; }
  .modal-head h3 { font-family: var(--w-serif); font-size: 20px; font-weight: 600; margin: 6px 0 8px; }
  .modal-head .only { margin-left: 8px; }
  .close { position: absolute; top: 12px; right: 14px; width: 30px; height: 30px; font-size: 20px; line-height: 1; border: none;
    border-radius: 50%; background: rgba(127,127,127,0.3); color: inherit; }
  .modal-body { padding: 18px 24px; font-size: 13px; line-height: 1.6; }
  .modal-body h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--w-muted); margin: 0 0 6px; }
  .modal-body p { margin: 0; }
  .lead { font-size: 15px; margin-bottom: 16px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .cols section { background: var(--w-soft); border: 1px solid var(--w-line); border-radius: var(--w-radius); padding: 12px 14px; }
  .cols ul { margin: 0; padding-left: 16px; }
  .cols li { margin-bottom: 6px; }
  .modal-body a { display: inline-block; margin-top: 6px; color: inherit; font-weight: 600; }
  .review { margin-top: 14px; padding: 10px 14px; border-radius: var(--w-radius); }
  .modal-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 24px;
    border-top: 1px solid var(--w-line); font-size: 12px; color: var(--w-muted); }
  .step { font-size: 12px; font-weight: 600; padding: 6px 12px; background: var(--w-bg); color: var(--w-text);
    border: 1px solid var(--w-line); border-radius: var(--w-radius); }
  .empty { text-align: center; color: var(--w-muted); padding: 16px; }
  .brand { margin-top: 8px; font-size: 10px; color: var(--w-muted); border-top: 1px solid var(--w-line); padding-top: 6px; }
  @container (max-width: 560px) {
    .content, .top { padding-left: 12px; padding-right: 12px; }
    .sectors { grid-template-columns: 1fr 1fr; }
    .stat { display: block; padding: 8px; text-align: center; }
    .stat span { display: block; font-size: 11px; margin-top: 2px; }
    .stat small { display: none; }
    .side .more { display: none; }
  }
  @media (max-width: 600px) { .cols { grid-template-columns: 1fr; } }
`;
