import {findSheets,review,compare} from '../dist/core.js'
const sheet={names:['Demo East'],number:1,cdp:'Demo',map:'https://example.org/map',gazette:'https://example.org/gazette',scope:'Demo',plots:['2(p)'],khata:'K9'}
for (const id of ['2','2(p)']) console.log(id,findSheets([sheet],'Demo East','','K9',id).rows[0].scope)
const base={authority:'Demo Office',scope:'Demo East',source:'https://example.org/demo',road:'D1',unit:'m'}
const older={...base,date:'2024-02-03',stage:'notified',ref:'D1',width:9}
const later={...base,date:'2025-03-04',stage:'draft',ref:'D2',width:12}
console.log(compare(older,later))
console.log(review([{...base,caseId:'Cycle 2',events:[later]}]).issues)
