import {matchLocality} from '../dist/core.js'
import assert from 'node:assert/strict'
// Fictional directory. Never infer a parcel from the name alone.
const east={id:'A',name:'Nayapur',aliases:['ନୟାପୁର'],district:'East',tahasil:'One'}
const west={...east,id:'B',district:'West',tahasil:'Two'}
const directory=[east,west]
const result=matchLocality({name:'Nayapur'},{name:'ନୟାପୁର'},directory)
assert.equal(result.status,'Ambiguous village')
assert.equal(result.verified,false)
console.log(result.status, result.issues)
