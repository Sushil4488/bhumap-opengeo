import {findSheets,evidence,matchLocality,compare,review,inspect} from '../dist/core.js'
import assert from 'node:assert/strict'
const sheet={names:['Demo East'],cdp:'D1',number:1,scope:'Demo',khata:'K9',plots:['2(P)'],map:'https://example.org/map',gazette:'https://example.org/gazette'}
const scope=patch=>findSheets([{...sheet,...patch}],'demo east','','k9','2(p)').rows[0].scope
assert.match(scope({}),/appear/)
assert.match(scope({plots:[]}),/Map sheet only/)
assert.match(scope({khata:' '}),/Map sheet only/)
assert.match(scope({plots:['']}),/Map sheet only/)
assert.match(scope({plots:['2']}),/differ/)
const entry={source:'https://example.org/plan',authority:'Example',stage:'notified',published:'2025-02-01',checked:'2025-02-02'}
assert.deepEqual(evidence(entry),[])
for(const source of ['https:example.org','https://demo@example.org','https://example.org/a b','http://example.org'])assert(evidence({...entry,source}).length>0)
assert(evidence({...entry,authority:42}).length>0)
const rec={...entry,scope:'Demo',date:entry.published,ref:'A'}
assert(compare(rec,{...rec,source:'https:example.org'}).warnings.some(w=>w.includes('HTTPS')))
assert(review([{caseId:'Test',authority:'Test',scope:'Test',events:[{...rec,source:'https://demo@example.org'}]}]).issues.some(w=>w.includes('HTTPS')))
assert.equal(matchLocality({name:'Demo'},{name:'Demo'}).verified,false)
assert.throws(()=>inspect({type:'FeatureCollection',features:[]}))
console.log('15 release checks passed')
