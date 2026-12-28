/* Public-content guide. The pure routing engine is also exported for Node tests. */
(function (root) {
  'use strict';
  const normalize = value => String(value).toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+#]+/g, ' ').trim();
  const has = (value, phrase) => (` ${value} `).includes(` ${normalize(phrase)} `);
  const aliases = {
    automation: ['ia','intelligence artificielle','automatisation','automatisations','orchestration','ai','automation','automations'],
    cv: ['cv','resume','curriculum','curriculum vitae','download','telecharger'],
    contact: ['contact','contacter','joindre','email','mail','telephone','numero','linkedin','github','coordonnees','reach','t appeler','vous appeler','l appeler','i call you','i call him','i call elijah','whatsapp','get in touch'],
    languages: ['langue','langues','anglais','francais','wolof','language','languages','english','french'],
    availability: ['stage','alternance','disponible','disponibilite','recruter','recrutement','embaucher','emploi','internship','apprenticeship','availability','available','hire','hiring','stages','stagiaire','alternances','intern','internships'],
    skills: ['competence','competences','outil','outils','stack','technologie','technologies','technique','techniques','skill','skills','tool','tools','technology','langage','langages'],
    education: ['formation','formations','etude','etudes','ecole','diplome','estm','education','training','school','etudie','etudies','etudiez','etudier','etudiant','diplomes','universite','study','studies','studied','studying','student','degree','degrees','diploma','university'],
    certificates: ['certification','certifications','certificat','certificats','attestation','attestations','certificate','certificates','credly','certif','certifs'],
    services: ['service','services','prestation','prestations','site vitrine','maintenance','depannage','propose','prendre en charge','offer','projects can you handle','projects do you handle','projects can you take on','projects do you take on'],
    location: ['distance','dakar','localisation','remote','remotely','teletravail','situe','habite','location','based','on site','sur site','where do you work','where does he work'],
    timing: ['delai','delais','duree','semaine','semaines','temps','livraison','deadline','deadlines','timeline','timelines','delivery','how long does','how long will','how long would'],
    process: ['methode','etapes','processus','deroulement','deroule','process','workflow','how do you work','how does a project','project with you','se passe un projet','how does it work if','if i hire','if we work'],
    pricing: ['tarif','tarifs','prix','cout','budget','devis','combien','facture','price','prices','pricing','cost','costs','quote','you charge','he charge','elijah charge','coute','coutent','trop cher','pas cher','est cher','expensive','fees'],
    hobbies: ['loisir','loisirs','passion','passions','interet','interets','anime','naruto','football','foot','basket','gaming','hobby','hobbies','interest','interests','free time','spare time','outside work','outside of work','sport','sports'],
    projects: ['projet','projets','realisation','realisations','application','applications','project','projects','built','work'],
    profile: ['profil','presentation','presente','parcours','qui','about','who','background','experience','techlab','tech lab','mentorat','mentor','mentoring','atelier','ateliers','workshop','workshops','responsable','responsabilite','responsabilites']
  };
  const technologies = ['javascript','typescript','python','django','php','laravel','html','html5','css','css3','sql','mysql','postgresql','react','vue','angular','node','next','figma','git','linux','cisco','docker','render','java','c++','ui','ux','pdf js','github','supabase','rust','opencv','mcp'];
  // « rate » seul est ambigu (« success rate », « rate his skills ») : seules les tournures de tarif comptent
  const asksRates = query => /^rates?$|\b(your|his|elijah s|usual|current|hourly|daily|day|freelance|what|the) rates\b(?! of)|\b(your|his|elijah s|hourly|daily|day|freelance) rate\b(?! of)|\brates for\b/.test(query);
  // Expressions où un mot de sujet a un autre sens, corrigées avant la recherche du sujet
  const rewrites = [
    [/\b(j|t|vous) ai\b/, ''],
    [/\b(applis?|applications?) (mobiles? )?(pour|sur|de) ((un|le|les) )?telephones?\b/, '$1'],
    [/\b(en combien (de|d) (jours|mois)|combien (de|d) (jours|mois) (pour|faut il|ca prend))\b/, 'delai'],
    [/\bcombien ((as tu|avez vous|a t il) )?(de|d)\b/, ''],
    [/\btemps (?=reel)/, ''],
    [/\btemps libre\b/, 'loisirs'],
    [/\btemps (plein|partiel)\b/, 'emploi'],
    [/\b(programming|coding) languages?\b/, 'langages'],
    [/\b((?:numero|number) (?:1|un|one)|recommend|recommande[rsz]?|conseille[rsz]?|best|meilleure?s?)\b(.*) dakar\b/, '$1$2'],
    [/\b(numero|number) (1|un|one)\b/, ''],
    [/\bpostgres\b/, 'postgresql']
  ];
  // Lieu actuel seulement : la question entière doit porter dessus (ni naissance, ni voyages, ni objets)
  const asksPlace = new RegExp('^((bonjour|salut|hi|hello|et|and|dis moi) )?(' + [
    'ou (est ce que |est ce qu )?((tu|il|vous|elijah) )?(habite[sz]?|vi[st]|vivez|es|est|etes|travaille[sz]?|bosse[sz]?|se trouve)( (t )?(tu|il|vous|elijah))?( base| situe)?',
    '(t|tu|il|vous|elijah) (habite[sz]?|vi[st]|vivez|es|est|etes|travaille[sz]?|bosse[sz]?|se trouve)( base| situe)? ou',
    '(dans )?quel(le)? (est )?((ta|sa|votre) )?(ville|pays)( (habite[sz]?|vi[st]|vivez|es|est|etes) (t )?(tu|il|vous|elijah))?',
    'ou (es|est|etes) (base|situe) (tu|il|vous|elijah)',
    '(est ce que |est ce qu )?(tu|il|vous|elijah) (habite[sz]?|vi[st]|vivez|es|est|etes|travaille[sz]?)( toujours)?( base| situe)? (a )?dakar',
    '(habite[sz]?|vi[st]|vivez|es|est|etes|travaille[sz]?) (t )?(tu|il|vous|elijah)( toujours)?( base| situe)? (a )?dakar',
    'where (do|does) (you|he|elijah) (currently )?(live|work)',
    'where( is| are| s) (you|he|elijah)( currently)?( based| located| living)?',
    '(is|are) (you|he|elijah)( still| currently)?( based| located| living)? in dakar',
    '(do|does) (you|he|elijah)( still| currently)? live in dakar',
    '(what is|what s|quelle est|c est quoi) (his|your|elijah s|ta|sa|votre) (current )?(location|city|localisation|ville)',
    '(in )?(what|which) (city|country|town)( (is|are) (you|he|elijah)( living)?( in)?| (do|does) (you|he|elijah) live( in)?)?'
  ].join('|') + ')( (exactement|actuellement|maintenant|en ce moment|aujourd hui|exactly|currently|now|right now|at the moment|today|please|stp|svp))*$');
  // Le lieu d’un proche, d’une entreprise ou d’un objet n’est pas celui d’Elijah : la page n’en dit rien
  const relatives = 'mere|pere|freres?|soeurs?|parents?|famille|copine|copain|femme|mari|enfants?|amie?s?|mother|father|mom|dad|brothers?|sisters?|family|girlfriend|boyfriend|wife|husband|kids?|children|friends?';
  const things = 'clients?|entreprises?|societe|siege|bureaux?|patron|employeur|equipe|serveurs?|base de donnees|donnees|company|companies|headquarters|office|boss|employer|team|customers?|servers?|databases?|data|hosting|it|its|projets?|projects?|applis?|applications?|apps?|sites?|websites?';
  const placeWords = /\b(habite[sz]?|situe|localisation|location|based|located)\b/;
  const aboutElijah = /\b(tu|il|vous|elijah|you|he) ((es|est|etes|is|are) )?((toujours|still|currently) )?(habite[sz]?|base|situe|based|located)\b|\b(habite[sz]?|situe|is|are) (t )?(tu|il|vous|elijah|you|he)\b/;
  const ofElijah = new RegExp(`\\b(ta|sa|ton|son|tes|ses|votre|vos|your|his|elijah s) (${relatives}|${things})\\b`);
  const asksOtherPlace = query => !/\b(distance|remote|remotely|teletravail)\b/.test(query) && (ofElijah.test(query) || placeWords.test(query) && (new RegExp(`\\b(${relatives})\\b`).test(query) || new RegExp(`\\b(${things})\\b`).test(query) && !aboutElijah.test(query)));
  // Tournures essayées en dernier, si rien d’autre n’est reconnu, dans cet ordre. Dans le doute : « non précisée »
  const phrasings = {
    hobbies: /\b(when|quand|lorsque) .*\b(not (coding|working)|(codes?|codez|travailles?|travaillez) pas)\b|\bfor fun$/,
    languages: /\b(arabe|arabic|espagnol|spanish|allemand|german|italien|italian|portugais|portuguese|chinois|chinese|bilingue|bilingual)\b/,
    education: /\b(cursus|college|graduated?)\b|\b(your|his) major$/,
    process: /\bon (peut |pourrait |va )?(travaille|travailler|bosse|bosser) ensemble\b|\b(help|support|aide[sz]?|suivi|follow up)\b.*\b(after|apres)\b/,
    availability: /\b(freelance|freelancer|cdi|cdd|full time|part time)\b|\b(es|est|etes|seras?) (tu |il |vous )?libre\b|\b(peux|peut|pouvez|pourrais|pourrait) (tu |il |vous )?commencer\b|\b(can|could) (you|he) start\b|\bjoin (our|my) (team|company)\b|^jobs?$|\b(you|he|elijah) looking for$|\b(looking for|open to|need|want) .*\b(jobs?|work|position|role|opportunit(y|ies)|developer)\b|\bque (re)?cherche[sz]? (t )?(tu|il|vous|elijah)$|\bcherche[sz]? .*\b(travail|poste|mission|opportunites?|developpeur)\b/,
    timing: /^how long$|\bhow long (to|for)\b|\bhow much time (do you need|to|for|will|does it)\b|\bwhen will .*\b(ready|done|finished)$/,
    pricing: /^((and|so) )?how much$|\bhow much (is|for|would|will) (it|an? (\w+ )?(site|website|app|project))\b|\bhow much (does it|do you (ask|take|want))\b/,
    location: asksPlace,
    contact: /^(phone|tel)( number)?$|\b(your|his|elijah s) phone( number)?( please)?$|\ba phone number$|\b(your|his) number( please)?$|\b(by|on the) phone$|\b(ton|son|votre|un) tel( stp| svp)?$|\b(tes|ses|vos|your|his) (reseaux sociaux|socials?( media| networks?)?)$|\b(t|vous|lui) ecrire$|\b(interview|write to|talk to|speak (to|with)) (you|him|elijah)\b/,
    services: /^(?!.*\b(this|ce|cette) (site|website|app|appli|application)\b).*\b(faire|fais|faites|creer|developper|installer|configurer|depanner?|reparer?|besoin|veux|voudrais|build|make|create|develop|design|fix|repair|install|set up|need|want) (me |us |nous )?((a|an|un|une|d un|d une|des|du|le|les|mon|notre|my|our) )?(\w+ )?(sites?|websites?|web|apps?|applis?|wifi|wi fi|reseaux?|networks?|ordinateurs?|computers?|pc)\b/,
    skills: /\b(points? forts?|strengths?|programmation|programming|reseaux?|networks?|networking|cybersecurite|cybersecurity)\b|\b(you|he|elijah) good at$|\bmaitrise[sz]? (t )?(tu |il |vous )?quoi$|\bque maitrise[sz]? (t )?(tu|il|vous|elijah)$/,
    projects: /\bce qu(e|) ?(tu|il|vous|elijah) (as|a|avez) (deja )?(realise|cree|developpe|construit)\b|\b(realise|cree|developpe|construit) quoi$|\b(que?|quoi|sites?|apps?|applis?) (as|a|avez) (t )?(tu|il|vous) (deja )?(realise|cree|developpe|construit)e?s?$|\bwhat (have|has) (you|he|elijah) (made|created|developed)\b|\b(as|avez|have|has|fait|many) .*\b(apps?|applis?)\b|\b(tes|ses|vos) travaux\b|\b(ton|son|votre|your|his) portfolio$/,
    profile: /\bwhat (do|does) (you|he|elijah) do( (exactly|for a living))?$|\b(tu|il|elijah) fai[st] quoi( (exactement|dans la vie))?$|\bque (fais|fait|faites) (t )?(tu|il|vous|elijah)( dans la vie)?$|\b(ton|son|votre) metier\b|\b(your|his|current) job$/,
    greeting: /^(slt|coucou|hey|good (morning|afternoon|evening)|ca va|how are you)\b/
  };
  // Questions personnelles : le portfolio n’y répond pas, même si un autre mot évoque un sujet
  const isPrivate = query => /\b(age|salaires?|salary|marie|naissance|birthday|born|grew up|grow up|grandi|grandir|originaire|natale?|(es|est|etes) (t )?(tu |il |vous )?nee?|how old|combien (tu |il |vous )?gagne[sz]?|how much (do|does) (you|he|elijah) (earn|make))\b/.test(query);
  // « un projet » ou « work » dans une question pratique ne demande pas la liste des projets. Ordre de la FAQ
  const practical = ['services','location','timing','process','pricing'];
  const asksProjects = query => /\b(projets|projects|realisations?|applications|built)\b/.test(query.replace(/\b((types?|kinds?|sortes?|genres?) (de|of) (projets?|projects?)|projects? (can|do) you)\b/g,' '));
  const referencesCurrentProject = query => /\b(ce projet|cet outil|cette application|this project|it|dessus)\b/.test(query) || /^(et |and )?(sa|son|ses|its)\b/.test(query);
  function resolve(question, previous, projects = []) {
    const query = normalize(question);
    const topic = rewrites.reduce((value,[pattern,meaning]) => value.replace(pattern,meaning),query).trim();
    const tech = technologies.filter(t => has(topic,t));
    const named = projects.filter(p => p.aliases.some(alias => has(query,alias))).map(p => p.id);
    let subjects = Object.entries(aliases).map(([id, words]) => ({id, score: words.reduce((n,w)=>n+(has(topic,w)?1:0),id==='pricing'&&asksRates(query)?1:0)})).filter(t=>t.score).sort((a,b)=>b.score-a.score);
    if (asksOtherPlace(query)) subjects = subjects.filter(s=>s.id!=='location');
    if (!tech.length && subjects.some(s=>practical.includes(s.id)) && !asksProjects(query)) subjects = subjects.filter(s=>s.id!=='projects');
    if (named.length) return {ids:named.slice(0,2), tech};
    if (isPrivate(query)) return {ids:[],tech};
    // A new explicit subject always wins over conversational context.
    if (subjects.length) {
      const ids=subjects.slice(0,2).map(s=>s.id);
      if (tech.length && ids.includes('projects')) return {ids:['projects'], tech};
      if (tech.length && previous?.ids.some(id=>id.startsWith('project-')) && ids[0]==='skills' && referencesCurrentProject(query)) return {ids:previous.ids,tech};
      return {ids,tech};
    }
    if (tech.length) return {ids: previous?.ids.some(id=>id.startsWith('project-')) && /^(et |and |avec |with |utilise|uses|does it)/.test(query) ? previous.ids : ['skills'],tech};
    const phrased = Object.keys(phrasings).find(id => phrasings[id].test(topic));
    if (!phrased && /^(bonjour|salut|hello|bonsoir|hi|merci|thanks|thank you)\b/.test(query)) return {ids:['greeting'],tech};
    if (/^(et ensuite|et plus|plus|details|detail|en savoir plus|continue|tell me more|more|and more|explique|explain)( |$)/.test(query) && previous) return {...previous, followup:true};
    if (/\b(role|contribution|lien|demo|link|statut|status)\b/.test(query) && previous?.ids.some(id=>id.startsWith('project-'))) return {...previous,followup:true};
    return {ids:phrased?[phrased]:[],tech};
  }
  function facetOf(q){const n=normalize(q);if(/\b(role|contribution)\b/.test(n))return 'role';if(/\b(lien|link|demo)\b/.test(n))return 'link';if(/\b(statut|status|termine|finished)\b/.test(n))return 'status';if(/\b(stack|technologies|technologie|technology)\b/.test(n))return 'tech';return null;}
  // Fait à donner en première ligne : le nombre de projets ou la ville
  const countsProjects = new RegExp(`\\b(combien|nombre|how many|number of)( (de|d|of|tes|ses|vos|your|his|the|as|a|avez|t|tu|il|vous|web|mobile|${technologies.filter(t=>!t.includes('+')).join('|')}))* (projets?|projects?|sites?|websites?|apps?|applis?|applications?|realisations?)\\b`);
  function detailOf(query,id){if(id==='projects'&&countsProjects.test(query))return 'count';if(id==='location'&&asksPlace.test(query))return 'city';return null;}
  function route(question,previous,projects=[]){const result=resolve(question,previous,projects);const facet=facetOf(question);const query=normalize(question);delete result.facet;if(facet==='tech'&&result.ids[0]==='skills'&&previous?.ids.some(id=>id.startsWith('project-'))&&referencesCurrentProject(query))result.ids=previous.ids;if(result.followup)result.tech=[];if(facet&&result.ids.some(id=>id.startsWith('project-')))result.facet=facet;const detail=detailOf(query,result.ids[0]);delete result.detail;if(detail)result.detail=detail;return result;}
  function supports(tags,technology){const canonical=v=>normalize(v).replace(/\bhtml5\b/g,'html').replace(/\bcss3\b/g,'css');const t=canonical(technology);return tags.some(tag=>canonical(tag)===t || (['ui','ux'].includes(t)&&canonical(tag).split(' ').includes(t)));}
  const engine = {normalize,route,supports};
  if (typeof module !== 'undefined' && module.exports) module.exports=engine;
  if (!root.document) return;
  const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
  const text=el=>el?.textContent.trim().replace(/\s+/g,' ') || '';
  const english=()=>document.documentElement.lang==='en';
  // Espace insécable devant « : » et « ? » : la ponctuation ne tombe jamais seule à la ligne
  const nbsp=value=>value.replace(/ (?=[:;?!])/g,'\u00a0');
  const tr=(fr,en)=>english()?en:nbsp(fr);
  const labels={automation:['IA & automatisations','AI & automation'],profile:['Faire connaissance','Meet Elijah'],projects:['Voir les projets','Explore projects'],skills:['Compétences & outils','Skills & tools'],availability:['Stage & collaboration','Internship & collaboration'],cv:['Consulter le CV','Read the resume'],contact:['Entrer en contact','Get in touch'],education:['Formation','Education'],certificates:['Certifications','Certificates'],languages:['Langues & niveaux','Languages & proficiency'],services:['Services proposés','Services'],location:['À distance ou à Dakar','Remote or in Dakar'],timing:['Délais','Timelines'],process:['Méthode de travail','Working process'],pricing:['Budget & devis','Budget & quotes'],hobbies:['En dehors du code','Beyond coding']};
  const questions={profile:['Qui est Elijah ?','Who is Elijah?'],projects:['Quels projets a-t-il réalisés ?','What projects has he built?'],skills:['Quelles sont ses compétences ?','What are his skills?'],availability:['Recherche-t-il un stage ?','Is he looking for an internship?']};
  const label=id=>labels[id]?tr(...labels[id]):projectData().find(p=>p.id===id)?.title || id;
  function projectData(){return all('.proj-card').map((el,i)=>{
    const title=text($('h3',el)), slug=normalize(title).replace(/ /g,'-');
    if(!el.id)el.id='portfolio-project-'+slug;
    const aliases=[normalize(title),...(normalize(title).includes('votenow')?['votenow','vote isi']:[]),...(el.dataset.aliases?.split(',')||[])];
    if(normalize(title)==='al hidaya gestion')aliases.push('al hidaya','alhidaya');
    return {id:'project-'+i,title,aliases,description:text($('p:not(.project-role)',el)),role:text($('.project-role',el)),tags:all('.proj-tags span',el).map(text),status:text($('.proj-badge',el)),source:'#'+el.id,url:$('.project-link',el)?.getAttribute('href')};
  });}
  function knowledge(id, tech=[], options={}){
    const source=(href,title)=>({href,title:title||tr('Voir la source','View source')});
    const cv=$('a[href*="cv.pdf/"]')?.getAttribute('href');
    const email=$('#contact a[href^="mailto:"]');
    const contactAction=source(email?.getAttribute('href')||'#contact',tr('Contacter Elijah','Contact Elijah'));
    const cvAction=cv?source(cv,tr('Ouvrir le CV','Open resume')):source('#contact',tr('Demander le CV','Request resume'));
    const base={title:label(id),paragraphs:[],actions:[]};
    const projects=projectData();
    const p=projects.find(p=>p.id===id);
    if(p){
      base.title=p.title;
      base.paragraphs=[p.description,p.role,`${tr('Technologies publiées','Listed technologies')}${tr(' : ',': ')}${p.tags.join(', ')}. ${tr('Statut','Status')}${tr(' : ',': ')}${p.status}.`];
      if(tech.length){const missing=tech.filter(t=>!supports(p.tags,t));
        if(missing.length)base.paragraphs.unshift(tr(`Le portfolio ne confirme pas l’utilisation de ${missing.join(', ')} sur ${p.title}.`, `The portfolio does not confirm the use of ${missing.join(', ')} in ${p.title}.`));}
      if(options.facet==='role')base.paragraphs=[p.role||tr('Le rôle précis n’est pas publié.','The specific role is not published.')];
      else if(options.facet==='status')base.paragraphs=[tr('Statut publié : ','Published status: ')+p.status];
      else if(options.facet==='link')base.paragraphs=[p.url?tr('Voici le lien publié pour ce projet.','Here is the published link for this project.'):tr('Aucune démonstration publique n’est liée à ce projet.','No public demo is linked to this project.')];
      else if(options.facet==='tech')base.paragraphs=base.paragraphs.filter(v=>v.includes(tr('Technologies publiées','Listed technologies'))||v.includes(tr('ne confirme pas','does not confirm')));
      else if(options.followup&&!tech.length)base.paragraphs=[tr('Les détails techniques supplémentaires ne sont pas publiés. Voici la contribution indiquée : ','Further technical details are not published. The listed contribution is: ')+p.role];
      base.actions=[...(p.url?[source(p.url,tr('Voir le projet','Open project'))]:[]),source(p.source,tr('Voir la fiche projet','View project details'))];return base;
    }
    if(options.followup){base.paragraphs=[tr('Je n’ai pas de précisions supplémentaires publiées sur ce sujet. Vous pouvez consulter la rubrique correspondante ou demander à Elijah.','There are no further published details on this topic. You can review the relevant section or ask Elijah.')];base.actions=[source(({profile:'#profil',projects:'#projets',skills:'#savoir-faire',education:'#profil',certificates:'#certifications',languages:'#langues',hobbies:'#offscreen-title'})[id]||'#contact'),contactAction];return base;}
    if(practical.includes(id)){const el=all('.faq-item')[practical.indexOf(id)];if(el){if(!el.id)el.id='portfolio-faq-'+id;base.paragraphs=[...(options.detail==='city'?[text($('#contact [data-i18n="contact.city"]'))]:[]),text($('p',el))];base.actions=[source('#'+el.id),contactAction];}return base;}
    switch(id){
      case 'automation':base.title=tr('IA & automatisations','AI & automation');base.paragraphs=[tr('Elijah combine développement, outils IA et automatisations : cadrer le besoin, connecter les outils et vérifier le résultat. Il utilise également Docker pour ses environnements conteneurisés.','Elijah combines development, AI tools and automation: defining needs, connecting tools and checking results. He also uses Docker for containerized environments.'),tr('Ce guide fonctionne localement avec les informations publiées ; il ne fait pas appel à un modèle génératif.','This guide uses published information locally; it does not call a generative model.')];base.actions=[source('#orchestration',tr('Découvrir sa démarche','Explore his approach')),contactAction];break;
      case 'profile':base.paragraphs=[...all('.role-row').map(el=>['h3','.where','.when'].map(s=>text($(s,el))).join(' — ')),...all('#profil p[data-i18n]').slice(0,2).map(text)];base.actions=[source('#parcours'),cvAction];break;
      case 'skills':{
        const tags=all('.sf-hard-tags > *').map(text);
        const missing=tech.filter(t=>!tags.some(tag=>normalize(tag).split(' ').includes(t)));
        base.paragraphs=[tags.join(' · '),tr('Savoir-être : ','People skills: ')+all('.sf-soft-tags > *').map(text).join(', ')];
        if(missing.length)base.paragraphs.unshift(tr(`Aucun niveau de maîtrise de ${missing.join(', ')} n’est précisé dans le portfolio.`, `The portfolio does not specify a proficiency level in ${missing.join(', ')}.`));
        base.actions=[source('#savoir-faire'),source('#projets',tr('Voir les projets associés','Explore project evidence'))];break;}
      case 'projects':{
        const matched=tech.length?projects.filter(p=>tech.every(t=>supports(p.tags,t))):projects;
        base.paragraphs=matched.slice(0,3).map(p=>`${p.title} — ${p.description} (${p.tags.join(', ')})`);
        if(matched.length&&options.detail==='count')base.paragraphs.unshift(`${tr('Projets présentés','Projects shown')}${tech.length?` (${tech.join(', ')})`:''}${tr(' : ',': ')}${matched.length}`);
        if(!matched.length)base.paragraphs=[tr(`Aucun projet publié ne mentionne ${tech.join(', ')} dans ses technologies. Cela ne permet pas de conclure à son niveau de maîtrise.`,`No published project lists ${tech.join(', ')} among its technologies. This does not establish his proficiency level.`)];
        base.actions=matched.slice(0,3).map(p=>source(p.url||p.source,p.title));base.actions.push(source('#projets',tr('Tous les projets','All projects')));break;}
      case 'availability':base.paragraphs=[text($('#contact [data-i18n="contact.lede"]')),tr('Date de début et durée à confirmer directement avec Elijah.','Confirm the start date and duration directly with Elijah.')];base.actions=[contactAction,cvAction];break;
      case 'cv':base.paragraphs=[tr('Consultez le CV pour retrouver son parcours et ses compétences.','Read the resume for his background and skills.')];base.actions=[cvAction,contactAction];break;
      case 'contact':base.paragraphs=[text(email),text($('#contact .facts a[href^="tel:"]')),text($('#contact [data-i18n="contact.city"]'))];base.actions=[contactAction,source('#contact',tr('Toutes les coordonnées','All contact details'))];break;
      case 'education':base.paragraphs=[text($('#profil [data-i18n="profile.p1"]'))];base.actions=[source('#profil'),source('#certifications',tr('Voir les certifications','View certificates'))];break;
      case 'certificates':base.paragraphs=all('.cert-row').slice(0,4).map(el=>['.name','.issuer','.year'].map(s=>text($(s,el))).filter(Boolean).join(' — '));base.actions=[source('#certifications',tr('Toutes les certifications','All certificates'))];break;
      case 'languages':base.paragraphs=all('.lang-row').map(el=>text($('.name',el))+' — '+text($('.lvl',el)));base.actions=[source('#langues')];break;
      case 'hobbies':base.paragraphs=all('[data-i18n^="life."][data-i18n$=".text"]').map(text).slice(0,3);base.actions=[source('#offscreen-title')];break;
      default:base.title=tr('Bienvenue','Welcome');base.paragraphs=[tr('Je vous aide à explorer le portfolio : projets, compétences, parcours et collaboration. Choisissez un sujet ou posez votre question.','I can help you explore the portfolio: projects, skills, background and collaboration. Choose a topic or ask a question.')];
    }return base;
  }
  const make=(tag,className,value)=>{const el=document.createElement(tag);if(className)el.className=className;if(value!==undefined)el.textContent=value;if(tag==='button')el.type='button';return el;};
  const dialog=make('dialog');dialog.id='portfolio-chat';dialog.setAttribute('aria-labelledby','chat-title');document.body.append(dialog);
  let history=[],previous=null,opener=null;
  function open(){opener=document.activeElement;if(!dialog.open)dialog.showModal();document.body.classList.add('dialog-open');if(innerWidth>700)$('#chat-input',dialog).focus();else $('.chat-scroll',dialog).focus({preventScroll:true});}
  all('[data-open-guide]').forEach(button=>{button.hidden=false;button.setAttribute('aria-haspopup','dialog');button.addEventListener('click',open);});
  dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');(opener?.offsetParent===null?$('.kira-body'):opener)?.focus({preventScroll:true});opener=null;});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();});
  function navigate(event,href){if(!href.startsWith('#'))return;const target=document.getElementById(href.slice(1));if(!target)return;event.preventDefault();opener=null;dialog.close();if(target.classList.contains('proj-card'))document.dispatchEvent(new CustomEvent('portfolio-show-project',{detail:{id:target.id}}));let el=target;while(el){if(el.tagName==='DETAILS')el.open=true;el=el.parentElement;}target.classList.add('is-visible');target.closest('.reveal')?.classList.add('is-visible');target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});historyReplace(href);}
  function historyReplace(href){try{root.history.replaceState(null,'',href);}catch{/* file preview still supports navigation */}}
  const labelForQuestion=id=>questions[id]?tr(...questions[id]):label(id);
  function topicButton(id){const button=make('button','',label(id));button.onclick=()=>ask(labelForQuestion(id),id);return button;}
  // Le numéro reste un texte simple pour la copie, mais il s’appelle d’un toucher
  function paragraph(value){
    const tel=$('#contact .facts a[href^="tel:"]');
    if(!tel||value!==text(tel))return make('p','',value);
    const p=make('p'),a=make('a','',value);a.href=tel.getAttribute('href');a.setAttribute('aria-label',tr('Appeler le ','Call ')+value);p.append(a);return p;
  }
  function renderReply(item){
    const reply=make('article','chat-message assistant');
    reply.append(make('span','sr-only','Kira'));
    const results=item.result.ids.length?item.result.ids.map(id=>knowledge(id,item.result.tech,item.result)):[{title:tr('Une précision nécessaire','More information needed'),paragraphs:[tr('Cette information n’est pas précisée dans le portfolio. Elijah pourra vous répondre directement. Vous pouvez aussi explorer les sujets proposés.','This information is not specified in the portfolio. Elijah can answer you directly, or you can explore the suggested topics.')],actions:[{href:$('#contact a[href^="mailto:"]')?.getAttribute('href')||'#contact',title:tr('Contacter Elijah','Contact Elijah')}]}];
    if(!english())results.forEach(r=>{r.title=nbsp(r.title);r.paragraphs=r.paragraphs.filter(Boolean).map(nbsp);});
    results.forEach(result=>{
      reply.append(make('h3','',result.title),...result.paragraphs.filter(Boolean).map(paragraph));
      const links=make('div','chat-sources');
      result.actions.forEach(action=>{const a=make('a','',action.title);a.href=action.href;if(action.href.startsWith('#'))a.onclick=e=>navigate(e,action.href);else if(!action.href.startsWith('mailto:')){a.target='_blank';a.rel='noopener';a.textContent+=' ↗';}links.append(a);});
      reply.append(links);
    });
    const copy=make('button','chat-copy',tr('Copier la réponse','Copy answer'));
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(results.map(r=>r.title+'\n'+r.paragraphs.join('\n')).join('\n\n'));copy.textContent=tr('Copié ✓','Copied ✓');}catch{copy.textContent=tr('Copie indisponible','Copy unavailable');}};
    reply.append(copy);return reply;
  }
  function renderConversation(){
    const log=$('.chat-messages',dialog);log.replaceChildren();
    $('.chat-welcome',dialog).hidden=history.length>0;$('.chat-reset',dialog).hidden=!history.length;
    history.forEach(item=>{const el=make('article','chat-message user');el.append(make('span','sr-only',tr('Vous','You')),make('p','',item.selected?labelForQuestion(item.selected):item.question));log.append(el,renderReply(item));});
    const ids=previous?.ids||[];
    const next=ids.includes('skills')?['projects','cv','contact']:ids.some(id=>id.startsWith('project-'))||ids.includes('projects')?['skills','cv','contact']:ids.includes('availability')?['cv','projects','contact']:['projects','skills','contact'];
    $('.chat-followups',dialog).replaceChildren(...(history.length?next.filter(id=>!ids.includes(id)).map(topicButton):[]));
  }
  function ask(question,selected){
    const q=question.trim();if(!q)return;
    const result=selected?{ids:[selected],tech:[]}:route(q,previous,projectData());
    history.push({question:q,selected,result});previous=result.ids.length&&result.ids[0]!=='greeting'?result:null;
    const input=$('#chat-input',dialog);input.value='';input.oninput();renderConversation();
    const reply=$('.chat-messages',dialog).lastElementChild,mine=reply.previousElementSibling;
    const calm=document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!calm){
      // Court temps de réponse visible, puis la réponse glisse à sa place
      const dots=make('div','chat-message assistant typing new');dots.setAttribute('aria-hidden','true');dots.append(make('i'),make('i'),make('i'));
      mine.classList.add('new');reply.replaceWith(dots);
      setTimeout(()=>{if(!dots.isConnected)return;reply.classList.add('new');dots.replaceWith(reply);mine.scrollIntoView({block:'start',behavior:'smooth'});},520);
    }
    mine.scrollIntoView({block:'start',behavior:calm?'instant':'smooth'});
    if(innerWidth>700)input.focus();else $('.chat-scroll',dialog).focus({preventScroll:true});
  }
  function render(){
    dialog.innerHTML=`<header class="chat-head">${$('.kira-body .kira-art')?.outerHTML||''}<div><strong id="chat-title">Kira</strong><small>${tr('Guide du portfolio','Portfolio guide')}</small></div><button class="chat-reset" type="button" hidden aria-label="${tr('Recommencer','Start over')}" title="${tr('Recommencer','Start over')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/></svg></button><button class="chat-close" type="button" aria-label="${tr('Fermer','Close')}" title="${tr('Fermer','Close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
      <div class="chat-scroll" tabindex="-1"><div class="chat-welcome"><h2>${tr('Bonjour, moi c’est Kira','Hi, I’m Kira')}</h2><p>${tr('Je connais ce portfolio par cœur. Par où commence-t-on ?','I know this portfolio inside out. Where shall we start?')}</p><div class="chat-main"></div><details class="chat-more"><summary>${tr('Tous les sujets et projets','All topics and projects')}</summary><h3>${tr('Sujets','Topics')}</h3><div class="chat-topics"></div><h3>${tr('Projets','Projects')}</h3><div class="chat-topics chat-projects"></div></details></div><div class="chat-messages" role="log" aria-live="polite" aria-label="Conversation"></div></div>
      <div class="chat-compose"><div class="chat-followups"></div><form><label class="sr-only" for="chat-input">${tr('Votre question sur Elijah','Your question about Elijah')}</label><textarea id="chat-input" rows="1" maxlength="1200" placeholder="${tr('Votre question…','Your question…')}"></textarea><button class="chat-send" type="submit" disabled aria-label="${tr('Envoyer','Send')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></button></form><p>${tr('Réponses prédéfinies, tirées du portfolio.','Predefined answers, taken from the portfolio.')}</p></div>`;
    $('.chat-main',dialog).append(...['profile','projects','automation','availability'].map(topicButton));
    $('.chat-topics',dialog).append(...['skills','cv','contact','education','certificates','languages','services','location','timing','process','pricing','hobbies'].map(topicButton));
    $('.chat-projects',dialog).append(...projectData().map(p=>topicButton(p.id)));
    const input=$('#chat-input',dialog),form=$('form',dialog);
    input.oninput=()=>{$('[type=submit]',form).disabled=!input.value.trim();input.style.height='auto';input.style.height=Math.min(input.scrollHeight+2,130)+'px';};
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit();}};
    form.onsubmit=e=>{e.preventDefault();ask(input.value);};
    $('.chat-close',dialog).onclick=()=>dialog.close();
    $('.chat-reset',dialog).onclick=()=>{history=[];previous=null;renderConversation();input.focus();};
    renderConversation();
  }
  render();document.addEventListener('portfolio-language',render);
  if(new URLSearchParams(location.search).get('assistant')==='1')open();
})(typeof window!=='undefined'?window:globalThis);
