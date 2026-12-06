import {useEffect,useRef,useState} from 'react';
import {Code2,ShieldCheck,Layers,FileText,ArrowRight,Terminal,Menu,ChevronLeft,ChevronRight} from 'lucide-react';
import {PORTFOLIO_DATA as data} from './data/portfolioData';
import {useWindowManager} from './context/WindowManagerContext';
import './editorial.css';

const person=data.personal, patch=data.linuxContributions.find(p=>p.status==='Submitted')!;
const milestones=[
 ['2024','Explored Linux & Open Source','Started exploring Linux internals, system-level development and the open-source ecosystem.',data.skills[0].items.join(' · ')],
 ['2024','Linux Kernel Mailing List','Authored and submitted a patch to the kernel development community.',patch.component+' · '+patch.status],
 ['2024–Present','Nova — Web & Linux Services',data.nova.role,data.nova.summary],
 ['2024–Present','SPARC Foundation','Campus Innovator',data.badges[1].description]
];
const nav=['Home','Journey','About','Projects','Contributions','Contact'];
export function Editorial({onReplay}:{onReplay:()=>void}){
 const {openApp}=useWindowManager(),track=useRef<HTMLDivElement>(null),page=useRef<HTMLElement>(null);
 const [menu,setMenu]=useState(false),[active,setActive]=useState('home');
 const [progress, setProgress] = useState(0);
 useEffect(() => {
   const pane = page.current!;
   const header = pane.querySelector('header')!;
   const sections = nav.map(label => pane.querySelector<HTMLElement>('#' + label.toLowerCase())!);
   const sync = () => {
     const boundary = header.getBoundingClientRect().bottom + 2;
     const atEnd = pane.scrollTop > 0 && pane.scrollHeight - pane.clientHeight - pane.scrollTop <= 2;
     const current = sections.filter(section => section.getBoundingClientRect().top <= boundary).pop();
     setActive(atEnd ? 'contact' : current?.id ?? 'home');
   };
   const observer = new ResizeObserver(sync);
   observer.observe(pane);
   observer.observe(header);
   sync();
   pane.addEventListener('scroll', sync, {passive:true});
   return () => {observer.disconnect(); pane.removeEventListener('scroll', sync);};
 }, []);
 useEffect(() => {
   const rail = track.current!;
   const sync = () => {
     const distance = rail.scrollWidth - rail.clientWidth;
     setProgress(distance > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / distance)) : 0);
   };
   const observer = new ResizeObserver(sync);
   observer.observe(rail);
   sync();
   rail.addEventListener('scroll', sync, {passive:true});
   return () => {observer.disconnect(); rail.removeEventListener('scroll', sync);};
 }, []);
 // Route vertical wheel gestures to this pane inside the nested CRT destination.
 useEffect(() => {
   const pane = page.current;
   if (!pane || window === window.top) return;
   const scrollPane = (event: WheelEvent) => {
     if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
     const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pane.clientHeight : 1;
     event.preventDefault();
     pane.scrollBy({top: event.deltaY * unit, behavior: 'instant'});
   };
   pane.addEventListener('wheel', scrollPane, {passive: false});
   return () => pane.removeEventListener('wheel', scrollPane);
 }, []);
 const jump = (id: string) => {
   setMenu(false);
   const pane = page.current;
   const target = document.getElementById(id);
   if (!pane || !target || !pane.contains(target)) return;
   const headerHeight = pane.querySelector('header')?.offsetHeight ?? 0;
   pane.scrollTo({behavior: "instant", top: pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top - headerHeight});
 };
 return <main id="portfolio-scroll-container" className="folio" tabIndex={0} ref={page} onClick={event => {
   const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
   if (anchor && !event.ctrlKey && !event.metaKey && !event.shiftKey) { event.preventDefault(); jump(anchor.hash.slice(1)); }
 }}><header className="fn"><a href="#home" className="brand">Jyothi’s Workstation</a><button className="toggle" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu/></button><nav className={menu?'opened':''}>{nav.map(n=><button key={n} aria-current={active===n.toLowerCase()?'location':undefined} onClick={()=>jump(n.toLowerCase())}>{n}</button>)}</nav><a className="pill red" href={person.resumePdfPath} target="_blank" rel="noreferrer"><FileText/> Resume</a></header>
 <section id="home" className="hero"><div className="heroCopy"><div className="eyebrow">SOFTWARE <b>•</b> SYSTEMS <b>•</b> SECURITY</div><h1 aria-label="Hi, I’m Jyothi">Hi, <span className="greeting-intro">I’m</span> <em aria-hidden="true">{Array.from("Jyothi", (letter, index) => <span key={index} style={{ animationDelay: (380 + index * 85) + "ms" }}>{letter}</span>)}</em></h1><p>A Computer Science engineer exploring the intersection of systems, security, and emerging technologies — from Linux internals and open-source development to post-quantum cryptography.</p>
 <div className="badges"><span><Code2/> Software &amp; Linux Developer</span><span><ShieldCheck/> Security &amp; Cryptography</span><span><Layers/> Systems Architect</span></div>
 <div className="actions"><a className="pill red" target="_blank" rel="noreferrer" href={person.resumePdfPath}><FileText/> View Resume</a><button className="pill" onClick={()=>jump('projects')}>Explore My Work <ArrowRight/></button><button className="pill dark" onClick={()=>openApp('terminal')}><Terminal/> Open Terminal</button></div></div>
 <div className="portrait"><svg width="0" height="0" aria-hidden="true"><defs><clipPath id="portrait-shape" clipPathUnits="objectBoundingBox"><path d="M.55,.01 C.78,-.02 .72,.17 .83,.36 C.94,.52 1.08,.67 .94,.82 C.83,.93 .66,.92 .48,.98 C.23,1.06 .03,.95 .02,.73 C-.02,.48 .04,.28 .21,.14 C.30,.06 .43,.02 .55,.01Z"/></clipPath></defs></svg><img src="/images/jyothi-college.jpeg" alt="Jyothi at college"/></div>
 <svg className="wave" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#fbe7ef" d="M0 8 C190 26 130 113 520 120 H0ZM1600 0 C1470 31 1460 105 1220 120 H1600Z"/></svg></section>
 <section id="journey" className="wrap"><div className="journeyHead"><h2>My Engineering<br/><em>Journey</em></h2><p>Key milestones that shaped my learning, contributions, and engineering practice.</p></div>
 <div className="journeyProgress" aria-hidden="true"><span style={{width: (progress * 100) + '%'}} /></div>
 <div className="journeyTrack" ref={track}>{milestones.map(([year,title,desc,more],i)=><details key={title}><summary><small>{year}</small><h3>{title}</h3><p>{desc}</p></summary><p>{more}</p>{i===1&&<a href={patch.link}>View submission ↗</a>}</details>)}</div><div className="arrows">{[-1,1].map(n=><button key={n} aria-label={n<0?'Previous milestones':'Next milestones'} onClick={()=>track.current?.scrollBy({left:n*(track.current.firstElementChild!.clientWidth+18)})}>{n<0?<ChevronLeft/>:<ChevronRight/>}</button>)}</div></section>
 <section className="wrap tint"><h2>Engineering <em>in Practice</em></h2><p>Selected contributions, systems, and technical work.</p><div className="columns">{[[patch.project,patch.description,patch.link],[data.nova.name,data.nova.summary,'#nova'],...data.projects.slice(1,3).map(p=>[p.title,p.description,p.github])].map(([title,desc,url])=><article key={title}><h3>{title}</h3><p>{desc}</p><a href={url}>Explore work ↗</a></article>)}</div></section>
 <section id="about" className="wrap"><h2>Curiosity, Security &amp; <em>Systems Depth</em></h2><div className="columns"><article><p>{person.bioLong}</p><h3>Active areas of inquiry</h3><p>Linux internals · Network monitoring · Post-quantum cryptography</p></article><article><img className="campus" width="638" height="396" src="/images/siddhartha-campus.jpeg" loading="lazy" alt="Siddhartha campus"/>{data.education.map(e=><p key={e.degree}><strong>{e.degree}</strong><br/>{e.institution} · {e.period}</p>)}</article></div></section>
 <section id="nova" className="wrap tint"><h2>Nova <em>Web &amp; Linux Services</em></h2><p>{data.nova.role}</p><p>{data.nova.summary}</p><div className="columns">{data.nova.services.map(s=><article key={s.title}><h3>{s.title}</h3><p>{s.desc}</p></article>)}</div></section>
 <section className="wrap"><h2>Technical <em>Competencies</em></h2>{data.skills.map(s=><div className="row" key={s.category}><h3>{s.category}</h3><p>{s.items.join(' · ')}</p></div>)}</section>
 <section id="projects" className="wrap tint"><h2>Featured <em>Projects</em></h2><div className="columns">{data.projects.filter(p=>p.featured).map(p=><article key={p.id}><h3>{p.title}</h3><p>{p.tagline}</p><small>{p.tech.join(' · ')}</small><details><summary>Project summary</summary><p>{p.description}</p><p>{p.summary}</p></details><a href={p.github}>Repository ↗</a></article>)}</div></section>
 <section id="contributions" className="wrap"><h2>Open Source &amp; <em>Engineering Activity</em></h2><h3>{patch.project}</h3><p>{patch.description} · {patch.status}</p><a href={patch.link}>Read the mailing-list thread ↗</a><div className="columns">{data.projects.filter(p=>!p.featured).map(p=><article key={p.id}><h3><a href={p.github}>{p.title} ↗</a></h3><p>{p.tagline}</p></article>)}</div></section>
 <section className="wrap tint"><h2>Certifications &amp; <em>Learning</em></h2><div className="columns">{data.achievements.map(a=><article key={a.org}><small>{a.org}</small><h3>{a.title}</h3></article>)}</div></section>
 <section id="contact" className="wrap"><h2>Let’s Build <em>Something Meaningful</em></h2><p>Open to meaningful engineering opportunities, technical collaboration, and open-source contributions.</p><div className="actions"><a href={person.mailto}>{person.email}</a><a href={person.linkedinUrl}>LinkedIn ↗</a><a href={person.githubUrl}>GitHub ↗</a></div></section>
 <footer className="wrap"><strong>Jyothi’s Workstation</strong> · {new Date().getFullYear()} <a href="#home">Home</a> <a href="?portfolio=1&desktop=1">Vintage desktop</a> <button onClick={onReplay}>Replay room</button></footer></main>
}
