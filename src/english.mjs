import { shell } from './render.mjs';
import { core, work, privacy, terms } from '../data/en/core.mjs';
import { landingNiches } from '../data/en/landing.mjs';
import { courses, services } from '../data/en/resources.mjs';
import { articles } from '../data/en/articles.mjs';

const en = '/en/';
const land = en + 'landing-page-design/';
const course = en + 'free-courses/';
const service = en + 'additional-services/';
const blog = en + 'blog/';
const link = (url,label) => ({url,label});
const nav = {
  items: [
    {...link(en,'Home'),mobileOnly:true},
    {...link(en+'web-design/','Services'),children:[link(en+'web-design/','Website design'),link(land,'Landing page design'),link(service,'Additional services')]},
    link(en+'pricing/','Pricing'), link(en+'portfolio/','Portfolio'), link(blog,'Blog'),
    {...link(course,'Free Courses'),children:[link(course,'All courses'),...courses.map(c=>link(course+c.slug+'/',c.title))]},
    link(en+'about/','About')
  ],
  cta:link(en+'contact/','Contact')
};
const foot = {
  summary:'I design and build websites and landing pages for small businesses and professionals. Work directly with me from the first conversation to launch.',
  columns:[
    {title:'Services',links:[link(en+'web-design/','Website design'),link(land,'Landing pages'),link(en+'pricing/','Pricing'),link(service,'Additional services')]},
    {title:'Explore',links:[link(en+'about/','About'),link(en+'portfolio/','Portfolio'),link(en+'case-studies/','Case studies'),link(course,'Free courses'),link(blog,'Blog')]},
    {title:'Information',links:[link(en+'contact/','Contact'),link(en+'privacy-policy/','Privacy policy'),link(en+'terms-of-service/','Terms of service')]}
  ]
};

const mk = (es,path,short,title,intro,more={}) => ({es,path,short,title,intro,...more});
const corePages=core.map(args=>mk(...args));
const nichePages=landingNiches.map(([es,slug,title,intro,points])=>mk('/landing-pages/'+es+'/',land+slug+'/',title,title,intro,{type:'niche',points}));
const coursePages=courses.map(c=>mk('/cursos-gratis/'+c.es+'/',course+c.slug+'/',c.title,c.title,c.intro,{type:'course',sections:c.sections}));
const servicePages=services.map(c=>mk('/servicios-adicionales/'+c.es+'/',service+c.slug+'/',c.title,c.title,c.intro,{type:'service',sections:c.sections}));
const postPages=articles.map(c=>mk('/blog/'+c.es+'/',blog+c.slug+'/',c.title,c.title,c.intro,{type:'post',post:c,sections:c.sections}));
export const englishPages=[...corePages,...nichePages,...coursePages,...servicePages,...postPages];
export const languagePairs=Object.fromEntries(englishPages.filter(p=>p.es).flatMap(p=>[
  [p.es,{es:p.es,en:p.path}],[p.path,{es:p.es,en:p.path}]
]));

