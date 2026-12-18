const assert=require('assert');
const {audit}=require('../checker.js');
const weak='<!doctype html><html><head><title>Home</title></head><body><h1>Welcome</h1><p>We sell stuff.</p></body></html>';
const strong=`<!doctype html><html lang="en"><head><title>How GEO Audits Help Pages Get Cited by AI Search</title>
<meta name="description" content="A GEO audit checks whether AI search engines can find, understand and cite your page, then lists prioritized fixes for schema, headings and content depth.">
<link rel="canonical" href="https://example.com/geo">
<meta property="og:title" content="GEO"><meta property="og:description" content="GEO audit">
<script type="application/ld+json">{"@type":"Article","headline":"GEO"}</script>
<script type="application/ld+json">{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"What is GEO?","acceptedAnswer":{"@type":"Answer","text":"Generative engine optimization."}}]}</script>
</head><body><h1>How GEO Audits Help Pages Get Cited</h1>
<h2>What is a GEO audit?</h2><p>${'word '.repeat(160)}</p>
<h2>How do you fix AI-search visibility?</h2><p>${'fix '.repeat(160)}</p>
<img src="a.jpg" alt="GEO audit dashboard">
<a href="/a">A</a><a href="/b">B</a><a href="https://example.org">Source</a>
</body></html>`;
const w=audit(weak), s=audit(strong);
assert(w.score<40,'weak scores low: '+w.score);
assert(s.score>=90,'strong scores high: '+s.score);
assert.strictEqual(s.max,100);
assert(w.fixes.length>3);
assert(audit('<meta name="robots" content="noindex">').checks.find(c=>c.id==='indexable').earned===0);
console.log('5/5 tests pass; weak='+w.score+' strong='+s.score);
