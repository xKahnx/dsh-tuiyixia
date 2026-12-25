// 推一下 · Generated from ui/*.js and ui/style.css by scripts/build.mjs
window.__ModuleLoader__.load({id:'dsh-tuiyixia',factory:require=>{
'use strict'
const React=require('react')
const VERSION="1.1.1"
const STYLE=".hx-v1{\n  --paper:light-dark(#fdffff,#28292c);\n  --ink:light-dark(#1a1c1f,#f2f3f5);\n  --sub:light-dark(#686a6e,#c7c9cf);\n  --faint:light-dark(#8b8e91,#b1b3ba);\n  --border:light-dark(#181e2614,#ffffff17);\n  --shade:light-dark(#151c271f,#0006);\n  --hover:light-dark(#171d250c,#ffffff12);\n  --tag:light-dark(#edf2fc,#243958);\n  --tag-ink:light-dark(#4176e6,#9ebdff);\n  --row:light-dark(#f1f2f3,#37383d);\n  --label:light-dark(#61666b,#dadbe1);\n  --blueText:light-dark(#004f99,#8ec7ff);\n  --maxInk:light-dark(#924ff7,#c79bff);\n  --persistent:light-dark(#532d8d,#aa8bea);\n  --knob:light-dark(#fff,#f8f8fc);\n  --track:light-dark(#e4e5e6,#474850);\n  --silver:light-dark(#aaadb1,#9396a2);\n  --fill:light-dark(#0285ff,#1484ee);\n  --inf:light-dark(#532d8d,#532d8d);\n  font:14px/1.35 \"Segoe UI\",\"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;\n  font-synthesis:none;color:var(--ink);box-sizing:border-box;\n  --baseRing:light-dark(#ac9bc9,#756691);--trail:light-dark(#593591,#e0c9ff)\n}\n.hx-v1 *{box-sizing:border-box}\n.hx-v1 [hidden]{display:none!important}\n.hx-v1 button{border:none;background:none;display:inline-flex;justify-content:center;align-items:center;color:inherit;font:inherit;white-space:nowrap;padding:0;appearance:none;border-radius:8px;cursor:pointer;box-shadow:none}\n.hx-v1 button:hover{background:var(--hover)}\n.hx-v1 svg{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}\n.hx-v1 .hx-frame{\n  --heading:var(--blueText);--caption:var(--faint);\n  min-width:0;position:relative\n}\n.hx-v1 .hx-frame[data-level=Max]{--heading:var(--maxInk)}\n.hx-v1 .hx-frame[data-level=Persistent]{--heading:var(--persistent)}\n.hx-v1 .hx-frame[data-chosen=Max]{--caption:var(--maxInk)}\n.hx-v1 .hx-frame[data-chosen=Persistent]{--caption:var(--persistent)}\n.hx-v1 .sheet{\n  position:relative;width:100%;padding:9px 11px 6px;border-radius:17px;\n  background:var(--paper);border:1px solid var(--border);box-shadow:0 6px 21px var(--shade),0 1px 3px var(--border);\n}\n.hx-v1 .title{font-size:15px;font-weight:600;text-align:center;line-height:21px;color:var(--heading)}\n.hx-v1 .modelrow{display:flex;justify-content:center}\n.hx-v1 .model{height:19px;gap:2px;padding:0 5px;color:var(--sub);font-size:12px;border-radius:6px}\n.hx-v1 .warning{font-size:13px;line-height:25px;height:0;opacity:0;overflow:hidden;text-align:center;color:var(--faint)}\n.hx-v1 .warning span{display:block;padding-top:3px}\n.hx-v1 [data-level=Max] .warning{height:25px;opacity:1}\n.hx-v1 [data-animate=true] .warning{transition:height .15s ease,opacity .11s ease}\n.hx-v1 [data-animate=true] .title,.hx-v1 [data-animate=true] .corner{transition:color .11s ease}\n.hx-v1 .corner{position:absolute;top:3px;color:var(--faint);display:flex;align-items:center;justify-content:flex-start;gap:2px;z-index:4;min-width:32px;height:34px;border-radius:12px}\n.hx-v1 .corner .icon{display:grid;place-items:center;width:32px;flex:none}\n.hx-v1 .bolt{left:3px}\n.hx-v1 .undo{right:4px}\n.hx-v1 .bolt[aria-pressed=true]{color:var(--heading)}\n.hx-v1 .bolt[aria-pressed=true] svg{fill:currentColor}\n.hx-v1 .trigger .zap{color:var(--ink);fill:currentColor}\n.hx-v1 [data-team=true] .trigger{gap:4px;padding-inline:6px}\n.hx-v1 [data-team=true][data-chosen=Persistent] .trigger{gap:3px;font-size:13px}\n.hx-v1 [data-team=true][data-chosen=Persistent] .readout{font-size:13px}\n.hx-v1 .help{\n  position:absolute;z-index:10;pointer-events:none;opacity:0;visibility:hidden;background:var(--ink);padding:6px 10px;\n  color:var(--paper);border-radius:9px;bottom:calc(100% + 7px);line-height:18px;font-size:12px;text-align:center;white-space:nowrap;\n  transition:opacity 100ms ease;box-shadow:0 2px 7px var(--shade)\n}\n.hx-v1 .help:after{content:\"\";position:absolute;top:100%;border:4px solid transparent;border-top-color:var(--ink)}\n.hx-v1 .bolt .help{left:-3px}\n.hx-v1 .bolt .help:after{left:15px}\n.hx-v1 .undo .help{right:0}\n.hx-v1 .undo .help:after{right:12px}\n.hx-v1 .loop .help{right:-5px;bottom:calc(100% + 2px);padding:7px 12px;border-radius:20px}\n.hx-v1 .loop .help:after{display:none}\n.hx-v1 button:focus-visible .help{visibility:visible;opacity:1}\n@media(hover:hover){.hx-v1 button:hover .help{visibility:visible;opacity:1;transition-delay:350ms}}\n.hx-v1 .control{height:42px;position:relative;display:flex;align-items:center;margin-top:8px}\n.hx-v1 .rail{width:calc(100% - 40px);border-radius:20px;height:27px;position:absolute;left:0;color:var(--fill);background:var(--track);box-shadow:inset 0 0 0 1px light-dark(#00000003,#ffffff08)}\n.hx-v1 .particles{width:100%;height:27px;position:absolute;top:50%;transform:translateY(-50%);inset-inline:0;display:block;pointer-events:none;z-index:1}\n.hx-v1 .grip,.hx-v1 .disc{\n  display:grid;place-items:center;border-radius:50%;width:31px;height:31px;\n  background:var(--knob);border:1px solid #0000001e;color:#686b70\n}\n.hx-v1 .grip{\n  position:absolute;z-index:2;pointer-events:none;transform:translateX(-50%);\n  box-shadow:0 1px 3px #0002;will-change:left\n}\n.hx-v1 [data-animate=true] .grip{transition:width .12s ease,height .12s ease,box-shadow .12s ease}\n.hx-v1 [data-holding=true] .grip{width:34px;height:34px;box-shadow:0 0 0 2px #00000005,0 1px 4px #0002}\n.hx-v1 .amount{\n  left:0;position:absolute;appearance:none;background:none;width:calc(100% - 40px);height:42px;margin:0;\n  display:block;z-index:3;border:0;padding:0;touch-action:none;border-radius:18px\n}\n.hx-v1 .amount::-webkit-slider-thumb{width:31px;height:31px;border-radius:100%;appearance:none;background:transparent;border:0}\n.hx-v1 .amount::-webkit-slider-runnable-track{background:transparent;border:0}\n.hx-v1 .amount::-moz-range-thumb{width:31px;height:31px;border-radius:100%;background:transparent;border:0}\n.hx-v1 .amount::-moz-range-track,.hx-v1 .amount::-moz-range-progress{background:transparent;border:0}\n.hx-v1 .amount:disabled{pointer-events:none}\n/* DSH's universal superellipse reshapes even a 50% radius. Match the\n   opt-out used by DSH's own circular controls and capsules. */\n.hx-v1 .grip,.hx-v1 .disc,.hx-v1 .rail,.hx-v1 .loop,.hx-v1 .loop .help,\n.hx-v1 .amount,.hx-v1 .status,.hx-v1 .tag,.hx-v1 .hx-burst>i,\n.hx-v1 .hx-zone,.hx-v1 .hp-switch,.hx-v1 .hp-switch>span{corner-shape:round}\n.hx-v1 .amount::-webkit-slider-thumb{corner-shape:round}\n.hx-v1 .amount::-moz-range-thumb{corner-shape:round}\n/* Keep both white disks circular even under the desktop's generic control rules. */\n.hx-v1.hx-pop .control>.grip,.hx-v1.hx-pop .control>button.loop>.disc{\n  box-sizing:border-box!important;flex:none!important;aspect-ratio:1!important;\n  width:var(--hx-disc,31px)!important;height:var(--hx-disc,31px)!important;\n  min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;\n  border-radius:50%!important;padding:0!important\n}\n.hx-v1.hx-pop [data-holding=true] .control>.grip{--hx-disc:34px}\n.hx-v1.hx-pop .control>button.loop{\n  padding:0!important;box-shadow:none!important;border:0!important;\n  border-radius:999px!important;background:transparent!important\n}\n.hx-v1.hx-pop .control>input.amount{\n  appearance:none!important;background:transparent!important;box-shadow:none!important;\n  border:0!important;border-radius:999px!important;padding:0!important\n}\n.hx-v1.hx-pop .control>input.amount::-webkit-slider-thumb{\n  appearance:none!important;border:0!important;box-shadow:none!important;\n  border-radius:50%!important;background:transparent!important\n}\n.hx-v1 .control .hx-burst{\n  position:absolute;top:50%;width:0;height:0;pointer-events:none;z-index:2\n}\n.hx-v1 .hx-burst>i{\n  position:absolute;left:0;top:0;display:block;border-radius:50%!important;\n  background:light-dark(#c8abff,#d8bdff);pointer-events:none\n}\n.hx-v1 .control .hx-zones{\n  position:absolute;inset:0 36px 0 0;display:flex;z-index:3\n}\n.hx-v1.hx-pop .hx-zones .hx-zone{\n  flex:1 1 0;min-width:0;padding:0!important;background:transparent!important;\n  border:0!important;box-shadow:none!important;border-radius:999px\n}\n.hx-v1.hx-pop .hx-zones .hx-zone:focus-visible{outline:2px solid var(--maxInk);outline-offset:-4px}\n.hx-v1 .loop{height:42px;width:36px;justify-content:flex-end;position:absolute;right:0;z-index:3;border-radius:50%}\n.hx-v1 .loop:hover{background:transparent}\n.hx-v1 .loop:hover .disc{background:#f7f7fa;box-shadow:0 1px 4px #0002}\n.hx-v1 .loop .disc svg{stroke-width:1.6}\n.hx-v1 .loop[aria-pressed=true] .disc{color:var(--inf);border-color:#56299b24}\n.hx-v1 .loop[aria-pressed=true] .disc svg{stroke-width:1.85}\n.hx-v1 .trigger{\n  gap:5px;height:31px;padding:0 8px;border-radius:8px;font-size:14px;background:transparent;\n  color:var(--label);max-width:100%;flex:none\n}\n.hx-v1 .trigger[aria-expanded=true],.hx-v1 .trigger:hover{background:var(--row)}\n.hx-v1 .trigger .name{min-width:0;text-overflow:ellipsis;overflow:hidden}\n.hx-v1 .trigger .readout{color:var(--caption);font-size:14px;flex:none}\n.hx-v1 .trigger .arr{color:var(--faint);height:12px;width:12px}\n.hx-v1 .trigger[aria-expanded=false] .arr{transform:rotate(180deg)}\n.hx-v1 .tag{display:inline-flex;color:var(--tag-ink);background:var(--tag);align-items:center;justify-content:center;height:21px;min-width:40px;max-width:86px;overflow:hidden;padding:0 7px;border-radius:10.5px;font-size:12px;line-height:1;font-weight:600;flex:none}\n.hx-v1 .trigger[aria-expanded=true] .tag{background:light-dark(#dfe5f1,#213451)}\n.hx-v1 .list{padding:7px}\n.hx-v1 .list-head{position:relative;display:flex;justify-content:center;align-items:center;height:30px;font-weight:600;margin-bottom:3px;font-size:13px}\n.hx-v1 .back{position:absolute;left:0;height:30px;width:30px}\n.hx-v1 .choice{width:100%;height:36px;justify-content:flex-start;gap:6px;padding:0 7px;font-size:13.5px}\n.hx-v1 .choice svg{margin-left:auto}\n.hx-v1 .choice[aria-checked=false] svg{visibility:hidden}\n.hx-v1 .choice[aria-checked=true]{color:var(--blueText)}\n\n@media(pointer:coarse){\n  .hx-v1 .corner,.hx-v1 .trigger,.hx-v1 .control,.hx-v1 .amount,.hx-v1 .loop,.hx-v1 .choice,.hx-v1 .list-head,.hx-v1 .back{min-height:44px}\n  .hx-v1 .model{min-height:44px}\n  .hx-v1 .corner{top:0;min-width:44px}\n  .hx-v1 .corner .icon{width:38px}\n  .hx-v1 .loop{width:44px}\n  .hx-v1 .control .hx-zones{right:44px}\n  .hx-v1 .rail,.hx-v1 .amount{width:calc(100% - 44px)}\n  .hx-v1 .back{min-width:44px}\n  .hx-v1 .control{margin-top:3px}\n}\n.hx-v1 .status{\n  display:inline-flex;flex:none;align-self:center;align-items:center;justify-content:center;\n  height:37px;padding:0 14px;gap:9px;border-radius:22px;color:var(--ink);background:var(--paper);\n  box-shadow:inset 0 0 0 1px var(--border);font-size:14px;font-weight:400;line-height:18px;\n  white-space:nowrap\n}\n.hx-v1 .elapsed{color:var(--sub);font-variant-numeric:tabular-nums}\n.hx-v1 .runners{height:12px;width:18px;stroke:var(--baseRing);stroke-width:1.65}\n.hx-v1 .segment{stroke:var(--trail);stroke-dasharray:15 85;stroke-dashoffset:9}\n@keyframes hxAcrossLoop{from{stroke-dashoffset:9}to{stroke-dashoffset:-91}}\n.hx-v1 [data-animate=true] .segment{animation:hxAcrossLoop 1.65s linear infinite}\n.hx-v1 .status[hidden] .segment{animation:none}\n\n/* All selectors are scoped to the plugin. Respect the host's compact seat. */\n.hx-v1 button:disabled,.hx-v1 input:disabled{cursor:default}\n.hx-v1 button:focus-visible,.hx-v1 input:focus-visible{outline:2px solid #759fff;outline-offset:2px}\n.hx-v1 .corner:disabled,.hx-v1 .loop:disabled .disc,.hx-v1 .trigger:disabled{opacity:.56}\n.hx-v1.hx-seat{position:relative;min-width:0;max-width:min(360px,100%);flex:0 1 auto}\n.hx-v1 .trigger{min-width:0;max-width:100%;display:flex;line-height:20px}\n.hx-v1 .name .short{display:none}\n.hx-v1.hx-pop:focus{outline:none}\n.hx-v1 .trigger .name,.hx-v1 .trigger .readout{display:var(--dsh-composer-model-text-display,block)}\n.hx-v1 .trigger .tag,.hx-v1 .trigger .zap{display:var(--dsh-composer-model-text-display,inline-flex)}\n.hx-v1 .trigger .mini{display:var(--dsh-composer-model-icon-display,none);color:var(--caption)}\n.hx-v1 .trigger .mini svg{stroke-width:1.8}\n.hx-v1 .trigger[aria-busy=true] .arr{animation:hxSpin 1s linear infinite}\n@keyframes hxSpin{to{transform:rotate(360deg)}}\n.hx-v1 .trigger{anchor-name:var(--hx-anchor)}\n/* Anchor the portal to the button. Only the visible card accepts pointer events. */\n.hx-bounds{\n  position:fixed;position-anchor:var(--hx-anchor);z-index:1100;pointer-events:none;\n  top:max(10px,var(--dsh-frame-overlay-top,10px));left:10px;right:anchor(right);bottom:calc(anchor(top) + 8px);\n  max-width:calc(100vw - 20px);container:hx-menu / size;display:flex;justify-content:safe end;align-items:end\n}\n.hx-v1.hx-pop{pointer-events:auto;flex:none;width:min(278px,calc(100vw - 20px))}\n.hx-v1.hx-pop .sheet{position:relative;max-height:100cqh;overscroll-behavior:contain;scrollbar-width:thin}\n.hx-v1.hx-pop .sheet.scroll,.hx-v1.hx-pop .sheet:has(.notice){overflow:auto}\n@container hx-menu (height < 180px){\n  .hx-v1.hx-pop .sheet{overflow:auto}\n}\n.hx-v1 .model{max-width:calc(100% - 56px)}\n.hx-v1 .model span,.hx-v1 .choice span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}\n.hx-v1 .title{display:flex;margin:auto;max-width:calc(100% - 54px);padding:0 5px}\n.hx-v1 .title span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}\n.hx-v1 .title:hover{background:var(--hover)}\n.hx-v1 .amount{cursor:grab;outline-offset:0}\n.hx-v1 .amount:active{cursor:grabbing}\n.hx-v1 .fixed{font-size:12px;color:var(--sub);padding:6px 8px}\n.hx-v1 .notice{margin:6px 6px 4px;line-height:18px;color:var(--sub);font-size:12px;overflow-wrap:anywhere;white-space:normal}\n.hx-v1 .alert{color:light-dark(#a53d29,#ffa996)}\n.hx-v1 .group-name{font-size:12px;color:var(--faint);margin:8px 7px 3px;overflow-wrap:anywhere}\n.hx-v1 .field,.hx-v1 .search{font:inherit;font-size:13px;height:30px;min-width:0;max-width:100%;padding:3px 7px;border:1px solid var(--border);border-radius:8px;background:var(--row);color:var(--ink)}\n.hx-v1 .search{display:block;width:calc(100% - 10px);margin:4px 5px}\n.hx-v1 .choice{color:var(--ink);text-align:left}\n.hx-v1 .choice:disabled{opacity:.55}\n.hx-v1 .choice .tag{font-size:11px;min-width:36px;height:18px}\n.hx-v1 .action{font-size:13px;line-height:18px;padding:7px 10px;min-height:31px;gap:4px;color:var(--sub);background:var(--row)}\n.hx-v1 .action:hover{background:var(--hover)}\n.hx-v1 .primary{background:var(--persistent);color:var(--paper)}\n.hx-v1 .primary:hover{background:color-mix(in srgb,var(--persistent) 86%,var(--ink))}\n.hx-v1 .action:disabled{opacity:.55}\n.hx-v1 .buttons{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;margin:10px 5px 5px}\n.hx-v1 .buttons .hx-inherit{margin-right:auto;padding-inline:6px}\n.hx-v1 .limits{display:flex;flex-direction:column;gap:6px;padding:0 6px 3px}\n.hx-v1 .limits label{display:flex;justify-content:space-between;align-items:center;font-size:13px;gap:7px;line-height:18px}\n.hx-v1 .limits .field{text-align:right;font-variant-numeric:tabular-nums;width:106px}\n.hx-v1 .limits .summary{padding:9px;background:var(--hover);border-radius:11px;font-size:12px;color:var(--sub);line-height:20px;font-variant-numeric:tabular-nums}\n.hx-v1 .summary strong{font-size:13px;font-weight:600;color:var(--persistent)}\n.hx-v1 .summary progress{display:block;width:100%;height:5px;accent-color:var(--persistent);margin:5px 0}\n.hx-v1 .summary progress::-webkit-progress-bar{background:var(--track);border-radius:6px}\n.hx-v1 .summary progress::-webkit-progress-value{background:var(--persistent);border-radius:6px}\n.hx-v1 .limits small{font-size:12px;line-height:17px;color:var(--sub)}\n.hx-v1.hx-dock{display:flex;justify-content:center;align-items:center;margin:0 auto max(0px,calc(8px - var(--dsh-composer-stack-gap,0px)));width:100%;min-width:0;pointer-events:none}\n.hx-v1 .status{max-width:100%}\n.hx-v1 .status .segment{animation:hxAcrossLoop 1.65s linear infinite}\n@media(max-width:460px){\n  .hx-v1 .trigger,.hx-v1 .trigger .readout{font-size:13px;gap:4px;padding-inline:4px}\n  .hx-v1 .trigger .readout{padding:0}\n  .hx-v1 .name .normal{display:none}\n  .hx-v1 .name .short{display:inline}\n  .hx-v1.hx-seat{max-width:min(245px,100%)}\n}\n@media(max-width:350px){\n  .hx-v1 .trigger .tag{display:none}\n  .hx-v1.hx-seat{max-width:min(194px,100%)}\n  .hx-v1 [data-team=true][data-chosen=Persistent] .trigger,.hx-v1 [data-team=true][data-chosen=Persistent] .readout{font-size:12px;gap:3px;padding-inline:1px}\n  .hx-v1 .trigger .readout,.hx-v1 .trigger{font-size:12px;padding-inline:2px}\n  .hx-v1 .status{font-size:12px;padding-inline:9px;gap:5px}\n}\n@media(max-width:245px){\n  .hx-v1 .title{font-size:13px}\n  .hx-v1 .model{font-size:11px}\n  .hx-v1 .picker{padding-inline:6px}\n}\n/* DSH normally puts the bundle slot after README. Only lift our own section. */\n[data-plugin-detail=\"dsh-tuiyixia\"] [data-plugin-config]:has(.hx-settings){order:-1;min-width:0}\n.hx-v1.hx-settings{\n  container:hx-defaults / inline-size;width:100%;min-width:0;line-height:1.5;\n  --hp-line:light-dark(#e3e5e9,#45454e);--hp-main:light-dark(#693bc5,#b99bf8);\n  --hp-focus:light-dark(#8258d4,#c4a7ff);--hp-muted:light-dark(#676973,#b6b8c1);\n  --hp-card:light-dark(#fff,#212226);--hp-bg:light-dark(#fafafc,#292a30);\n}\n.hx-settings .hp-form{\n  display:block;min-width:0;margin:0;padding:20px 22px 16px;background:var(--hp-card);border-radius:16px;\n  border:1px solid var(--hp-line);font-size:14px;color:var(--ink)\n}\n.hx-settings .hp-head,.hx-settings .hp-name,.hx-settings .hp-toggle,.hx-settings .hp-actions,.hx-settings .hp-error{\n  display:flex;align-items:center;gap:10px\n}\n.hx-settings .hp-head{justify-content:space-between;gap:12px;flex-wrap:wrap}\n.hx-settings .hp-name{font-size:16px;gap:8px}\n.hx-settings .hp-name strong{font-weight:600}\n.hx-settings .hp-name svg{color:var(--hp-main);stroke-width:2.1}\n.hx-settings .hp-toggle{font-size:13px;color:var(--ink);cursor:pointer}\n.hx-settings button.hp-switch{\n  position:relative;display:block;min-width:0;padding:0;width:36px;height:21px;\n  background:light-dark(#c7c8cd,#555660);border-radius:999px;transition:background .16s\n}\n.hx-settings .hp-switch>span{\n  position:absolute;top:3px;left:3px;width:15px;height:15px;border-radius:50%!important;\n  background:white;box-shadow:0 1px 3px #0002;transition:transform .16s\n}\n.hx-settings .hp-switch[aria-checked=true]{background:#7847df}\n.hx-settings .hp-switch[aria-checked=true]>span{transform:translateX(15px)}\n.hx-settings p{padding:0;margin:0;color:var(--hp-muted);line-height:1.6;font-size:13px}\n.hx-settings .hp-intro{margin-top:5px}\n.hx-settings .hp-alert{margin-top:8px;color:var(--hp-main)}\n.hx-settings .hp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 22px;margin-top:19px}\n.hx-settings .hp-grid.hp-pair{grid-template-columns:repeat(2,minmax(0,1fr));margin-top:14px}\n.hx-settings .hp-row{display:grid;gap:6px;font-size:13px;min-width:0}\n.hx-settings .hp-number,.hx-settings select{\n  display:flex;align-items:center;gap:5px;margin:0;min-width:0;height:35px;width:100%;\n  background:var(--hp-bg);color:var(--ink);border:1px solid var(--hp-line);border-radius:8px;\n  font:inherit;font-size:14px;padding:0 10px\n}\n.hx-settings select{display:block;appearance:auto;cursor:pointer;padding:0 7px}\n.hx-settings .hp-number:focus-within,.hx-settings select:focus-visible{\n  outline:2px solid color-mix(in srgb,var(--hp-focus) 35%,transparent);outline-offset:1px;border-color:var(--hp-focus)\n}\n.hx-settings .hp-number input[type=number]{\n  appearance:auto;flex:1;min-width:0;width:0;margin:0;padding:0;height:29px;outline:none;border:0;\n  color:inherit;box-shadow:none;background:transparent;font:inherit;font-variant-numeric:tabular-nums\n}\n.hx-settings .hp-number small{font-size:12px;color:var(--hp-muted);white-space:nowrap}\n.hx-settings .hp-row:has(:disabled),.hx-settings button:disabled{opacity:.6}\n.hx-settings .hp-hints{margin-top:16px}\n.hx-settings .hp-hints p{font-size:12.5px}\n.hx-settings .hp-actions{border-top:1px solid var(--hp-line);margin-top:16px;padding-top:13px;flex-wrap:wrap}\n.hx-settings .hp-actions>span{margin-left:auto;color:var(--hp-main);font-size:13px;line-height:1.45}\n.hx-settings .hp-actions .hp-reset{padding:6px 8px;gap:5px;font-size:13px;margin-left:-7px;color:var(--hp-muted)}\n.hx-settings .hp-actions .hp-primary{background:#6b3cc5;color:#fff;font-weight:500;font-size:13px;padding:7px 16px}\n.hx-settings .hp-actions .hp-primary:hover:not(:disabled){background:#562da9}\n.hx-settings .hp-error{font-size:13px;margin-top:12px;flex-wrap:wrap;color:light-dark(#ab3322,#ffb6ae)}\n.hx-settings .hp-error .hp-link{color:var(--hp-main);text-decoration:underline;padding:3px}\n@container hx-defaults (width < 600px){\n  .hx-settings .hp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n  .hx-settings .hp-form{padding:15px}\n}\n@container hx-defaults (width < 418px){\n  .hx-settings .hp-grid,.hx-settings .hp-grid.hp-pair{grid-template-columns:minmax(0,1fr)}\n  .hx-settings .hp-head{align-items:flex-start;flex-direction:column}\n  .hx-settings .hp-toggle{width:100%;justify-content:space-between}\n  .hx-settings .hp-actions>span:not(:empty){flex-basis:100%;order:3}\n  .hx-settings .hp-primary{margin-left:auto}\n}\n@media(prefers-reduced-motion:reduce){\n  .hx-v1 *{animation:none!important;transition:none!important}\n}"
// Track particles stay clipped to the strip. The short Max entry ring lives outside the canvas.
function makeMotion(root,initial) {
  const canvas=root.querySelector('.particles'), grip=root.querySelector('.grip')
  const rail=root.querySelector('.rail'),slider=root.querySelector('.amount')
  const doc=root.ownerDocument
  const g=canvas.getContext('2d',{alpha:true})
  const query=matchMedia('(prefers-reduced-motion: reduce)')
  const theme=matchMedia('(prefers-color-scheme: dark)')
  const tune={animate:!query.matches,speed:1,density:1}
  const tau=Math.PI*2,mod=x=>x-Math.floor(x),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const mix=(a,b,p)=>a+(b-a)*p
  const golden=.61803398875
  let seed=3438927
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  function stars(n){
    return Array.from({length:n},(_,i)=>({
      f:mod(i*golden+.085*random()),
      r:.71+.67*random(),
      row:(.5-mod(i*.41421356+random()*.31))*2,
      wave:tau*random(),light:.5+.5*random()
    }))
  }
  const flyers=stars(48),circles=stars(6)
  const tracks=[
    {x:.488,y:.281,hz:.071,count:9,group:stars(18)},
    {x:.456,y:.313,hz:.086,count:10,group:stars(20)},
    {x:.368,y:.359,hz:.095,count:10,group:stars(20)},
    {x:.247,y:.455,hz:.099,count:9,group:stars(18)}
  ]
  let state,frame=0,visible=true,lastTime=null
  let width=254,barWidth=214,height=27,blue='#0285ff',marker='#aaadb1'
  let current=0,target=0,from=0,changedAt=0,adjusting=false
  let slideTime=0,orbitTime=0,circuitTime=0,cloudTime=0
  const isMax=()=>!state.loop&&state.peak
  const loopPos=()=>width-15.5
  function stops() {
    const low=15.5+Math.min(16,(barWidth-31)*.17)
    if(state.count===3) return [low,barWidth*.5,barWidth-15.5]
    if(state.count<2) return [barWidth-15.5]
    return Array.from({length:state.count},(_,i)=>mix(low,barWidth-15.5,i/(state.count-1)))
  }
  const position=()=>state.loop?loopPos():state.x??stops()[state.index]??stops()[0]
  function dimensions(){
    if(!state||!root.isConnected)return
    const box=canvas.getBoundingClientRect()
    if(!box.width||!box.height)return
    width=box.width
    height=box.height
    barWidth=slider.getBoundingClientRect().width
    blue=getComputedStyle(rail).color
    const scheme=getComputedStyle(root).colorScheme
    marker=(scheme==='dark'||scheme!=='light'&&theme.matches)?'#9799a4':'#aaadb1'
    const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1))
    const w=Math.round(width*dpr),h=Math.round(height*dpr)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    g.setTransform(w/width,0,0,h/height,0,0)
    current=target=position()
    adjusting=false
    refresh()
  }
  function dot(x,y,r,alpha){
    g.fillStyle='#fff'
    g.globalAlpha=alpha
    g.beginPath()
    g.arc(x,y,r,0,tau)
    g.fill()
  }
  function sky(persistent){
    const extent=persistent?loopPos():barWidth-15.5
    const gradient=g.createLinearGradient(0,0,extent,0)
    const t=cloudTime
    const rgb=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')'
    for(let i=0;i<=28;i++){
      const x=i/28
      const p=tau*x
      const h=.54*Math.cos(p*.79+.93*t-2.82)+.29*Math.sin(p*1.19-.59*t-1.9)+.17*Math.cos(p*1.5+1.41*t+.85)
      if(persistent){
        const a=clamp(.52+.59*h+.12*Math.cos(1.5*t-.2*p),0,1)
        const bright=.5+.5*Math.sin(.65*t-p+.31)
        gradient.addColorStop(x,rgb(41+75*a+9*bright,14+70*a+5*bright,80+76*a+22*bright))
      }else{
        const s=clamp(x*1.6,0,1)
        const left=clamp(.56+.58*h+.14*Math.cos(.42*t+.42*p),0,1)
        const right=clamp(.42+.62*h+.17*Math.sin(t*.73+p*.31),0,1)
        const blueEdge=15*Math.max(0,1-x*4)
        const dark=clamp((x-.66)*2.65,0,1)
        const r=mix(32+121*left,85+109*right,s)-19*dark
        const green=mix(61+100*left+blueEdge,46+127*right,s)-14*dark
        const b=Math.min(255,202+78*mix(left,right,s)+16*(1-dark))
        gradient.addColorStop(x,rgb(r,green,b))
      }
    }
    g.fillStyle=gradient
    g.fillRect(0,0,extent+18,height)
    const tint=g.createLinearGradient(0,0,0,height)
    tint.addColorStop(0,'rgba(235,238,255,.06)')
    tint.addColorStop(1,'rgba(60,22,155,.04)')
    g.fillStyle=tint
    g.fillRect(0,0,extent+18,height)
  }
  function sweep(limit){
    const length=barWidth+5
    const count=Math.min(flyers.length,Math.round(22*tune.density))
    for(let i=0;i<count;i++){
      const s=flyers[i]
      const f=mod(s.f-slideTime/length)
      const x=f*length-2.5
      const y=height/2+s.row*8.6
      if(x>limit+2||x< -2)continue
      const amount=s.light*(.84+.15*Math.cos(f*tau+s.wave))
      dot(x,y,s.r,amount)
    }
    // Small counter-rotating points keep the individual stops visible in motion.
    const radius=Math.min(7.6,height*.3)
    const anchors=stops()
    for(let i=0;i<anchors.length;i++){
      const hub=anchors[i]
      if(hub>limit+1)break
      const s=circles[i%circles.length]
      const a=tau*(i*golden-orbitTime+s.f*.04+.1)
      const cx=hub+radius*Math.cos(a)
      const cy=height/2+radius*Math.sin(a)
      dot(cx,cy,1.35,.79+.17*Math.sin(a))
    }
    if(limit<56){
      for(let j=0;j<4;j++){
        const x=mod(flyers[j].f-slideTime/41)*41-2
        dot(x,height/2+flyers[j+8].row*7.2,1.04,.8)
      }
    }
  }
  function circuit(){
    const laneWidth=barWidth
    const center=laneWidth*.505
    for(const [layer,track] of tracks.entries()){
      const count=Math.min(track.group.length,Math.round(track.count*tune.density))
      const rx=laneWidth*track.x,ry=height*track.y
      for(let i=0;i<count;i++){
        const s=track.group[i]
        const a=tau*(s.f+layer*.211+circuitTime*track.hz)
        const x=center+rx*Math.cos(a)
        const y=height*.5+ry*Math.sin(a)
        const strength=(.37+.37*s.light)*(.85+.15*Math.sin(a+s.wave))
        dot(x,y,s.r*1.09,strength)
      }
    }
  }
  function draw(){
    const infinite=state.loop,peak=isMax()
    g.clearRect(0,0,width,height)
    g.save()
    const limit=clamp(current,1,width)
    g.beginPath()
    g.roundRect(0,0,Math.min(width,Math.max(barWidth,limit+15.5)),height,height/2)
    g.clip()
    g.beginPath()
    g.rect(0,0,limit,height)
    g.clip()
    if(infinite||peak)sky(infinite)
    else {g.fillStyle=blue;g.fillRect(0,0,limit,height)}
    if(infinite)circuit()
    else if(peak||state.team)sweep(limit)
    g.restore()
    if(!infinite&&!peak){
      g.save()
      for(const x of stops()){
        if(Math.abs(x-limit)<18||(state.team&&x<limit))continue
        g.beginPath()
        g.fillStyle=x<limit?'rgba(255,255,255,.36)':marker
        g.arc(x,height*.5,2.1,0,tau)
        g.fill()
      }
      g.restore()
    }
    grip.style.left=limit+'px'
    grip.hidden=infinite&&!adjusting
  }
  function isAlive(){
    return state&&visible&&!doc.hidden&&root.isConnected
  }
  function shouldMove(){
    if(!tune.animate)return false
    return adjusting||state.loop||state.team||isMax()
  }
  function tick(now){
    frame=0
    if(!isAlive()){lastTime=null;return}
    const dt=(lastTime===null?0:clamp((now-lastTime)/1000,0,.1))*tune.speed
    lastTime=now
    if(state.team||isMax()||state.loop){
      slideTime+=dt*(state.team?104.1:29.7)
      orbitTime+=dt*(state.team ? 0.6 : 1/3)
      circuitTime+=dt*(state.team?3.5:1)
      cloudTime+=dt*(state.team?1.5:1)
    }
    if(adjusting){
      const p=clamp((now-changedAt)/135,0,1)
      current=mix(from,target,1-(1-p)**3)
      if(p===1){adjusting=false;current=target}
    }
    draw()
    if(shouldMove())frame=requestAnimationFrame(tick)
    else lastTime=null
  }
  function refresh(){
    if(!isAlive()||!shouldMove()){
      if(frame)cancelAnimationFrame(frame)
      frame=0
      lastTime=null
    }
    if(!isAlive())return
    if(!tune.animate){adjusting=false;current=target}
    draw()
    if(shouldMove()&&!frame)frame=requestAnimationFrame(tick)
  }
  function change(next) {
    state=next
    const pos=position()
    if(target!==pos || next.x!=null) {
      from=current
      target=pos
      adjusting=next.x==null && tune.animate && Math.abs(from-target)>.1
      changedAt=performance.now()
      if(!adjusting)current=target
    }
    refresh()
  }
  let ring=null
  function clearRing(){
    if(!ring)return
    const old=ring
    ring=null
    old.getAnimations({subtree:true}).forEach(a=>a.cancel())
    old.remove()
  }
  function burst(){
    clearRing()
    if(!isAlive()||!tune.animate||state.loop||!state.peak)return
    const group=ring=doc.createElement('span')
    group.className='hx-burst'
    group.setAttribute('aria-hidden','true')
    group.style.right=(width-barWidth+15.5)+'px'
    root.append(group)
    // A tight violet halo appears just beyond the knob, expands, then dissolves.
    const count=14
    for(let i=0;i<count;i++){
      const angle=tau*(i+.14*Math.sin(7*i))/count-.08
      const x=Math.cos(angle),y=Math.sin(angle)
      const size=3.8+1.6*mod(golden*i+.4)
      const radius=30+6*mod(golden*i+.1)
      const particle=doc.createElement('i')
      particle.style.width=particle.style.height=size+'px'
      group.append(particle)
      const at=(r,k)=>'translate(-50%,-50%) translate('+x*r+'px,'+y*r+'px) scale('+k+')'
      particle.animate([
        {transform:at(14,.38),opacity:0},
        {transform:at(20,1),opacity:.94,offset:.19},
        {transform:at(radius*.86,.87),opacity:.52,offset:.53},
        {transform:at(radius,.54),opacity:0}
      ],{duration:480+55*mod(i*golden),easing:'cubic-bezier(.24,.54,.48,1)',fill:'both'})
    }
    group.animate([{opacity:1},{opacity:1}],{duration:540}).onfinish=()=>{
      if(ring===group)clearRing()
    }
  }
  function reduce(){
    tune.animate=!query.matches
    if(!tune.animate)clearRing()
    refresh()
  }
  state=initial
  const resize=new ResizeObserver(dimensions)
  const appear=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting
    refresh()
  })
  resize.observe(canvas)
  appear.observe(canvas)
  query.addEventListener('change',reduce)
  theme.addEventListener('change',dimensions)
  const schemeObserver=new MutationObserver(dimensions)
  for(const el of [doc.documentElement,doc.body])
    schemeObserver.observe(el,{attributes:true,attributeFilter:['data-ds-dark-theme','data-theme','class']})
  doc.addEventListener('visibilitychange',refresh)
  dimensions()
  return {
    change,burst,clearRing,
    current:()=>current,
    move(clientX,offset) {
      const xs=stops()
      const x=clamp(clientX-slider.getBoundingClientRect().left-offset,xs[0],xs.at(-1))
      const index=xs.reduce((best,v,i)=>Math.abs(x-v)<Math.abs(x-xs[best])?i:best,0)
      return {x,index}
    },
    destroy(){
      clearRing()
      state=null
      if(frame)cancelAnimationFrame(frame)
      resize.disconnect()
      appear.disconnect()
      query.removeEventListener('change',reduce)
      theme.removeEventListener('change',dimensions)
      schemeObserver.disconnect()
      doc.removeEventListener('visibilitychange',refresh)
    }
  }
}
// One observable per live session binding, shared by the selector and the clock.
function connection(id,live) {
  const subscribers=new Set()
  let state={data:null,error:'',saving:false}, request, retry, disposed=false
  const emit=patch=>{
    state={...state,...patch}
    for(const fn of subscribers)fn()
  }
  const cancel=()=>{
    clearTimeout(retry)
    request?.abort()
    request=null
  }
  function refresh() {
    if(!state.saving && !document.hidden && subscribers.size) void run({op:'read'})
  }
  function visibility(){
    if(document.hidden && !state.saving)cancel()
    else refresh()
  }
  async function run(params) {
    if(disposed)return
    cancel()
    const controller=request=new AbortController()
    const saving=params.op==='set'
    if(saving)emit({saving:true})
    const timeout=setTimeout(()=>controller.abort(),params.op==='watch'?26000:8000)
    try {
      const response=await fetch('/api/tuiyixia/v1',{
        method:'POST',signal:controller.signal,credentials:'same-origin',cache:'no-store',
        headers:{'content-type':'application/json','x-tuiyixia':'local-v1'},
        body:JSON.stringify({id,...params})
      })
      const data=await response.json().catch(()=>null)
      if(request!==controller || disposed)return
      if(!response.ok || !data?.version)throw new Error(data?.error||'「推一下」服务暂不可用')
      const next={...data,received:Date.now()}
      emit({data:next,error:'',saving:false})
      // The request sleeps on the server until an event. Seconds advance locally in the clock.
      if((data.enabled || data.clock) && subscribers.size && !document.hidden) {
        retry=setTimeout(()=>{if(request===controller)void run({op:'watch',cursor:data.cursor})},0)
      }
      return next
    } catch(e) {
      if(request!==controller || disposed)return
      const message=e.name==='AbortError'?'连接超时，请稍后重试。':e.message||'暂时无法连接「推一下」。'
      emit({data:null,error:message,saving:false})
      if(subscribers.size && !document.hidden && (saving || params.op==='watch'))retry=setTimeout(refresh,550)
      if(saving)throw new Error(message)
    } finally {clearTimeout(timeout)}
  }
  const close=()=>{
    cancel()
    live.delete(store)
    document.removeEventListener('visibilitychange',visibility)
    window.removeEventListener('focus',refresh)
  }
  const store={
    get:()=>state,
    subscribe(fn){
      subscribers.add(fn)
      if(subscribers.size===1) {
        live.add(store)
        document.addEventListener('visibilitychange',visibility)
        window.addEventListener('focus',refresh)
        refresh()
      }
      return ()=>{
        subscribers.delete(fn)
        if(!subscribers.size) {
          close()
          state={data:null,error:'',saving:false}
        }
      }
    },
    refresh,
    override:null,
    save(enabled,limits,options={}){
      if(state.saving || !state.data)throw new Error('正在同步，请稍后重试。')
      return run({op:'set',version:state.data.version,enabled,limits,auto:options.auto,inherit:options.inherit})
    },
    destroy(){disposed=true;close();subscribers.clear()}
  }
  return store
}

