function cross(a, b, c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
function intersects(a, b, c, d) {
    for (const k of [0, 1]) {
        if (Math.max(a[k], b[k]) < Math.min(c[k], d[k]) || Math.max(c[k], d[k]) < Math.min(a[k], b[k]))
            return false;
    }
    return cross(a, b, c) * cross(a, b, d) <= 0 && cross(c, d, a) * cross(c, d, b) <= 0;
}
export function inspect(input) {
    const fail = (s) => { throw Error(s); };
    const g = input;
    const f = g?.type === 'FeatureCollection' && Array.isArray(g.features) && g.features.length === 1 ? g.features[0] : g;
    if (g?.type === 'FeatureCollection' && f?.type !== 'Feature')
        fail('Provide exactly one Feature.');
    const geom = f?.type === 'Feature' ? f.geometry : f;
    if (g?.crs || f?.crs || geom?.crs)
        fail('Convert to WGS84 longitude and latitude first.');
    if (geom?.type !== 'Polygon' || !Array.isArray(geom.coordinates) || geom.coordinates.length !== 1)
        fail('Use one Polygon without holes.');
    const ring = geom.coordinates[0];
    if (!Array.isArray(ring) || ring.length < 4 || ring.length > 501)
        fail('Use 3–500 corners plus a closing point.');
    for (const p of ring) {
        if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite) || Math.abs(p[0]) > 180 || Math.abs(p[1]) > 90)
            fail('Check each [longitude, latitude] pair and its range.');
    }
    const [x, y] = ring[0], end = ring.at(-1);
    if (x !== end[0] || y !== end[1])
        fail('Open outline. Repeat the first pair at the end.');
    const n = ring.length - 1;
    if (new Set(ring.slice(0, n).map(p => p.join(','))).size !== n)
        fail('Repeated corner. Remove duplicates.');
    if (ring.some(([u, v]) => Math.abs(u - x) > .1 || Math.abs(v - y) > .1 || Math.abs(v) > 80))
        fail('Outside the small-plot preview range. Check coordinate order and extent.');
    const scale = Math.PI / 180 * 6371008.8, cos = Math.cos(ring.slice(0, n).reduce((a, p) => a + p[1], 0) / n * Math.PI / 180);
    const points = ring.map(([u, v]) => [(u - x) * scale * cos, (v - y) * scale]);
    let twice = 0;
    for (let i = 0; i < n; i++) {
        const a = points[i], b = points[i + 1], c = points[(i + 2) % n];
        if (Math.abs(cross(a, b, c)) < 1e-8 && (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]) > 0)
            fail('An edge doubles back.');
        for (let j = i + 2; j < n; j++)
            if (!(i === 0 && j === n - 1) && intersects(a, b, points[j], points[j + 1]))
                fail('Edges cross or touch. Check corners ' + (i + 1) + ' and ' + (j + 1) + '.');
        twice += cross([0, 0], a, b);
    }
    if (Math.abs(twice) < .02)
        fail('Area below 0.01 m². Check the outline.');
    const warnings = [];
    if (twice < 0)
        warnings.push('Clockwise ring. Prefer counterclockwise order.');
    if (!(x > 84 && x < 87 && y > 19 && y < 22))
        warnings.push('Outside the broad Bhubaneswar demo window. Check coordinate order or location.');
    return { points, area: Math.abs(twice) / 2, warnings };
}
function sourceOK(value) {
    if (typeof value !== 'string' || !/^https:\/\//i.test(value) || /\s/.test(value))
        return false;
    try {
        const u = new URL(value);
        return !!u.hostname && !u.username && !u.password;
    }
    catch {
        return false;
    }
}
export function evidence(p) {
    const notes = [];
    if (!['draft', 'approved', 'notified'].includes(p?.stage))
        notes.push('Specify stage as draft, approved or notified.');
    if (p?.stage === 'draft')
        notes.push('Draft only. Do not infer final approval.');
    if (p?.stage === 'approved')
        notes.push('Approval alone does not establish an effective date.');
    if (typeof p?.authority !== 'string' || !p.authority.trim())
        notes.push('Issuing authority missing.');
    try {
        if (!sourceOK(p?.source))
            throw Error();
    }
    catch {
        notes.push('Add an HTTPS source URL.');
    }
    for (const key of ['published', 'checked']) {
        const d = p?.[key];
        if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d) || !Number.isFinite(Date.parse(d)) || new Date(d).toISOString().slice(0, 10) !== d)
            notes.push('Check ' + key + ' date (YYYY-MM-DD).');
    }
    if (typeof p?.checked === 'string' && typeof p?.published === 'string' && p.checked < p.published)
        notes.push('Review date precedes publication.');
    return notes;
}
export function review(records) {
    const order = ['draft', 'approved', 'dated', 'notified'];
    if (!Array.isArray(records) || !records.length || records.length > 20)
        throw Error('Supply 1–20 case records in an array.');
    const text = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 300;
    const normalize = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
    const issues = new Set(), dates = new Map(), refs = new Map();
    const events = [];
    let key = '';
    records.forEach((r, i) => {
        if (!r || ![r.caseId, r.authority, r.scope].every(text) || !Array.isArray(r.events) || !r.events.length || r.events.length > 50)
            throw Error('Record ' + (i + 1) + ' needs caseId, authority, scope and 1–50 events.');
        const identity = JSON.stringify([r.caseId, r.authority, r.scope].map(normalize));
        if (i && identity !== key)
            throw Error('Case, authority or plot scope differs. Review separately.');
        key = identity;
        for (const e of r.events) {
            if (!e || !order.includes(e.stage) || typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || !Number.isFinite(Date.parse(e.date)) || new Date(e.date).toISOString().slice(0, 10) !== e.date)
                throw Error('Check stage and calendar date (YYYY-MM-DD).');
            if (!text(e.ref))
                issues.add(e.stage + ': document reference missing.');
            try {
                if (!text(e.source) || !sourceOK(e.source))
                    throw Error();
            }
            catch {
                issues.add(e.stage + ': missing or invalid HTTPS source.');
            }
            if (dates.has(e.stage) && dates.get(e.stage) !== e.date)
                issues.add(e.stage + ': different dates reported. Check for a correction or a later notice.');
            if (text(e.ref) && refs.has(e.stage) && refs.get(e.stage) !== normalize(e.ref))
                issues.add(e.stage + ': different references. Compare originals.');
            dates.set(e.stage, e.date);
            if (text(e.ref))
                refs.set(e.stage, normalize(e.ref));
            events.push({ stage: e.stage, date: e.date, ref: text(e.ref) ? e.ref : 'Missing reference', source: text(e.source) ? e.source : '' });
        }
    });
    events.sort((a, b) => a.date.localeCompare(b.date) || order.indexOf(a.stage) - order.indexOf(b.stage));
    let last = -1;
    for (const e of events) {
        const rank = order.indexOf(e.stage);
        if (rank < last)
            issues.add('Unexpected stage order. Check dates and amendments.');
        last = rank;
    }
    if (!dates.has('notified'))
        issues.add('Final publication missing. Do not infer that the change took effect.');
    for (const stage of ['draft', 'approved'])
        if (!dates.has(stage))
            issues.add('History incomplete: ' + stage + ' missing.');
    return { events, issues: [...issues], verified: false };
}
export function compare(a, b) {
    const norm = (v) => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').toLowerCase() : '';
    const warnings = [];
    for (const field of ['authority', 'scope'])
        if (!norm(a?.[field]) || norm(a[field]) !== norm(b?.[field]))
            throw Error('Missing or different ' + field + '. Compare only the same authority and exact plot scope.');
    for (const [i, r] of [a, b].entries()) {
        const label = i ? 'Later' : 'Earlier';
        if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !Number.isFinite(Date.parse(r.date)) || new Date(r.date).toISOString().slice(0, 10) !== r.date)
            throw Error(label + ' record needs a valid date.');
        if (!['draft', 'approved', 'notified'].includes(r.stage))
            throw Error('Choose a document stage.');
        if (r.status && !['proposed', 'approved', 'under construction', 'operational'].includes(r.status))
            throw Error('Unknown road status.');
        if (r.width != null && (!Number.isFinite(r.width) || r.width <= 0 || !['m', 'ft'].includes(r.unit || '')))
            throw Error('Supply a positive road width in metres or feet.');
        if (!norm(r.ref))
            warnings.push(label + ' document reference missing.');
        try {
            if (!norm(r.source) || !sourceOK(r.source))
                throw Error();
        }
        catch {
            warnings.push(label + ' HTTPS source missing or invalid.');
        }
        if (r.stage === 'draft')
            warnings.push(label + ' document is a draft. Treat its contents as proposals.');
        if (r.stage === 'approved')
            warnings.push(label + ' approval does not establish publication or implementation.');
    }
    if (a.date > b.date)
        throw Error('Earlier date comes after later date. Check record order.');
    const sameRoad = !!norm(a.road) && norm(a.road) === norm(b.road);
    if (!sameRoad)
        warnings.push('Road references missing or different. Width and road status comparison blocked.');
    const metres = (r) => r.width == null ? undefined : r.width * (r.unit === 'ft' ? .3048 : 1);
    const x = metres(a), y = metres(b);
    const diff = (s, t, ok = true) => !ok ? 'Blocked' : !norm(s) || !norm(t) ? 'Missing' : norm(s) === norm(t) ? 'Same' : 'Different';
    const rows = [
        ['Document stage', a.stage, b.stage, diff(a.stage, b.stage)],
        ['Land use', a.land, b.land, diff(a.land, b.land)],
        ['Road reference', a.road, b.road, diff(a.road, b.road)],
        ['Road width', x == null ? '' : x.toFixed(3) + ' m', y == null ? '' : y.toFixed(3) + ' m', !sameRoad ? 'Blocked' : x == null || y == null ? 'Missing' : Math.abs(x - y) < 1e-8 ? 'Same' : 'Different'],
        ['Road status', a.status, b.status, diff(a.status, b.status, sameRoad)]
    ];
    const changed = rows.some(r => r[3] === 'Different');
    if (rows.some(r => r[3] === 'Missing'))
        warnings.push('Missing values cannot establish a change.');
    if (a.date === b.date)
        warnings.push('Same date. No chronological order established.');
    if (changed && (a.date === b.date || (norm(a.ref) && norm(a.ref) === norm(b.ref))))
        warnings.push('Possible conflict. Compare both original documents.');
    return { rows, warnings, verified: false, deltaMetres: sameRoad && x != null && y != null ? Number((y - x).toFixed(6)) : null };
}
export function matchLocality(listing, record, directory = []) {
    const key = (s = '') => {
        if (typeof s !== 'string' || s.length > 120)
            throw Error('Use plain text up to 120 characters per field.');
        return s.normalize('NFC').toLowerCase().replace(/[\u200b-\u200d]/gu, '').trim().replace(/\s+/gu, ' ');
    };
    const required = (s) => { if (!/[\p{L}\p{N}]/u.test(key(s)))
        throw Error('Enter both names and check all directory fields.'); return key(s); };
    if (!Array.isArray(directory) || directory.length > 2000)
        throw Error('Use a JSON array of up to 2,000 villages.');
    const ids = new Set();
    const rows = directory.map(r => {
        if (!r || !Array.isArray(r.aliases ?? []) || (r.aliases?.length ?? 0) > 12)
            throw Error('Use up to 12 aliases per village.');
        const id = required(r.id);
        if (ids.has(id))
            throw Error('Duplicate village ID. Resolve it before comparing.');
        ids.add(id);
        return { id: r.id, labels: [r.name, ...(r.aliases ?? [])].map(required), district: required(r.district), tahasil: required(r.tahasil) };
    });
    const a = required(listing?.name), b = required(record?.name);
    const issues = [];
    const fields = ['district', 'tahasil'];
    let conflict = false;
    for (const f of fields) {
        const x = key(listing[f]), y = key(record[f]);
        if (!x || !y)
            issues.push('Missing ' + f + ' on one or both sides.');
        else if (x !== y) {
            issues.push('Different ' + f + ' labels. Check spellings and jurisdiction.');
            conflict = true;
        }
    }
    const lookup = (s, l, label) => {
        const hits = rows.filter(r => r.labels.includes(s));
        const filtered = hits.filter(r => fields.every(f => !key(l[f]) || key(l[f]) === r[f]));
        if (hits.length && !filtered.length) {
            issues.push(label + ' name found but the supplied jurisdiction does not fit.');
            conflict = true;
        }
        if (!hits.length)
            issues.push(label + ' name absent from this directory.');
        if (filtered.length > 1)
            issues.push(label + ' has multiple possible villages.');
        return filtered.map(r => r.id);
    };
    const left = lookup(a, listing, 'Listing'), right = lookup(b, record, 'Record');
    const shared = left.filter(id => right.includes(id));
    const close = (x, y) => {
        const u = Array.from(x), v = Array.from(y);
        if (Math.min(u.length, v.length) < 4 || Math.abs(u.length - v.length) > 1 || x === y)
            return false;
        let i = 0;
        while (i < u.length && u[i] === v[i])
            i++;
        const tail = (p, j) => p.slice(j).join('');
        return tail(u, i + Number(u.length >= v.length)) === tail(v, i + Number(v.length >= u.length));
    };
    const hint = close(a, b) || a.replace(/[ -]/g, '') === b.replace(/[ -]/g, '');
    const status = conflict ? 'Check jurisdiction' : left.length > 1 || right.length > 1 ? 'Ambiguous village' : shared.length === 1 ? 'Shared directory candidate' : left.length && right.length ? 'Different directory entries' : a === b ? 'Same wording only' : hint ? 'Possible spelling variant' : 'No shared entry established';
    return { status, issues, left, right, verified: false };
}
export function findSheets(sheets, mouza, marketing = '', khata = '', plot = '') {
    const norm = (v) => v.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
    const q = norm(mouza);
    if (!q)
        throw Error('Enter a revenue mouza from the land record.');
    const rows = sheets.filter(s => s.names.some(n => norm(n) === q)).map(s => {
        const scope = !s.plots?.length || !s.khata?.trim() || s.plots.some(p => !p.trim()) ? 'Map sheet only. Check the alignment on the original map.' :
            (norm(khata) && norm(khata) !== norm(s.khata)) || (norm(plot) && !s.plots.map(norm).includes(norm(plot))) ?
                'Identifiers differ. Preserve part-plot suffixes such as (p).' :
                !norm(khata) || !norm(plot) ? 'Enter both khata and plot to compare the notice.' :
                    'Identifiers appear in this historical notice. Verify boundaries and later changes.';
        return { sheet: s, scope };
    });
    return { rows, differentLabel: !!norm(marketing) && norm(marketing) !== q, verified: false };
}