const esc=(x='')=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
const img='/assets/images/';
const btn=(url,text,secondary=false,attrs='')=>'<a class="button'+(secondary?' button-ghost':'')+'" href="'+esc(url)+'"'+(attrs?' '+attrs:'')+'>'+esc(text)+'</a>';
const quote=()=>btn(en+'contact/','Request a quote',false,'data-track="request_quote_click"');
const wrap=(inner,cls='')=>'<section class="section'+(cls?' '+cls:'')+'"><div class="container">'+inner+'</div></section>';
const actions=(...links)=>'<div class="hero-actions">'+links.join('')+'</div>';
const whatsapp=site=>site.whatsappUrl+'?text='+encodeURIComponent('Hi Edevis, I would like to discuss a web project.');
const crumb=(title,parent)=>'<nav class="breadcrumbs container" aria-label="Breadcrumb"><ol><li><a href="/en/">Home</a></li>'+(parent?'<li><a href="'+parent.url+'">'+esc(parent.label)+'</a></li>':'')+'<li><span aria-current="page">'+esc(title)+'</span></li></ol></nav>';
const hero=(p,label='',extra='')=>'<section class="inner-hero"><div class="container narrow reveal">'+(label?'<span class="eyebrow">'+esc(label)+'</span>':'')+'<h1>'+esc(p.title)+'</h1><p>'+esc(p.intro)+'</p>'+extra+'</div></section>';
const copy=parts=>'<div class="article-prose">'+parts.map(([h,t])=>'<section><h2>'+esc(h)+'</h2><p>'+esc(t)+'</p></section>').join('')+'</div>';
const items=list=>'<ul>'+list.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
const feature=(p,label='Explore',heading='h3')=>'<article class="feature-card reveal"><'+heading+'>'+esc(p.short || p.title)+'</'+heading+'><p>'+esc(p.intro)+'</p><div class="card-actions">'+btn(p.path,label)+'</div></article>';
const grid=(title,pages,label)=>wrap('<div class="section-heading"><h2>'+esc(title)+'</h2></div><div class="card-grid">'+pages.map(p=>feature(p,label)).join('')+'</div>');
const find=path=>englishPages.find(p=>p.path===path);
const cta=site=>wrap('<div class="cta-panel reveal"><div><span class="eyebrow">Work directly with me</span><h2>Have a project in mind?</h2><p>Tell me what you offer and what you want your website to help people do.</p></div><div class="cta-actions">'+quote()+btn(whatsapp(site),'Message me on WhatsApp',true,'data-track="whatsapp_click" target="_blank" rel="noopener noreferrer"')+'</div></div>');
const project=(p,full=false)=>'<article class="project-card reveal" id="'+(full?p.id:'featured-'+p.id)+'"><img src="'+img+p.image+'" width="760" height="500" loading="lazy" decoding="async" alt="'+esc(p.alt)+'"><div class="project-body"><span>'+esc(p.category)+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.summary)+'</p><small>'+esc(p.result)+'</small><div class="card-actions">'+(full?(p.id==='dabar'?btn(p.target,'Read case study') : '')+(p.external?btn(p.external,'Visit '+p.name,true,'target="_blank" rel="noopener noreferrer"'):btn(en+'contact/','Discuss a similar project',true)):btn(p.target,p.id==='dabar'?'Read case study':'View project'))+'</div></div></article>';
const workGrid=(isFull=false)=>wrap('<div class="section-heading row-heading"><div><h2>'+ (isFull?'Selected projects':'Recent work')+'</h2><p>See what I built and why the project needed it.</p></div>'+(!isFull?btn(en+'portfolio/','See the full portfolio',true):'')+'</div><div class="project-grid personal-projects">'+(isFull?work:[work[1],work[2],work[0]]).map(p=>project(p,isFull)).join('')+'</div>');
const postCard=p=>'<article class="article-card reveal"><img class="article-cover" src="'+img+'blog-'+p.post.cover+'.svg" width="800" height="480" loading="lazy" decoding="async" alt=""><div class="article-card-body"><div class="article-meta"><span>'+esc(p.post.category)+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.intro)+'</p><div class="card-actions">'+btn(p.path,'Read article',false,'aria-label="Read article: '+esc(p.title)+'"')+'</div></div></article>';
const postGrid=()=>wrap('<div class="section-heading row-heading"><h2>Plan your next website</h2>'+btn(blog,'Visit the blog',true)+'</div><div class="article-grid">'+postPages.map(postCard).join('')+'</div>');
function home(p,site) {
  return '<section class="hero home-hero personal-hero"><div class="container hero-grid personal-hero-grid"><div class="hero-copy reveal"><span class="eyebrow">Web design · Landing pages</span><h1>'+esc(p.title)+'</h1><p>'+esc(p.intro)+'</p>'+actions(quote(),btn(en+'pricing/','See landing page pricing',true))+'<ul class="hero-trust"><li>Work directly with Edevis</li><li>Custom design</li><li>Remote collaboration</li></ul></div><div class="hero-visual personal-portrait reveal"><div class="portrait-frame"><img src="'+esc(site.profileImage)+'" width="900" height="1125" fetchpriority="high" decoding="async" alt="Edevis Raga, website designer and developer"></div></div></div></section>'
    +grid('Choose the service that fits',[find(en+'web-design/'),find(land),find(service)],'Explore services')+workGrid()+postGrid()+cta(site);
}
function contact(p,site) {
  return hero(p,'Work directly with me',actions(btn(whatsapp(site),'Message me on WhatsApp',false,'data-track="whatsapp_click" target="_blank" rel="noopener noreferrer"'),btn('mailto:'+site.email,'Email me',true)))
    +wrap('<div class="container narrow"><h2>Prepare a short project brief</h2><p>The form opens WhatsApp with your draft. You choose whether to send it.</p><form class="contact-form" data-contact-form data-whatsapp="'+esc(site.whatsappNumber)+'"><div class="field-grid"><label><span>Name *</span><input name="name" autocomplete="name" required></label><label><span>Email *</span><input type="email" name="email" autocomplete="email" required></label></div><div class="field-grid"><label><span>Country</span><input name="country" autocomplete="country-name"></label><label><span>Project type *</span><select name="project" required><option value="">Select an option</option><option>Website design</option><option>Landing page</option><option>Bilingual website</option><option>Improve an existing site</option><option>Branding or digital marketing</option><option>Other</option></select></label></div><label><span>What do you need? *</span><textarea name="message" rows="5" required placeholder="What do you offer, and what should visitors be able to do?"></textarea></label><label class="consent"><input type="checkbox" name="consent" required><span>I agree to have these details used to respond to my request.</span></label><p><a href="/en/privacy-policy/">Privacy policy</a></p><button class="button" type="submit">Continue to WhatsApp</button><p class="form-status" role="status" aria-live="polite"></p></form></div>');
}
function pricing(p,site){
  return hero(p,'Clear scope, clear pricing')+wrap('<div class="pricing-grid"><article class="pricing-card featured"><span class="popular-label">Starting scope</span><div><span>From</span><strong>$250 <small>USD</small></strong><p>A single offer with content ready to use.</p></div>'+items(['Offer and content structure','Custom responsive design','A contact form or WhatsApp button','Basic technical SEO and analytics setup','Publishing and testing'])+quote()+'</article><div class="pricing-notes"><h2>What changes the quote?</h2><p>Copywriting, multiple languages, booking tools, an external checkout, extra pages and custom integrations are scoped separately. Full business websites are quoted separately.</p><p>Domain and hosting can have recurring costs. The proposal specifies who supplies them, what revisions are included and what you receive at launch.</p>'+btn(blog+'compare-landing-page-quotes/','Read the quote comparison guide',true)+'</div></div>')+grid('Examples of scope',[find(land+'whatsapp/'),find(en+'case-studies/dabar-ebook-landing-page/')],'See the example')+cta(site);
}
function body(p,site){
  if(p.path===en)return home(p,site);
  if(p.type==='niche')return crumb(p.short,link(land,'Landing pages'))+hero(p,'Landing page design',actions(quote(),btn(en+'pricing/','See pricing',true)))+wrap('<div class="article-prose"><h2>What I would put on your page</h2>'+items(p.points)+'</div>')+(p.path===land+'authors-and-ebooks/'?grid('Related work',[find(en+'case-studies/dabar-ebook-landing-page/')],'Read case study'):'')+cta(site);
  if(p.type==='course'||p.type==='service') {
    const isCourse=p.type==='course';
    return crumb(p.short,link(isCourse?course:service,isCourse?'Free courses':'Additional services'))+hero(p,isCourse?'Free course':'Additional service',isCourse?'':actions(quote()))+wrap(copy(p.sections))+(isCourse?grid('Continue learning',coursePages.filter(c=>c.path!==p.path),'Start course'):cta(site));
  }
  if(p.type==='post')return crumb(p.short,link(blog,'Blog'))+'<article class="blog-post">'+hero(p,p.post.category)+wrap('<div class="container narrow"><img class="article-cover" src="'+img+'blog-'+p.post.cover+'.svg" width="800" height="480" decoding="async" alt=""></div>'+copy(p.sections)+actions(btn(p.post.related,p.post.action),btn(blog,'Back to the blog',true)))+'</article>';
  const prefix=crumb(p.short);
  if(p.path===en+'contact/')return prefix+contact(p,site);
  if(p.path===en+'pricing/')return prefix+pricing(p,site);
  if(p.path===en+'portfolio/')return prefix+hero(p)+workGrid(true)+cta(site);
  if(p.path===land)return prefix+hero(p,'One offer. One next step.',actions(quote(),btn(en+'pricing/','See pricing',true)))+wrap(copy([
    ['What I build','I plan the message and layout, design the page for mobile and desktop, connect your form or checkout and test the path before publishing.'],
    ['When a landing page makes sense','Use one page when you’re promoting a service, selling a digital product or sending visitors from an ad to one action. When people need to explore several offers, a full website may fit better.']
  ])+actions(btn(en+'web-design/','Compare with a full website',true)))+grid('Choose a landing page by goal or industry',nichePages,'See this service')+cta(site);
  if(p.path===en+'web-design/')return prefix+hero(p,'Work directly with Edevis',actions(quote(),btn(en+'portfolio/','View real projects',true)))+wrap(copy([
    ['A website that answers customer questions','I structure the site around what your customers need: services, work examples, location or service area and an easy way to inquire.'],
    ['Design, development and launch','I define the page structure with you, design for mobile and desktop, build the pages and test navigation, forms and publishing. Technical SEO, page metadata and analytics are scoped in the proposal.'],
    ['Website or landing page?','Choose a full website to give several services their own space. For one offer or an ad campaign, a landing page may be simpler. If your clients use English and Spanish, we can plan both languages.']
  ])+actions(btn(land,'Explore landing page design',true),btn(land+'bilingual/','See bilingual design',true)))+workGrid()+cta(site);
  if(p.path===course)return prefix+hero(p)+grid('Choose a course',coursePages,'Start course');
  if(p.path===service)return prefix+hero(p)+grid('Explore additional services',servicePages,'View service')+cta(site);
  if(p.path===blog)return prefix+hero(p)+wrap('<div class="section-heading"><h2>Latest guides</h2></div><div class="article-grid">'+postPages.map(postCard).join('')+'</div>');
  if(p.path===en+'case-studies/')return prefix+hero(p)+workGridCases()+cta(site);
  if(p.path===en+'case-studies/dabar-ebook-landing-page/')return crumb(p.short,link(en+'case-studies/','Case studies'))+hero(p,'Case study · Publishing',actions(btn('https://linktr.ee/dabar_ministerio','Visit DABAR',true,'target="_blank" rel="noopener noreferrer"')))+wrap('<div class="case-metrics">'+[['$40','Initial spend'],['9','Confirmed sales'],['3.4×','Retargeting ROAS'],['5.7%','Average CTR']].map(([n,l])=>'<div><strong>'+n+'</strong><span>'+l+'</span></div>').join('')+'</div>'+copy([
    ['The challenge','DABAR needed to present a ministry ebook to Spanish-speaking readers in the United States and other markets. Book information, the author and checkout needed to work as one clear purchase path.'],
    ['What I built','The landing page brought together the book’s value, author introduction, trust signals, FAQs and purchase buttons. It connected to external checkout and purchase tracking, with a mobile layout and measurable retargeting.'],
    ['What the results mean','The initial campaign recorded nine confirmed sales. Retargeting recovered one purchase and recorded a 3.4× return on ad spend. The campaign’s average click-through rate was 5.7%. These were results for a specific period and budget, not a guarantee.']
  ])+actions(btn(land+'authors-and-ebooks/','See landing pages for authors',true)))+cta(site);
  if(p.path===en+'about/')return prefix+hero(p,'About me')+wrap('<div class="split-grid"><div><img src="'+esc(site.aboutImage)+'" width="800" height="1200" loading="lazy" decoding="async" alt="Edevis Raga working on a web project"></div>'+copy([
    ['From idea to launch','I bring more than 18 years of experience across web development, design and digital communication. I start with what you sell, who needs it and what they should be able to do on the site.'],
    ['You work directly with me','I plan and build the site, explain the decisions and make the handoff clear. I work remotely and coordinate around the materials and timeline we agree on.'],
    ['How I measure useful work','I look at whether people can understand the offer and complete the intended step. I connect the site to a practical measurement plan instead of making promises about rankings or sales.']
  ])+'</div>')+workGrid()+cta(site);
  if(p.path===en+'privacy-policy/'||p.path===en+'terms-of-service/')return prefix+hero(p,'Legal information')+wrap('<p>Last updated: August 13, 2026.</p>'+copy(p.path===en+'privacy-policy/'?privacy:terms));
  throw new Error('No English renderer for '+p.path);
}
function workGridCases(){
  return wrap('<div class="project-grid">'+project(work[0],true)+'</div>');
}
export function renderEnglish(p,site,originalPosts) {
  const englishSite={...site,language:'en',locale:'en_US',availability:'I work remotely with clients worldwide.'};
  const original=p.post ? originalPosts.find(o=>o.slug===p.post.es) : undefined;
  const schema=p.post ? [{ '@context':'https://schema.org','@type':'Article',headline:p.title, description:p.intro,inLanguage:'en',datePublished:original?.published, mainEntityOfPage:site.siteUrl+p.path, image:site.siteUrl+img+'blog-'+p.post.cover+'.svg', author:{'@id':site.siteUrl+'/#person'} }] : [];
  return shell({site:englishSite,navigation:nav,footerData:foot,title:p.title+' | Edevis Raga',description:p.intro,path:p.path,body:body(p,englishSite),type:p.post?'article':'website',schema});
}