const {createElement:h,Fragment:Group,useEffect,useLayoutEffect,useRef,useState,useId,useSyncExternalStore}=React
const useBus=bus=>useSyncExternalStore(bus.subscribe,bus.get,bus.get)
const trailPath='M10 6C7.9 3.2 6.26 2.5 4.84 2.5C.18 2.5 .18 9.5 4.84 9.5C6.26 9.5 7.9 8.8 10 6S13.74 2.5 15.16 2.5C19.82 2.5 19.82 9.5 15.16 9.5C13.74 9.5 12.1 8.8 10 6Z'
function formatSpan(ms) {
  const seconds=Math.floor(Math.max(0,ms)/1000)
  const hours=Math.floor(seconds/3600)
  const minutes=Math.floor(seconds/60)%60
  return (hours?hours+'小时 ':'')+(minutes||hours?minutes+'分钟 ':'')+(seconds%60)+'秒'
}
function Timer({data}) {
  const elapsed=()=>Math.max(0,data.now-data.clock.started+Date.now()-data.received)
  const [ms,set]=useState(elapsed)
  useLayoutEffect(()=>{
    let alarm
    function tick(){
      clearTimeout(alarm)
      if(document.hidden)return
      const n=elapsed()
      set(previous=>Math.max(previous,n))
      alarm=setTimeout(tick,1000-n%1000+5)
    }
    tick()
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearTimeout(alarm);document.removeEventListener('visibilitychange',tick)}
  },[data])
  return h('div',{className:'hx-v1 hx-dock'},
    h('div',{className:'status',role:'group','aria-label':'本次任务处理时间'},
      h('svg',{className:'runners',viewBox:'0 0 20 12','aria-hidden':true},
        h('path',{d:trailPath}),h('path',{className:'segment',pathLength:100,d:trailPath})),
      h('span',{'aria-live':'polite'},'处理中'),
      h('span',{className:'elapsed',role:'timer','aria-label':'本次任务已用时间'},formatSpan(ms))))
}
function Clock({bus}) {
  const {data}=useBus(bus)
  return data?.clock ? h(Timer,{key:data.clock.turn,data}) : null
}
function Dock(props) {
  const child=props.useSession(s=>s.subagent!==null)
  return child || !props.bus ? null : h(Clock,{bus:props.bus})
}
const pictures={
  bolt:'M13.4 2.2 3.8 14c-.35.5-.05 1.1.58 1.1h6.8l-1 6.15c-.12.75.65 1.06 1.12.5l9.28-11.7c.35-.45.04-1.12-.55-1.12h-6.7l1.2-6.25c.12-.65-.72-1.06-1.13-.48Z',
  reset:'M3.5 4v5.45h5.4M3.8 9.15a9 9 0 1 1 .9 7.73',
  infinity:'M12 12C9.7 9 8.1 7.8 6.1 7.8a4.2 4.2 0 0 0 0 8.4c2 0 3.6-1.2 5.9-4.2s3.9-4.2 5.9-4.2a4.2 4.2 0 0 1 0 8.4c-2 0-3.6-1.2-5.9-4.2Z',
  right:'m8.5 5 7 7-7 7',back:'m15 5-7 7 7 7',check:'m5 12 4 4 10-10',up:'m5 15 7-7 7 7',
  pending:'M20.5 12A8.5 8.5 0 1 1 12 3.5',steps:'M3 18v-4M9 18V9M15 18V5M21 18V2'
}
const icon=(name,size=16,cls)=>h('svg',{className:cls,viewBox:'0 0 24 24',width:size,height:size,'aria-hidden':true},h('path',{d:pictures[name]}))
const help=text=>h('span',{role:'tooltip',className:'help'},text)
const btn=(className,props,...kids)=>h('button',{className,type:'button',...props},...kids)
const info=(message,alert=false)=>message?h('div',{className:'notice'+(alert?' alert':''),role:alert?'alert':'status'},message):null
const head=(title,back)=>h('div',{className:'list-head'},btn('back',{'aria-label':'返回推理等级',onClick:back},icon('back')),title)
function labelBadge(model,resolve) {
  const text=model?.badge?.text
  if(!text)return null
  const value=resolve(text)
  return value?h('span',{className:'tag',title:value},value):null
}
function effortList(model,provider) {
  const r=model?.reasoning
  if(!r?.efforts?.length)return []
  const official=['deepseek-account','deepseek-official'].includes(provider)
  const rows=r.efforts.filter(e=>!official || e.id!=='off' || r.defaultEffort==='off')
  if(r.defaultEffort===undefined)return [{id:undefined,name:'默认'},...rows]
  return rows
}

