import { shell } from './render.mjs';
import { core, work } from '../data/en/core.mjs';
import { landingNiches } from '../data/en/landing.mjs';
import { courses, services } from '../data/en/resources.mjs';
import { articles } from '../data/en/articles.mjs';
import { localizeBody } from './localize-body.mjs';

const en = '/en/';
const land = en + 'landing-page-design/';
const course = en + 'free-courses/';
const service = en + 'additional-services/';
const blog = en + 'blog/';
const link = (url,label) => ({url,label});
const nav = {
  items: [
    {...link(en,'Home'),mobileOnly:true},
    {...link(en+'#servicios','Services'),children:[
      link(en+'#servicios','See all services'),link(en+'web-design/','Website design'),link(land,'Landing pages'),
      link(service+'graphic-design/','Graphic design'),link(service+'paid-advertising/','Paid advertising'),
      link(service+'digital-marketing/','Digital marketing'),link(service+'music-management/','Music release support'),
      link(service,'Additional services')]},
    link(en+'pricing/','Pricing'), link(en+'portfolio/','Portfolio'), link(blog,'Blog'),
    {...link(course,'Free Courses'),children:[link(course,'See all courses'),link(course+'chatgpt/','ChatGPT course'),link(course+'html-basics/','HTML basics course')]},
    link(en+'about/','About')
  ],
  cta:link(en+'contact/','Contact')
};
const foot = {
  summary:'I design and build websites and landing pages for small businesses and professionals. Work directly with me from the first conversation to launch.',
  columns:[
    {title:'Services',links:[link(en+'#servicios','Web design and development'),link(land,'Landing pages'),link(service+'graphic-design/','Graphic design'),link(service+'digital-marketing/','Digital marketing')]},
    {title:'Explore',links:[link(en+'about/','About'),link(en+'portfolio/','Portfolio'),link(course,'Free courses'),link(blog,'Blog')]},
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
function onlyEnglishPage(p,site){
  return crumb(p.short)+hero(p,'Work directly with Edevis',actions(quote(),btn(en+'portfolio/','View real projects',true)))+wrap(copy([
    ['A website that answers customer questions','I structure the site around what your customers need: services, work examples, location or service area and an easy way to inquire.'],
    ['Design, development and launch','I define the page structure with you, design for mobile and desktop, build the pages and test navigation, forms and publishing. Technical SEO, page metadata and analytics are scoped in the proposal.'],
    ['Website or landing page?','Choose a full website to give several services their own space. For one offer or an ad campaign, a landing page may be simpler. If your clients use English and Spanish, we can plan both languages.']
  ])+actions(btn(land,'Explore landing page design',true),btn(land+'bilingual/','See bilingual design',true)))+workGrid()+cta(site);
}
function refineEnglishPricing(body, site) {
  const heroEnd = '</p></div></section><section class="section"><div class="container pricing-grid">';
  const track = 'data-track="request_quote_click"';
  const stageg = work.find(project => project.id === 'stageg');
  const scope = '<p>For one offer, with copy and images ready. I design and build the page, make it work on mobile, and publish it with a contact form or WhatsApp button.</p>';
  const next = actions(
    btn(en+'contact/', 'Get a landing page quote', false, track),
    btn(stageg.target, 'See StageG Photos in Houston', true)
  ).replace('<div class="hero-actions">', '<div class="hero-actions" data-english-pricing-actions>');
  if (!body.includes(heroEnd)) throw new Error('English pricing hero changed');
  return body
    .replace(heroEnd, '</p>'+next+heroEnd.slice(4))
    .replace('<h1>How Much Does a Professional Landing Page Cost?</h1>', '<h1>Landing Page Pricing and Quotes</h1>')
    .replace('<p>For one main offer, with content ready and a clear next step.</p>', scope)
    .replace('>Request a proposal ', '>Get a landing page quote ')
    .replace('>Tell me about your project ', '>Get a landing page quote ')
    .replace('What to review in your quote', 'What should a landing page quote include?')
    .replace('Have something in mind?', 'Request a quote for your project')
    .replace('Tell me what you want to build, improve or communicate. I’ll review the idea with you and suggest the next useful step.', 'Tell me what you sell, what visitors should do on the page and whether you already have copy and photos. If you need booking, checkout or a second language, mention that so I can quote it separately.')
    .replace(/<a class="button button-ghost" href="https:\/\/wa\.me\/[^"]+"[^>]*>Message me on WhatsApp<\/a>/, btn('mailto:'+site.email+'?subject=Landing%20page%20quote', 'Email me about your project', true));
}
export function renderEnglish(p,site,originalPosts,spanishMarkup,dictionary) {
  const englishSite={...site,language:'en',locale:'en_US',availability:'I work remotely with clients worldwide.'};
  const original=p.post ? originalPosts.find(o=>o.slug===p.post.es) : undefined;
  const schema=p.post ? [{ '@context':'https://schema.org','@type':'Article',headline:p.title, description:p.intro,inLanguage:'en',datePublished:original?.published, mainEntityOfPage:site.siteUrl+p.path, image:site.siteUrl+img+'blog-'+p.post.cover+'.svg', author:{'@id':site.siteUrl+'/#person'} }] : [];
  let body=p.es ? localizeBody(spanishMarkup,dictionary,languagePairs,p.path) : onlyEnglishPage(p,englishSite);
  if (p.path===en+'pricing/') body=refineEnglishPricing(body,englishSite);
  return shell({site:englishSite,navigation:nav,footerData:foot,title:p.title+' | Edevis Raga',description:p.intro,path:p.path,body,type:p.post?'article':'website',article:original,schema});
}
