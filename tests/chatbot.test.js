'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {route,normalize}=require('../chatbot.js');
const projects=[
  {id:'project-0',aliases:['sama cv']},
  {id:'project-1',aliases:['votenow isi','votenow','vote isi']},
  {id:'project-2',aliases:['al hidaya gestion','al hidaya','alhidaya']}
];
const match=(q,previous)=>route(q,previous,projects);
test('AI and automation questions resolve to the dedicated topic',()=>{
  assert.deepEqual(match('Tu fais des automatisations ?').ids,['automation']);
  assert.deepEqual(match('Comment utilises-tu l’IA ?').ids,['automation']);
  assert.deepEqual(match('AI automation').ids,['automation']);
});
test('short words: CV is actionable, UI/UX are recognised technologies',()=>{
  assert.deepEqual(match('CV ?').ids,['cv']);
  assert.deepEqual(match('UI / UX').tech,['ui','ux']);
});
test('accents, punctuation and plural alternatives route consistently',()=>{
  assert.deepEqual(match('Quelles compétences ?').ids,['skills']);
  assert.deepEqual(match('Une compétence ?').ids,['skills']);
  assert.deepEqual(match('Certificats et attestations').ids,['certificates']);
  assert.equal(normalize('Télécharger !'),'telecharger');
});
test('specific projects take precedence over broad words including CV',()=>{
  assert.deepEqual(match('Parle-moi de Sama CV').ids,['project-0']);
  assert.deepEqual(match('VoteNow utilise React ?'),{ids:['project-1'],tech:['react']});
});
test('explicit new subject supersedes previous topic',()=>{
  const previous=match('Sama CV');
  assert.deepEqual(match('Et ses compétences ?',previous).ids,['skills']);
  assert.deepEqual(match('Et son CV ?',previous).ids,['cv']);
  assert.deepEqual(match('And availability?',previous).ids,['availability']);
});
test('followups retain project while unsupported technology remains explicit',()=>{
  const previous=match('VoteNow');
  assert.equal(match('En savoir plus',previous).followup,true);
  assert.deepEqual(match('Et avec React ?',previous),{ids:['project-1'],tech:['react']});
  assert.deepEqual(match('Son rôle ?',previous).ids,['project-1']);
});
test('technology-filtered project query does not silently become generic skills',()=>{
  assert.deepEqual(match('Quels projets utilisent Python ?'),{ids:['projects'],tech:['python']});
  assert.deepEqual(match('Quels projets utilisent Django et Render ?'),{ids:['projects'],tech:['django','render']});
});