function Rail({levels,idx,busy,loop,team,onPick,onLoop,canLoop,canPick,drag,setDrag,burst}) {
  const control=useRef(null),fx=useRef(null),hold=useRef(null)
  const index=drag?.index??Math.max(0,idx)
  const peak=levels[index]?.id==='max'
  const state={index,peak,team,loop,x:drag?.x,count:levels.length}
  const disabled=busy||!canPick||loop||levels.length<2
  useLayoutEffect(()=>{
    if(!control.current)return
    const motion=fx.current=makeMotion(control.current,state)
    return ()=>{motion.destroy();fx.current=null}
  },[levels.length,levels.length===0&&loop])
  useLayoutEffect(()=>{
    fx.current?.change(state)
    if(loop||!peak)fx.current?.clearRing()
  },[team,loop,index,peak,drag,levels.length])
  const lastBurst=useRef(burst)
  useLayoutEffect(()=>{
    if(lastBurst.current!==burst)fx.current?.burst()
    lastBurst.current=burst
  },[burst])
  function cancel() {
    if(!hold.current)return
    hold.current=null
    setDrag(null)
  }
  useLayoutEffect(()=>{if(disabled || drag===null)cancel()},[disabled,drag])
  const move=e=>{
    if(!hold.current || hold.current.id!==e.pointerId || disabled)return
    const d=fx.current.move(e.clientX,hold.current.offset)
    setDrag(d)
    return d
  }
  function start(e) {
    if(disabled || e.button!==0 || !e.isPrimary || hold.current)return
    e.preventDefault()
    e.currentTarget.focus({preventScroll:true})
    e.currentTarget.setPointerCapture(e.pointerId)
    const delta=e.clientX-e.currentTarget.getBoundingClientRect().left-fx.current.current()
    hold.current={id:e.pointerId,offset:Math.abs(delta)<16?delta:0}
    move(e)
  }
  function end(e) {
    const d=move(e)
    if(!d)return
    cancel()
    if(d.index!==idx)onPick(d.index)
  }
  const loopButton=btn('loop',{'aria-label':'持续模式','aria-pressed':loop,disabled:busy||!canLoop,onClick:onLoop},
    help(loop?'退出持续模式':'Persistent'),h('span',{className:'disc'},icon('infinity',18)))
  if(!levels.length && !loop)return h('div',{className:'control'},h('span',{className:'fixed'},'模型默认推理'),loopButton)
  return h('div',{className:'control',ref:control},
    h('div',{className:'rail','aria-hidden':true,hidden:loop}),
    h('canvas',{className:'particles',width:508,height:54,'aria-hidden':true}),
    h('span',{className:'grip','aria-hidden':true}),
    h('input',{className:'amount',type:'range',min:0,max:Math.max(0,levels.length-1),step:1,value:index,
      'aria-label':'推理等级','aria-valuetext':loop?'Persistent':levels[index]?.name,disabled,
      onPointerDown:start,onPointerMove:move,onPointerUp:end,onPointerCancel:cancel,onLostPointerCapture:cancel,onBlur:cancel,
      onChange:e=>{if(!hold.current&&!disabled)onPick(Number(e.target.value))}}),
    loop&&levels.length>0?h('div',{className:'hx-zones',role:'group','aria-label':'选择推理等级并退出持续模式'},
      levels.map((level,i)=>btn('hx-zone',{key:level.id??i,'aria-label':'退出持续模式并切换至 '+level.name,
        title:level.name,disabled:busy||!canPick||!canLoop,onClick:()=>onPick(i)}))):null,
    loopButton)
}

