// GEO / AI-Search Audit Checker — pure client-side, no network, no tracking.
(function (root) {
  "use strict";
  var QUESTION = ["what","why","how","when","where","who","which","apa","mengapa","kenapa","bagaimana","kapan","dimana","di mana","siapa","berapa"];
  function stripTags(s){return s.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();}
  function all(re,s){var out=[],m;while((m=re.exec(s))!==null)out.push(m);return out;}
  function audit(html){
    html = String(html||"");
    var checks=[];
    function check(id,label,points,earned,fix){checks.push({id:id,label:label,points:points,earned:earned,status:earned>=points?"pass":(earned>0?"warn":"fail"),fix:earned<points?fix:""});}
    var titleM=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i), title=titleM?stripTags(titleM[1]):"";
    check("title","Title tag (15-65 chars)",10,(title.length>=15&&title.length<=65)?10:(title?5:0),"Add a descriptive title, main topic first, 15-65 chars.");
    var descM=html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)||html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i);
    var desc=descM?descM[1]:"";
    check("meta","Meta description (70-170 chars)",8,(desc.length>=70&&desc.length<=170)?8:(desc?4:0),"Write an answer-first meta description, 70-170 chars.");
    var robotsM=html.match(/<meta[^>]+name=["']robots["'][^>]*content=["']([^"']*)["']/i);
    var blocked=robotsM&&/noindex/i.test(robotsM[1]);
    check("indexable","Indexable (no noindex)",8,blocked?0:8,"Remove noindex so AI search can cite the page.");
    var h1=all(/<h1[^>]*>([\s\S]*?)<\/h1>/gi,html), h2=all(/<h2[^>]*>([\s\S]*?)<\/h2>/gi,html);
    check("h1","Exactly one H1",8,h1.length===1?8:(h1.length?4:0),"Use exactly one clear H1.");
    check("h2","Section structure (2+ H2)",6,h2.length>=2?6:(h2.length?3:0),"Break content into 2+ H2 sections.");
    var headings=h1.concat(h2).map(function(m){return stripTags(m[1]).toLowerCase();});
    var q=headings.filter(function(t){return t.endsWith("?")||QUESTION.some(function(w){return t.indexOf(w)===0;});});
    check("questions","Question headings AI can match",8,q.length>=2?8:(q.length?4:0),"Add H2s phrased as real user questions.");
    var ld=all(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,html);
    var types=[],broken=0,faq=false;
    ld.forEach(function(m){try{var j=JSON.parse(m[1]);(function walk(n){if(Array.isArray(n))n.forEach(walk);else if(n&&typeof n==="object"){if(n["@type"])types.push(n["@type"]);if(n["@type"]==="FAQPage")faq=true;Object.values(n).forEach(walk);}})(j);}catch(e){broken++;}});
    check("schema","Structured data (JSON-LD)",12,types.length&&!broken?12:(types.length?6:0),"Add valid JSON-LD schema for your page type.");
    check("faq","FAQ schema",8,faq?8:0,"Add FAQPage schema with real Q&A.");
    var canon=/<link[^>]+rel=["']canonical["']/i.test(html);
    check("canonical","Canonical URL",5,canon?5:0,"Add a canonical link.");
    var og=/property=["']og:title["']/i.test(html)&&/property=["']og:description["']/i.test(html);
    check("og","Open Graph tags",5,og?5:0,"Add og:title and og:description.");
    var imgs=all(/<img\b[^>]*>/gi,html), alt=imgs.filter(function(m){return /alt=["'][^"']+["']/i.test(m[0]);});
    check("alt","Image alt text",6,!imgs.length?6:Math.round(6*alt.length/imgs.length),"Give every meaningful image descriptive alt text.");
    var words=stripTags(html).split(/\s+/).filter(Boolean).length;
    check("depth","Content depth (300+ words)",8,words>=300?8:(words>=150?4:0),"Expand to 300+ words of substantive, citable content.");
    var links=all(/<a\b[^>]+href=["']([^"']+)["']/gi,html);
    check("links","Outbound/internal links (3+)",4,links.length>=3?4:(links.length?2:0),"Link to sources and related pages.");
    var lang=/<html[^>]+lang=["'][^"']+["']/i.test(html);
    check("lang","Language declared",4,lang?4:0,"Add lang attribute to <html>.");
    var score=checks.reduce(function(a,c){return a+c.earned;},0);
    return {score:score,max:100,words:words,checks:checks,fixes:checks.filter(function(c){return c.fix;}).sort(function(a,b){return (b.points-b.earned)-(a.points-a.earned);})};
  }
  root.GeoAudit={audit:audit};
  if(typeof module!=="undefined"&&module.exports)module.exports={audit:audit};
})(typeof window!=="undefined"?window:globalThis);
