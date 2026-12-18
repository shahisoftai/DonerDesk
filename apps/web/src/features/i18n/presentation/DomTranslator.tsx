"use client";

import { useEffect } from "react";
import { buildDomDictionary, translateText } from "../domain/dom-translate";
import type { Messages } from "../domain/translate";

const ATTRS = ["aria-label", "title", "placeholder", "alt"] as const;
const SKIP = "script,style,noscript,textarea,input,code,pre,[contenteditable='true'],[data-no-translate]";

/**
 * Translates the English sentences left on a page (label tables, status words, attributes, sentences with numbers) by reading the
 * page itself. A person's own data never matches a catalogue sentence, so it is left alone. The English is remembered per node so a
 * switch back to English restores the page.
 */
export function DomTranslator({ locale, messages, english }: { locale: string; messages: Messages | undefined; english: Messages }) {
  useEffect(() => {
    if (locale === "en" || !messages) return;
    const dict = buildDomDictionary(messages, english);
    const originals = new Map<Node, string>();
    const attrOriginals = new Map<Element, Map<string, string>>();
    let queued = false;
    const roots = new Set<Node>();

    const doText = (n: Text) => {
      const p = n.parentElement;
      if (!p || p.closest(SKIP)) return;
      const cur = n.data;
      const hit = translateText(dict, cur);
      if (hit === null) return;
      if (!originals.has(n)) originals.set(n, cur);
      const lead = /^\s*/.exec(cur)?.[0] ?? ""; const trail = /\s*$/.exec(cur)?.[0] ?? "";
      const next = lead + hit + trail;
      if (next !== cur) n.data = next;
    };
    const doAttrs = (el: Element) => {
      if (el.closest(SKIP) && !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (!v) continue;
        const hit = translateText(dict, v);
        if (hit === null || hit === v) continue;
        let m = attrOriginals.get(el); if (!m) { m = new Map(); attrOriginals.set(el, m); }
        if (!m.has(a)) m.set(a, v);
        el.setAttribute(a, hit);
      }
    };
    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) { doText(root as Text); return; }
      if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
      const el = root as Element;
      if (el.nodeType === Node.ELEMENT_NODE) doAttrs(el);
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n: Node | null;
      while ((n = tw.nextNode())) { if (n.nodeType === Node.TEXT_NODE) doText(n as Text); else doAttrs(n as Element); }
    };
    const flush = () => { queued = false; const r = [...roots]; roots.clear(); for (const n of r) if (n.isConnected) walk(n); };
    const queue = (n: Node) => { roots.add(n); if (!queued) { queued = true; requestAnimationFrame(flush); } };

    // Not before the page has finished hydrating: changing text React has not yet adopted makes it throw the page's HTML away (error 418).
    let mo: MutationObserver | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(() => {
        walk(document.body);
        mo = new MutationObserver((records) => {
          for (const r of records) {
            if (r.type === "childList") r.addedNodes.forEach((n) => queue(n));
            else if (r.type === "characterData") queue(r.target);
            else if (r.type === "attributes") queue(r.target);
          }
        });
        mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
      }, 2500);
    };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (timer) clearTimeout(timer);
      mo?.disconnect();
      originals.forEach((v, n) => { if (n.isConnected) (n as Text).data = v; });
      attrOriginals.forEach((m, el) => { if (el.isConnected) m.forEach((v, a) => el.setAttribute(a, v)); });
    };
  }, [locale, messages, english]);
  return null;
}