function Models({snap,pick,back,busy,reload,resolve}) {
  const [filter,search]=useState('')
  const rank=g=>g.id==='deepseek-account'?0:g.id==='deepseek-official'?1:2
  const groups=[...snap.groups].sort((a,b)=>rank(a)-rank(b)).map(g=>({...g,models:g.models.filter(m=>
    (m.name+' '+m.id+' '+g.name).toLowerCase().includes(filter.trim().toLowerCase()))})).filter(g=>g.models.length)
  const find=snap.groups.reduce((n,g)=>n+g.models.length,0)>4
  const focusRow=e=>{
    const menu=e.currentTarget
    const rows=[...menu.querySelectorAll('.choice:not(:disabled)')]
    const i=rows.indexOf(menu.ownerDocument.activeElement)
    if(e.key==='Enter' && i<0 && e.target.tagName==='INPUT' && rows.length) {
      e.preventDefault()
      rows[0].click()
    }
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key) || !rows.length)return
    if(['ArrowLeft','ArrowRight'].includes(e.key) && e.target.tagName==='INPUT')return
    e.preventDefault()
    const forward=e.key==='ArrowDown'||e.key==='ArrowRight'
    rows[i<0?(forward?0:rows.length-1):(i+(forward?1:-1)+rows.length)%rows.length].focus()
  }
  return h('div',{onKeyDown:focusRow},head('模型',back),
    find?h('input',{className:'search',placeholder:'搜索模型','aria-label':'搜索模型',value:filter,onChange:e=>search(e.target.value)}):null,
    h('div',{role:'menu','aria-label':'模型'},groups.map(g=>h(Group,{key:g.id},
      snap.groups.length>1?h('div',{className:'group-name'},g.id==='deepseek-account'?'DeepSeek 账户':g.name):null,
      g.models.map(m=>btn('choice',{role:'menuitemradio',key:m.id,disabled:busy,title:m.name,
        'aria-checked':g.id===snap.current?.provider&&m.id===snap.current?.model,onClick:()=>pick(g.id,m)},
        h('span',null,m.name),labelBadge(m,resolve),icon('check',17)))))),
    !groups.length?info(snap.status==='loading'?'模型加载中…':'没有匹配的模型'):null,
    snap.failures?.map(f=>h('div',{key:f.id,className:'notice'},f.name+' 暂不可用')),
    snap.error || snap.failures?.length || !snap.groups.length ?
     h('div',{className:'buttons'},btn('action',{onClick:reload,disabled:busy||snap.status==='loading'},'重新加载')):null)
}

