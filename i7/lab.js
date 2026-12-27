// SQL laboratoriyasi sahifasi: T = [{ s: qisqa nomi, q, sol, hint, a, … }]
import { page, drill } from './lib.js'; import { UNI, DOKON, NOTE } from './seed.js'; export { UNI, DOKON, NOTE };
export const lab = ({ title, lead = 'Sörovni özingiz yozing. Baza uni şu yerning özida bajaradi va natijani namunaviy yeçim bilan soliştiradi.', T, seed = UNI, notes = seed === UNI ? NOTE : {}, chips, intro, pre = [], preTasks = [], name = 'Topşiriqlar' }) => { const k = preTasks.length; return page({ title, lead, tabs: [...pre, drill(name, seed, T.map((t, i) => ({ ...t, d: k + i })), { notes, chips, intro })], tasks: [...preTasks, ...T.map((t) => ({ q: t.s, a: t.a }))] }); };
export const cols = (t, L) => `(SELECT count(*) FROM pragma_table_info('${t}') WHERE name IN (${L.map((x) => `'${x}'`).join(',')}))=${L.length}`;
export const fk = (t, r, c) => `(SELECT count(*) FROM pragma_foreign_key_list('${t}') WHERE lower("table")='${r}' AND "from"='${c}')=1`;
export const pk = (t, L) => `(SELECT group_concat(name) FROM (SELECT name FROM pragma_table_info('${t}') WHERE pk>0 ORDER BY name))='${[...L].sort().join(',')}'`;
