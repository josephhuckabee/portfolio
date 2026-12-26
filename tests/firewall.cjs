'use strict';
// Contract for the Vercel rate-limit rule. Live enforcement needs a separate staged check.
const assert=require('node:assert/strict');
const rule=require('../ops/contact-firewall.json');
assert.equal(rule.action,'rules.insert');
assert.equal(rule.value.active,true);
assert.deepEqual(rule.value.conditionGroup,[{conditions:[
 {type:'path',op:'eq',value:'/api/contact'},
 {type:'method',op:'eq',value:'POST'}
]}]);
const policy=rule.value.action.mitigate;
assert.equal(policy.action,'rate_limit');
assert.deepEqual(policy.rateLimit,{algo:'fixed_window',window:600,limit:20,keys:['ip'],action:'rate_limit'});
console.log('Contact firewall policy contract passed. Activation is separate.');