const limitFields=[
  ['rounds','自动续跑轮数',1,256,1],['minutes','最长时间（分钟）',1,1440,1],
  ['yuan','参考金额（元）',.01,500,.01],['tokens','Token 上限',1,100000000,1],['repeats','相同结果停跑轮数',2,20,1]
]
function Limits({data,busy,save,back,effort}) {
  const [values,setValues]=useState(()=>data?.limits)
  const [inherit,setInherit]=useState(false)
  if(!data || !values)return h(Group,null,head('持续设置',back),info('请稍后重新打开设置。'))
  const b=data.usage,l=data.limits
  const percentage=b?Math.min(1,Math.max(b.yuan/l.yuan,b.tokens/l.tokens,b.rounds/l.rounds)):0
  return h(Group,null,head('持续设置',back),
    h('form',{className:'limits',onSubmit:e=>{
      e.preventDefault()
      if(!busy && !data.active){
        const edited=Object.fromEntries(limitFields.map(([k])=>[k,Number(values[k])]))
        const follow=inherit||(!data.customLimits&&limitFields.every(([k])=>edited[k]===data.defaultLimits?.[k]))
        save(follow?undefined:edited,follow)
      }
    }},
    h('div',{className:'summary'},
      h('strong',null,'∞  ',data.enabled?'持续已开启':'持续已关闭',' · ',effort),
      b?h(Group,null,h('div',null,b.rounds+' 轮续跑 · '+b.calls+' 次请求'+(b.children?'（含子任务 '+b.children+' 次）':'')),
          h('progress',{value:percentage,max:1,'aria-label':'用量上限占比'}),
          h('div',null,b.tokens.toLocaleString()+' Token · '+(!b.calls?'等待用量':b.unpriced===b.calls?'暂无估价':('约 ¥'+b.yuan.toFixed(4)))),
          b.unpriced?h('div',null,'其中 '+b.unpriced+' 次请求缺少用量或价格。'):null)
        :h('div',null,'开启后，从下一次发送开始。'),
      data.note?h('div',null,data.note):null),
    limitFields.map(([k,title,min,max,step])=>h('label',{key:k},title,
      h('input',{className:'field',type:'number',name:k,value:values[k],min,max,step,required:true,disabled:busy||data.active,
        onChange:e=>{setInherit(false);setValues({...values,[k]:e.target.value})}}))),
    h('small',null,'按已报告用量和 DeepSeek API 高峰价估算。单次请求可能超出上限，未知价格只计用量。'),
    data.active?h('small',null,'请在目标栏暂停后修改。恢复时会重新计算本次预算，原生目标的总轮数限制仍生效。'):
      h('div',{className:'buttons'},
        data.defaultLimits?btn('action hx-inherit',{disabled:busy||inherit,onClick:()=>{
          setValues(data.defaultLimits);setInherit(true)
        }},inherit?'已选默认值':'用默认值'):null,
        btn('action',{onClick:back},'取消'),btn('action primary',{type:'submit',disabled:busy},'保存设置'))))
}
// DSH renders this keyed bundle slot once on the plugin detail page.
const prefFields={
  minutes:['最长执行时间','分钟'],rounds:['自动续跑上限','轮'],yuan:['单任务参考预算','元'],
  repeats:['连续相同结果停跑','轮'],tokens:['累计用量上限','Token']
}
const effortOptions=[['current','跟随当前档位'],['low','Low'],['high','High'],['max','Max']]
const progressOptions=[['stage','每个阶段完成时'],['turn','每轮结束时'],['native','仅保留原生记录']]
const steeringOptions=[['adjust','按新指示调整任务'],['pause','暂停自动续跑']]