test('the live Al Hidaya project is recognised by its common names',()=>{
  assert.deepEqual(match('Parle-moi de Al Hidaya').ids,['project-2']);
  assert.deepEqual(match('Alhidaya utilise Django ?'),{ids:['project-2'],tech:['django']});
});
test('French and English topics, unknowns and salutations',()=>{
  for(const q of ['Quelles langues ?','English level?'])assert.equal(match(q).ids[0],'languages');
  assert.equal(match('How much does it cost?').ids[0],'pricing');
  assert.deepEqual(match('Quel est son plat préféré ?').ids,[]);
  assert.deepEqual(match('Plus de détails').ids,[]);
  assert.deepEqual(match('Bonjour').ids,['greeting']);
});
test('project facets support natural followups without sticky facets',()=>{
  const previous=match('VoteNow');
  const role=match('Et son rôle dessus ?',previous);
  assert.equal(role.facet,'role');
  assert.deepEqual(role.ids,['project-1']);
  assert.equal(match('Et le lien ?',previous).facet,'link');
  assert.equal(match('Son statut ?',previous).facet,'status');
  assert.equal(match('Plus de détails',role).facet,undefined);
});
test('technology canonicalisation matches published aliases only',()=>{
  const {supports}=require('../chatbot.js');
  assert.equal(supports(['UI/UX'],'ui'),true);
  assert.equal(supports(['UI/UX'],'ux'),true);
  assert.equal(supports(['HTML'],'html5'),true);
  assert.equal(supports(['CSS3'],'css'),true);
  assert.equal(supports(['PDF.js'],'pdf js'),true);
  assert.equal(supports(['JavaScript'],'java'),false);
  assert.equal(supports(['HTML5','JavaScript'],'react'),false);
});
test('technology levels and missing infrastructure never become language answers',()=>{
  assert.deepEqual(match('Niveau Laravel ?').ids,['skills']);
  assert.deepEqual(match('Sama CV utilise Supabase ?').tech,['supabase']);
  assert.deepEqual(match('Sama CV utilise PDF.js ?').tech,['pdf js']);
  assert.deepEqual(match('Est-il disponible en octobre ?').ids,['availability']);
});
test('project stack followup differs from broad skills subject change',()=>{
  const previous=match('VoteNow');
  assert.equal(match('Et sa stack ?',previous).facet,'tech');
  assert.deepEqual(match('Et sa stack ?',previous).ids,['project-1']);
  assert.deepEqual(match('Et ses compétences ?',previous).ids,['skills']);
  assert.deepEqual(match('Quelles technologies maîtrise Elijah ?',previous).ids,['skills']);
  assert.deepEqual(match('What technologies does Elijah know?',previous).ids,['skills']);
});
test('TechLab responsibility is answered from the profile',()=>{
  assert.deepEqual(match('C’est quoi ton rôle à TechLab ?').ids,['profile']);
  assert.deepEqual(match('Tu fais du mentorat ?').ids,['profile']);
});
test('the five FAQ questions lead to their own answer in French and English',()=>{
  const faq={
    services:['Quels types de projets peux-tu prendre en charge ?','What types of projects can you handle?'],
    location:['Travailles-tu à distance ou uniquement à Dakar ?','Do you work remotely or only in Dakar?','Do you work remotely?'],
    timing:['Quels sont tes délais habituels ?','What are your usual timelines?'],
    process:['Comment se déroule un projet avec toi ?','How does a project with you work?','How do you work?'],
    pricing:['Quels sont tes tarifs ?','What are your rates?','How much do you charge?','What is your hourly rate?','Rates?']
  };
  for(const [id,list] of Object.entries(faq))for(const q of list)assert.deepEqual(match(q).ids,[id],q);
});
test('"rate" outside pricing does not trigger the pricing answer',()=>{
  for(const q of ['What is your success rate?','Rate his skills','What are the error rates?','Quels projets peux-tu prendre en charge ?'])assert.ok(!match(q).ids.includes('pricing'),q);
  assert.deepEqual(match('What projects has he built?').ids,['projects']);
  assert.deepEqual(match('Quels types de projets as-tu réalisés ?').ids,['projects']);
  assert.deepEqual(match('Tes projets et tes tarifs ?').ids,['pricing','projects']);
});
test('simple recruiter questions reach the topic that holds the answer',()=>{
  const topics={
    contact:['What is his phone number?','Phone','Ton numéro ?','Tu as WhatsApp ?','Can I call you?'],
    location:['Où habites-tu ?','Où es-tu ?','Il vit où en ce moment ?','Where is he based?','Quelle ville ?','What city does he live in?','Where do you work?'],
    education:['Où étudie-t-il ?','What did he study?','Is he a student?'],
    pricing:['How much?','How much for a website?','Combien ça coûte ?'],
    timing:['Combien de temps pour un site ?','En combien de jours fais-tu un site ?'],
    availability:['Is he looking for a job?','Quand peux-tu commencer ?','Tu cherches un temps plein ?'],
    services:['Can you build me a website?','J’ai besoin d’un site'],
    skills:['Tes points forts ?','What programming languages do you know?'],
    hobbies:['What do you do in your free time?'],
    process:['On peut travailler ensemble ?'],
    profile:['What does he do?','What is your job?'],
    languages:['Tu parles arabe ?'],
    projects:['Montre tes travaux'],
    greeting:['Salut, ça va ?','Hey']
  };
  for(const [id,list] of Object.entries(topics))for(const q of list)assert.equal(match(q).ids[0],id,q);
  assert.deepEqual(match('Do you use Postgres?'),{ids:['skills'],tech:['postgresql']});
});
test('counting projects is not a pricing question and asks for the number',()=>{
  for(const q of ['Combien de projets as-tu ?','How many projects do you have?','Nombre de projets'])assert.deepEqual(match(q),{ids:['projects'],tech:[],detail:'count'},q);
  assert.deepEqual(match('Combien de projets Python ?'),{ids:['projects'],tech:['python'],detail:'count'});
  assert.equal(match('Quels projets ?',match('Combien de projets ?')).detail,undefined);
  assert.equal(match('Where do you live?').detail,'city');
  assert.equal(match('Do you work remotely?').detail,undefined);
});
test('ambiguous words do not trigger a wrong topic',()=>{
  for(const q of ['C’est toi le numéro 1 à Dakar ?','What is your success rate?','How many clients have you had?','Combien de clients as-tu eus ?','How old is he?','Quel est son salaire à TechLab ?','Combien gagnes-tu ?','How much does he earn?','Can you recommend a restaurant in Dakar?','How much do you sleep?'])assert.deepEqual(match(q).ids,[],q);
  for(const q of ['Do you have a phone app project?','Un projet d’application pour téléphone ?','Does the site work on a phone?','As-tu déjà fait un tel projet ?','As-tu un projet sur le temps réel ?'])assert.deepEqual(match(q).ids,['projects'],q);
});
test('only the current place is answered, never birth, origin, travel or objects',()=>{
  for(const q of ['Où est-il né ?','Est-il né à Dakar ?','Where is he from?','What country was he born in?','Où as-tu grandi ?','Quel pays as-tu visité ?','Où est-ce que tu as appris à coder ?','Où est le code source ?','Il vit de quoi ?','Tu vis seul ?','Where is he going on holiday?'])assert.deepEqual(match(q).ids,[],q);
});
test('requests outside the portfolio stay unanswered',()=>{
  for(const q of ['Can he repair my car?','Can you make coffee?','Peux-tu faire mes devoirs ?','Can you hack a phone?','What is your client’s phone number?','Does he speak at conferences?','Did he vote for the president?','How fast can he run?'])assert.deepEqual(match(q).ids,[],q);
});
test('followups after a project stay on it, whatever the wording',()=>{
  const previous=match('VoteNow');
  for(const [q,facet] of [['Où est la démo ?','link'],['Link to the app?','link'],['Phone app link?','link'],['status of the app','status'],['Tu as fait quoi, quel rôle ?','role'],['Tu as créé quoi, ta contribution ?','role'],['Plus de détails sur ce que tu as créé'],['Explain how it is made']]){
    const result=match(q,previous);
    assert.deepEqual(result.ids,['project-1'],q);assert.equal(result.followup,true,q);assert.equal(result.facet,facet,q);
  }
});
test('the city is added only when the question is about where Elijah is',()=>{
  for(const q of ['Where is he based?','Where’s Elijah based?','Is he based in Dakar?','Où est basé Elijah ?','Tu habites à Dakar ?','Tu habites Dakar ?','What is his location?'])assert.equal(match(q).detail,'city',q);
  for(const q of ['Une mission à Dakar ?','Je cherche un développeur à Dakar pour mon entreprise']){const result=match(q);assert.deepEqual(result.ids,['location'],q);assert.equal(result.detail,undefined,q);}
});
test('the place of a relative, a company or a thing is not Elijah’s',()=>{
  for(const q of ['Où habite ta mère ?','Is his family based in France?','Where is the company based?','Il habite toujours chez ses parents ?','What is the location of the database?','Ta sœur est à Dakar ?'])assert.deepEqual(match(q).ids,[],q);
  assert.deepEqual(match('Where is it based?',match('VoteNow')).ids,[]);
});
test('the number of projects answers only a count of projects',()=>{
  for(const q of ['How many hours a week does he work?','How many people does he work with?','How many people work on your projects?'])assert.equal(match(q).detail,undefined,q);
  for(const q of ['How many React projects?','Combien as-tu de projets ?','Combien de sites as-tu créés ?','How many apps has he built?'])assert.equal(match(q).detail,'count',q);
  for(const q of ['Has he created a company?','As-tu créé une entreprise ?'])assert.deepEqual(match(q).ids,[],q);
});
