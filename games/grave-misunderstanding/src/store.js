import { CLIENTS } from './items.js';
const KEY = 'grave_misunderstanding_1';
const blank = () => ({ at: 0, titles: {}, rules: [], digs: 0 });
export let save = blank();
try { save = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
export const layouts = {}; // what you last did with each client, so you can dig them up and tweak it
export const fails = {};
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
export function wipe() { save.at = 0; save.titles = {}; save.rules = []; save.digs = 0; for (const k in layouts) delete layouts[k]; for (const k in fails) delete fails[k]; persist(); }
export const knows = (r) => save.rules.includes(r);
export function learn(r) { if (!r || knows(r)) return false; save.rules.push(r); persist(); return true; }
export const indexOf = (c) => CLIENTS.indexOf(c);