function PreferencesPage({changed}){
  const [source,setSource]=useState(null),[draft,setDraft]=useState(null)
  const [busy,setBusy]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const controller=useRef(null)
  const edit=patch=>{setDraft({...draft,...patch});setNotice('')}
  const modify=(key,value)=>edit({limits:{...draft.limits,[key]:value}})
  async function sync(save=false){
    controller.current?.abort()
    const request=controller.current=new AbortController()
    const alarm=setTimeout(()=>request.abort(),8000)
    setBusy(true);setError('');setNotice('')
    try{
      const params=save?{op:'savePreferences',version:source.version,
        values:{...draft,limits:Object.fromEntries(limitFields.map(([k])=>[k,Number(draft.limits[k])]))}}:{op:'preferences'}
      const response=await fetch('/api/tuiyixia/v1',{
        method:'POST',signal:request.signal,credentials:'same-origin',cache:'no-store',
        headers:{'content-type':'application/json','x-tuiyixia':'local-v1'},body:JSON.stringify(params)
      })
      const result=await response.json().catch(()=>null)
      if(controller.current!==request)return
      if(!response.ok||!result?.values)throw new Error(result?.error||'暂时无法读取默认值，请确认「推一下」已加载。')
      setSource(result);setDraft(result.values)
      if(result.error)setError(result.error)
      else if(save){changed?.();setNotice('默认值已保存')}
    }catch(e){
      if(controller.current===request)setError(e.name==='AbortError'?'请求超时，请重新读取。':e.message)
    }finally{
      clearTimeout(alarm)
      if(controller.current===request){controller.current=null;setBusy(false)}
    }
  }
  useEffect(()=>{void sync();return ()=>{controller.current?.abort();controller.current=null}},[])
  const disabled=busy||!!source?.error
  const select=(key,label,items)=>h('label',{className:'hp-row'},h('span',null,label),
    h('select',{value:draft[key],name:key,'aria-label':label,disabled,onChange:e=>edit({[key]:e.target.value})},
      items.map(([value,name])=>h('option',{value,key:value},name))))
  function amount(key){
    const [, ,min,max,step]=limitFields.find(([k])=>k===key)
    const [label,unit]=prefFields[key]
    return h('label',{className:'hp-row'},h('span',null,label),
      h('span',{className:'hp-number'},
        h('input',{type:'number',name:key,'aria-label':label+'（'+unit+'）',min,max,step,value:draft.limits[key],
          required:true,disabled,onChange:e=>modify(key,e.target.value)}),h('small',null,unit)))
  }
  return h('div',{className:'hx-v1 hx-settings'},
    h('form',{className:'hp-form','aria-label':'持续模式默认设置',onSubmit:e=>{
      e.preventDefault()
      if(!disabled&&draft)void sync(true)
    }},
    h('div',{className:'hp-head'},
      h('div',{className:'hp-name'},icon('infinity',22),h('strong',null,'持续模式默认设置')),
      draft?h('label',{className:'hp-toggle'},'新会话默认开启',
        btn('hp-switch',{role:'switch','aria-label':'新会话默认开启','aria-checked':draft.enabledByDefault,
          disabled,onClick:()=>edit({enabledByDefault:!draft.enabledByDefault})},h('span',null))):null),
    draft?h(Group,null,
      h('p',{className:'hp-intro'},'后续开启时生效。正在运行的任务和会话单独设置的上限保持不变。'),
      draft.enabledByDefault?h('p',{className:'hp-alert'},'新主会话会预选 ∞。发送第一条消息后可自动续跑，可能增加用量。'):null,
      h('div',{className:'hp-grid'},select('effort','持续推理强度',effortOptions),
        amount('minutes'),amount('rounds'),amount('yuan'),amount('tokens'),amount('repeats')),
      h('div',{className:'hp-grid hp-pair'},select('progress','会话进度小结',progressOptions),select('steering','中途插入新指示时',steeringOptions)),
      h('div',{className:'hp-hints'},
        h('p',null,'进度小结由模型写入会话，实际记录由 DSH 保存。重启后手动恢复，沿用全部原有权限。'),
        h('p',null,'不支持指定档位时沿用当前档位。金额按已知用量估算，单次请求可能超过上限。'))) :
      busy?h('p',{className:'hp-intro',role:'status'},'正在读取默认值…'):null,
    error?h('div',{className:'hp-error',role:'alert'},h('span',null,error),
      btn('hp-link',{disabled:busy,onClick:()=>void sync()},'重新读取')):null,
    draft?h('div',{className:'hp-actions'},
      btn('hp-reset',{disabled,onClick:()=>{
        setDraft(source.initial);setNotice('已恢复初始值，保存后生效')
      }},icon('reset',15),'恢复初始值'),
      h('span',{role:'status','aria-live':'polite'},notice),
      btn('hp-primary',{type:'submit',disabled},busy?'保存中…':'保存默认值')):null))
}
function usePlacement(trigger,pop,view,close) {
  useLayoutEffect(()=>{
    const t=trigger.current, p=pop.current
    if(!t||!p||!view)return
    const doc=t.ownerDocument,win=doc.defaultView
    const bounds=p.parentElement
    // DSH uses native CSS anchor positioning. In older webviews track only
    // the open button, including moves that don't trigger resize or scroll.
    let frame
    if(!win.CSS.supports('bottom','calc(anchor(top) + 8px)')){
      let right,bottom
      function place(){
        const box=t.getBoundingClientRect()
        const x=win.innerWidth-box.right,y=win.innerHeight-box.top+8
        if(right!==x)bounds.style.right=(right=x)+'px'
        if(bottom!==y)bounds.style.bottom=(bottom=y)+'px'
        frame=win.requestAnimationFrame(place)
      }
      place()
    }
    const outside=e=>{if(!t.contains(e.target)&&!p.contains(e.target))close(false)}
    doc.addEventListener('pointerdown',outside,true)
    return ()=>{
      if(frame!=null)win.cancelAnimationFrame(frame)
      doc.removeEventListener('pointerdown',outside,true)
    }
  },[view])
}

function Picker(props) {
  const {directory,bus,resolve,teams,saveTeam,sessionId,available}=props
  const teamAvailable=useSyncExternalStore(teams.subscribe,teams.available,teams.available)
  const subscribe=React.useCallback(fn=>directory.store.subscribe(fn),[directory])
  const read=React.useCallback(()=>directory.store.getSnapshot(),[directory])
  const snapshot=useSyncExternalStore(subscribe,read,read)
  const {data,saving,error:connectionError}=useBus(bus)
  const Portal=props.useDocumentPortal()
  const mode=props.useProjection('agentTeam')
  const selection=props.useProjection('modelSelection')
  const goal=props.useProjection('goal')
  const child=props.useSession(s=>s.subagent!==null)
  const listed=props.useSessions(s=>s.byId[sessionId]?.origin==='subagent')
  const opened=props.useSession(s=>s.openState==='open')
  const access=props.useAccess('agentTeams/setEnabled')
  const modelAccess=props.useAccess('session/selectModel')
  const root=!child&&!listed
  const teamOK=root && teamAvailable && !!mode
  const team=!!(teamOK && mode.enabled)
  const trigger=useRef(null),pop=useRef(null),keyboardOpen=useRef(false)
  const uid=useId()
  const anchor={'--hx-anchor':'--hx-'+uid.replace(/[^a-zA-Z0-9_-]/g,'')}
  const [view,setView]=useState(null),[error,setError]=useState('')
  const [pending,setPending]=useState(false), [drag,setDrag]=useState(null)
  const [optimistic,setOptimistic]=useState(null)
  const [burst,setBurst]=useState(0)
  const action=useRef(false),automatic=useRef(false)
  const current=snapshot.current
  const provider=current?.provider
  const group=snapshot.groups.find(g=>g.id===provider)
  const model=group?.models.find(m=>m.id===current?.model)
  const name=model?.name||current?.model||(snapshot.status==='loading'?'加载中…':'选择模型')
  const levels=effortList(model,provider)
  const id=current?.reasoningEffort??model?.reasoning?.defaultEffort
  const index=levels.findIndex(l=>l.id===id)
  const saved=levels[index]?.name||id||snapshot.retainedEffort
  const loop=!!data?.enabled && root
  const currentLabel=loop?'Persistent':saved
  const preview=levels[drag?.index??optimistic??index]
  const level=loop?'Persistent':preview?.id==='max'?'Max':'Other'
  const title=loop?'Persistent':preview?.name||saved||'默认'
  const chosen=loop?'Persistent':id==='max'?'Max':'Other'
  const locked=props.locked||!available
  const busy=locked||saving||pending||snapshot.pending!=null
  const resetIdx=levels.findIndex(l=>l.id==='max')
  const target=resetIdx>=0?resetIdx:levels.findIndex(l=>l.id===model?.reasoning?.defaultEffort)
  const resetName=levels[target]?.name||'默认'
  const close=focus=>{
    setDrag(null);setView(null);setError('')
    if(focus)trigger.current?.focus({preventScroll:true})
  }
  const show=v=>{setError('');setDrag(null);setView(v)}
  const back=()=>{setDrag(null);setError('');setView(v=>v?'main':null)}
  usePlacement(trigger,pop,view,close)
  useEffect(()=>{if(opened && root)bus.refresh()},[goal?.goal?.revision,goal?.goal?.id,opened,root,bus])
  useEffect(()=>{if(locked)close(false)},[locked])
  useEffect(()=>{setDrag(null)},[provider,current?.model,loop])
  useLayoutEffect(()=>{
    if(!view)return
    const node=pop.current
    if(view==='main' && !keyboardOpen.current) {node?.focus({preventScroll:true});return}
    const query=view==='model'?'.search,.choice[aria-checked=true]':view==='main'?(loop?'.loop':'.amount:not(:disabled)'):'.back'
    const focus=node?.querySelector(query)||node?.querySelector('.model')||node
    if(focus?.type!=='search' && !(focus?.className==='search' && matchMedia('(pointer:coarse)').matches))
      focus?.focus({preventScroll:true})
  },[view])
  // A disabled control can lose focus to <body> during a Remote write.
  // Keep the popup keyboard accessible even when a save resolves after focus was dropped.
  useLayoutEffect(()=>{
    const node=pop.current
    if(!node || !view)return
    const doc=node.ownerDocument
    if(!busy && doc.activeElement===doc.body)node.focus({preventScroll:true})
    const fallback=e=>{
      if(e.key==='Escape' && (e.target===doc.body || e.target===doc.documentElement))keys(e)
    }
    doc.addEventListener('keydown',fallback,true)
    return ()=>doc.removeEventListener('keydown',fallback,true)
  },[view,busy,drag])
  async function perform(fn) {
    if(action.current||busy)return
    action.current=true
    setError('');setPending(true)
    try {await fn()}
    catch(e){setError(e?.message||'操作失败，请重试。')}
    finally{action.current=false;setPending(false);setOptimistic(null)}
  }
  async function select(p,m,effort) {
    if(!available || !modelAccess)throw new Error('当前会话不能更换模型。')
    const response=await directory.select({provider:p,model:m,...effort===undefined?{}:{reasoningEffort:effort}})
    if(!response?.ok) throw new Error(response?.error?.code==='session/writer-held'?'该会话正在其他窗口使用。':response?.error?.message||'模型选择未保存。')
  }
  async function choose(i){
    if(!current || !levels[i] || i===index)return
    setOptimistic(i)
    await select(provider,current.model,levels[i].id)
    if(levels[i].id==='max')setBurst(n=>n+1)
  }
  function pickEffort(i){
    if(!current||!levels[i]||!modelAccess)return
    void perform(async()=>{
      // Stop continuation first. Even if the provider then rejects the new
      // effort, a live automatic goal must not continue against user intent.
      if(loop){await bus.save(false);bus.override=null}
      try {await choose(i)}
      catch(e){throw loop?new Error('已退出持续模式。'+e.message):e}
    })
  }
  function pick(p,m){
    void perform(async()=>{
      if(p!==provider || m.id!==current?.model)await select(p,m.id,m.reasoning?.defaultEffort)
      back()
    })
  }
  async function setTeam(enabled) {
    const reply=await saveTeam(enabled)
    if(!reply?.ok)throw new Error(reply?.error?.message||'团队协作设置未保存。')
  }
  function toggleTeam(reset=false,confirmed=false){
    if(team && selection?.lastUsed!=null && !confirmed){
      show(reset?'confirmReset':'confirm')
      return
    }
    void perform(async()=>{
      if(reset) {
        if(loop){await bus.save(false);bus.override=null}
        if(team)await setTeam(false)
        await choose(target)
      } else await setTeam(!team)
      if(confirmed)back()
    })
  }
  async function enter(auto=false){
    const pref=data?.effort
    const target=levels.find(l=>l.id===pref)
    const change=!!(current&&pref!=='current'&&target&&target.id!==id&&modelAccess)
    const original=change?{provider,model:current.model,effort:current.reasoningEffort,applied:pref}:null
    if(change)await select(provider,current.model,pref)
    try {
      await bus.save(true,undefined,{auto})
      bus.override=original
    } catch(e) {
      const active=directory.store.getSnapshot().current
      if(change&&active?.provider===provider&&active.model===current.model&&active.reasoningEffort===pref)
        await select(provider,current.model,original.effort)
      throw e
    }
  }
  async function leave(){
    const previous=bus.override
    await bus.save(false)
    bus.override=null
    if(previous&&modelAccess&&current&&previous.provider===provider&&previous.model===current.model&&id===previous.applied)
      await select(provider,current.model,previous.effort)
  }
  const toggle=()=>{void perform(()=>loop?leave():enter())}
  useEffect(()=>{
    if(!data?.autoStart||automatic.current||!root||!opened||!current||!model||busy||
        loop||!modelAccess||selection?.lastUsed!=null)return
    automatic.current=true
    void perform(()=>enter(true))
  },[data?.autoStart,root,opened,current,model,busy,loop,modelAccess,selection?.lastUsed])
  function keys(e){
    e.stopPropagation()
    if(e.key==='Escape'){
      e.preventDefault()
      if(drag)setDrag(null)
      else if(view!=='main')back()
      else close(true)
    } else if(e.key==='Tab') {
      const items=[...pop.current.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
      if(!items.length)return
      const at=items.indexOf(e.target)
      if(e.shiftKey && at<=0 || !e.shiftKey && (at===items.length-1 || at<0)){
        e.preventDefault()
        items[e.shiftKey?items.length-1:0].focus()
      }
    }
  }
  if(!available)return null
  const frame={'data-team':team,'data-chosen':chosen,'data-level':level,'data-holding':!!drag,'data-animate':true}
  const aria=[name,currentLabel,team?'智能体团队协作':null].filter(Boolean).join(' · ')
  const teamLocked=!teamOK||!access||!selection
  const main=()=>h(Group,null,
    teamOK ? btn('corner bolt',{'aria-label':'智能体团队协作','aria-pressed':team,disabled:busy||teamLocked,onClick:()=>toggleTeam()},
      h('span',{className:'icon'},icon('bolt')),help('智能体团队协作 · '+(team?'开启':'关闭'))) : null,
    btn('corner undo',{'aria-label':'恢复初始档位',disabled:busy||team&&teamLocked||!modelAccess,onClick:()=>toggleTeam(true)},
      h('span',{className:'icon'},icon('reset',17)),help('恢复默认设置 · '+resetName)),
    btn('title',{'aria-label':'持续设置与用量','aria-live':'polite',title:'持续设置与用量',disabled:busy||!root||!data,onClick:()=>show('limits')},
      h('span',null,title)),
    h('div',{className:'modelrow'},btn('model',{'aria-label':'切换模型','aria-haspopup':'menu',disabled:busy,onClick:()=>show('model')},h('span',null,name),icon('right',10))),
    h('div',{className:'warning','aria-hidden':level!=='Max'},h('span',null,'使用额度消耗更快')),
    h(Rail,{levels,idx:optimistic??index,busy,loop,team,drag,setDrag,canLoop:!!data&&root&&(!data.reason||loop),
      canPick:!!current&&!!modelAccess,burst,onPick:pickEffort,onLoop:toggle}),
    root&&connectionError&&!error?h('div',{className:'notice alert'},connectionError,' ',btn('action',{onClick:bus.refresh},'重试')):null,
    root && !error && !loop?info(data?.reason||data?.note):null,
    !model && snapshot.status==='error'?info('加载模型失败，可在模型列表重试。',true):null)
  const content=()=>{
    if(view==='main')return main()
    if(view==='model')return h(Models,{snap:snapshot,pick,back,busy:busy||!modelAccess,resolve,
      reload:()=>{void perform(()=>directory.load())}})
    if(view==='limits')return h(Limits,{data,busy,back,effort:saved||'默认',
      save:(limits,inherit)=>{void perform(async()=>{await bus.save(loop,limits,{inherit});back()})}})
    return h(Group,null,head('关闭智能体团队协作？',back),
      info('将停止共享任务工具和团队协调指令，可能影响当前任务和缓存复用，增加后续开销。'),
      view==='confirmReset'?info('同时退出持续模式并恢复 '+resetName+'。'):null,
      h('div',{className:'buttons'},btn('action',{onClick:back},'取消'),
        btn('action primary',{disabled:busy||teamLocked,onClick:()=>toggleTeam(view==='confirmReset',true)},'确认关闭')))
  }
  return h('div',{className:'hx-v1 hx-seat'},
    h('div',{className:'hx-frame',...frame},
      btn('trigger',{ref:trigger,style:anchor,'aria-label':aria,title:aria,'aria-haspopup':'dialog','aria-expanded':!!view,
        'aria-controls':view?uid:undefined,'aria-busy':!!(saving||pending||snapshot.pending),disabled:locked,
        onClick:e=>{
          keyboardOpen.current=e.detail===0
          if(view)close(true)
          else{if(root)bus.refresh();if(snapshot.status==='idle')directory.load().catch(()=>{});show('main')}
        },
        onKeyDown:e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();keyboardOpen.current=true;show('main')}
          if(e.key==='Escape'&&view){e.preventDefault();e.stopPropagation();close(true)}}},
        h('span',{className:'mini'},icon(loop?'infinity':'steps',16)),
        team?icon('bolt',13,'zap'):null,labelBadge(model,resolve),
        h('span',{className:'name'},h('span',{className:'normal'},name),h('span',{className:'short'},name.replace(/^DeepSeek-/i,''))),
        currentLabel?h('span',{className:'readout'},currentLabel):null,icon(busy?'pending':'up',12,'arr'))),
    view?h(Portal,null,
      h('div',{className:'hx-bounds',style:anchor},
        h('div',{className:'hx-v1 hx-pop',id:uid,role:'dialog','aria-label':'推理等级与模型',ref:pop,tabIndex:-1,
          onKeyDown:keys,onPointerDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation()},
          h('div',{className:'hx-frame',...frame},
            h('div',{className:'sheet '+(view==='main'?'picker':'list scroll')},
              content(),info(error,true)))))):null)
}

// The Remote namespace is optional and has its own Cordis lifetime.
// Calls must use the injected scope, including after a service remount.
function bindTeams(ctx) {
  const listeners=new Set()
  let write=null
  const update=fn=>{write=fn;for(const notify of listeners)notify()}
  ctx.inject(['remote','remote.agentTeams'],scope=>{
    scope.effect(()=>{
      const send=(id,enabled)=>scope.remote.agentTeams.setEnabled(id,enabled)
      update(send)
      return ()=>{if(write===send)update(null)}
    },'推一下 · 智能体团队协作')
  })
  return {
    available:()=>write!==null,
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    async set(id,enabled){
      if(!write)throw new Error('智能体团队协作暂不可用。')
      return write(id,enabled)
    }
  }
}

function apply(ctx) {
  const teams=bindTeams(ctx)
  const live=new Set(),connections=new WeakMap()
  function getBus(sessionId) {
    const session=ctx.sessions.binding(sessionId)?.session
    if(!session)return null
    if(!connections.has(session))connections.set(session,connection(sessionId,live))
    return connections.get(session)
  }
  ctx.effect(()=>{
    const css=document.createElement('style')
    css.dataset.tuiyixia=VERSION
    css.textContent=STYLE
    document.head.append(css)
    return ()=>{
      for(const bus of [...live])bus.destroy()
      css.remove()
    }
  },'推一下 · 界面样式与会话订阅')
  ctx.on('connection/reset',()=>{for(const bus of live)bus.refresh()})
  ctx.slots.inject('plugins.bundle.config',()=>ctx.slots.register({
    name:'plugins.bundle.config',key:'dsh-tuiyixia',
    inject:()=>({changed:()=>{for(const bus of live)bus.refresh()}})
  },PreferencesPage))
  ctx.slots.inject('conversation.input.model',()=>ctx.slots.register({
    name:'conversation.input.model',priority:-40,
    inject:sessionId=>{
      const child=ctx.sessions.subagentAddress(sessionId)
      const bus=getBus(sessionId)
      return {
        bus,available:!child||child.mode==='continuable',
        directory:ctx.modelDirectories.directoryFor(sessionId),
        resolve:text=>ctx.locale.resolveText(text),
        teams,saveTeam:on=>teams.set(sessionId,on)
      }
    }
  },function Seat(props){return props.bus?h(Picker,{...props,key:props.sessionId}):null}))
  ctx.slots.inject('conversation.input.dock',()=>ctx.slots.register({
    name:'conversation.input.dock',id:'tuiyixia.clock',order:30,inject:sessionId=>({bus:getBus(sessionId)})
  },Dock))
}
return {inject:['slots','sessions','modelDirectories','remote','locale'],apply}
}})
