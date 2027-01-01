// Canonical identity and readable content for the static Vercel build.
export const site = 'https://driftbay.vercel.app';
export const developer = 'Amarambedu Santhosh';
export const credit = 'Created and Developed by ' + developer;
export const gameDescription = 'Drift Bay is a browser-based endless arcade game where you pilot a tugboat through a three-lane bay, dodge hazards, collect stars and chase a personal best.';
export const routes = [
 { path: '/', label: 'Play Drift Bay', title: 'Drift Bay – Play Online | Official Game',
   description: 'Play Drift Bay, the official online tugboat arcade game by Amarambedu Santhosh. Dodge rocks and waves, collect stars and beat your personal best.' },
 { path: '/about', label: 'About', title: 'About Drift Bay | Official Game',
   description: 'Discover Drift Bay, the browser-based tugboat arcade game created and developed by Amarambedu Santhosh.' },
 { path: '/developer', label: 'Developer', title: 'Amarambedu Santhosh | Drift Bay Developer',
   description: 'Meet Amarambedu Santhosh, the creator and developer of Drift Bay, and discover the official game website.' },
 { path: '/how-to-play', label: 'How to play', title: 'How to Play Drift Bay | Controls and Tips',
   description: 'Learn how to play Drift Bay on mobile and desktop, steer your tugboat, jump obstacles, use a shield and score points.' },
 { path: '/faq', label: 'FAQ', title: 'Drift Bay FAQ | Game and Developer',
   description: 'Find answers about Drift Bay, who developed and created it, how to play, and how its leaderboard works.' }
];
export const questions = [
 ['Who developed Drift Bay?', 'Drift Bay was developed by Amarambedu Santhosh.'],
 ['Who created Drift Bay?', 'Amarambedu Santhosh is the creator of Drift Bay.'],
 ['What is Drift Bay?', gameDescription],
 ['How to play Drift Bay?', 'Open the official game and choose Play Bay Rush. Enter a nickname or play as a guest. Swipe left or right to change lanes, up to jump and down to activate the shield. On desktop, use the arrow keys or WASD. Collect stars and avoid unshielded collisions.'],
 ['Can I play on a phone?', 'Yes. Drift Bay supports touch controls in a compatible mobile browser as well as keyboard controls on desktop.'],
 ['How does the leaderboard work?', 'Named players can submit server-verified best scores to the online leaderboard when ranking services are available. Guest scores are for the current run only.'],
 ['Do I have more than one life?', 'No. Each run has one life. The first unshielded collision ends the run.']
];
export const url = path => site + path;
export const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const e = escapeHtml;
const ref = id => ({'@id':id});
const ids = {game: url('/#game'), website: url('/#website'), person: url('/developer#person')};
export function structuredData(route) {
 const pageUrl=url(route.path);
 const page = {
  '@type':route.path==='/faq'?'FAQPage':'WebPage', '@id':pageUrl+'#webpage',
  url:pageUrl, name:route.title, description:route.description,
  isPartOf:ref(ids.website), inLanguage:'en',
  ...(route.path==='/faq'?{mainEntity:questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}:
   {mainEntity:ref(route.path==='/developer'?ids.person:ids.game)})
 };
 return {'@context':'https://schema.org','@graph':[
  {'@type':'VideoGame','@id':ids.game,name:'Drift Bay',url:url('/'),description:gameDescription,
   creator:ref(ids.person),author:ref(ids.person),image:url('/social-preview.jpg'),
   gamePlatform:'Web browser',genre:'Arcade',playMode:'https://schema.org/SinglePlayer',
   applicationCategory:'GameApplication',isAccessibleForFree:true,inLanguage:'en'},
  {'@type':'WebSite','@id':ids.website,name:'Drift Bay',url:url('/'),
   creator:ref(ids.person),author:ref(ids.person),inLanguage:'en'},
  {'@type':'Person','@id':ids.person,name:developer,url:url('/developer')},
  page
 ]};
}
export function metadata(route, verification='') {
 const absolute=url(route.path), image=url('/social-preview.jpg');
 // The verification token is optional; escape it like any other attribute value.
 const tags=[
  '<title>'+e(route.title)+'</title>',
  '<meta name="description" content="'+e(route.description)+'">',
  '<meta name="author" content="'+e(developer)+'">',
  '<meta name="robots" content="index, follow, max-image-preview:large">',
  '<link rel="canonical" href="'+absolute+'">',
  '<link rel="icon" href="/favicon.ico" sizes="48x48">',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">',
  '<meta property="og:type" content="website">',
  '<meta property="og:site_name" content="Drift Bay">',
  '<meta property="og:title" content="'+e(route.title)+'">',
  '<meta property="og:description" content="'+e(route.description)+'">',
  '<meta property="og:url" content="'+absolute+'">',
  '<meta property="og:locale" content="en_US">',
  '<meta property="og:image" content="'+image+'">',
  '<meta property="og:image:type" content="image/jpeg">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta property="og:image:alt" content="Drift Bay game title and a tugboat in a mountain bay">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<meta name="twitter:title" content="'+e(route.title)+'">',
  '<meta name="twitter:description" content="'+e(route.description)+'">',
  '<meta name="twitter:image" content="'+image+'">',
  '<meta name="twitter:image:alt" content="Drift Bay game title and a tugboat in a mountain bay">',
  ...(verification.trim()?['<meta name="google-site-verification" content="'+e(verification.trim())+'">']:[]),
  '<script type="application/ld+json">'+JSON.stringify(structuredData(route)).replaceAll('<','\\u003c')+'</script>'
 ];
 return tags.join('\n');
}
const documents = {
 '/about':{
  heading:'About Drift Bay',
  body:`<p>${e(gameDescription)}</p>
<h2>Explore Bay Rush</h2>
<p>Navigate rocks, breaking waves, striped barriers, sharks and bends on an endless course that gets faster as you progress. Follow star trails, build your multiplier and clear hazards to improve your score.</p>
<h2>Play your way</h2>
<p>Use touch swipes or keyboard controls. Play as a guest for a casual run, or choose a nickname to enter verified scores on the global leaderboard when it is available. Drift Bay runs directly in a compatible web browser.</p>
<p><a href="/how-to-play">See all controls and gameplay tips</a>.</p>
<h2>Who made the game?</h2>
<p>Drift Bay was created and developed by <a href="/developer">${e(developer)}</a>.</p>`
 },
 '/developer':{
  heading:'Amarambedu Santhosh',
  body:`<p><strong>Creator and developer of Drift Bay</strong></p>
<p>Drift Bay is an online tugboat arcade game created and developed by Amarambedu Santhosh.</p>
<h2>About the project</h2>
<p>The game combines a three-lane arcade course, responsive touch and keyboard controls, a rendered mountain bay and a score-based challenge. Its official website is <a href="${site}/">driftbay.vercel.app</a>.</p>
<p>Learn more <a href="/about">about Drift Bay</a> or visit the <a href="/how-to-play">gameplay guide</a>.</p>`
 },
 '/how-to-play':{
  heading:'How to play Drift Bay',
  body:`<p>Open the game, choose <strong>Play Bay Rush</strong>, then enter a nickname or select <strong>Play as guest</strong>. Steer your tugboat through the three lanes, collect stars and stay alive as long as possible.</p>
<h2>Controls</h2>
<table><thead><tr><th scope="col">Action</th><th scope="col">Mobile</th><th scope="col">Desktop</th></tr></thead><tbody>
<tr><th scope="row">Steer left / right</th><td>Swipe left / right</td><td>← / → or A / D</td></tr>
<tr><th scope="row">Jump</th><td>Swipe up</td><td>↑ or W</td></tr>
<tr><th scope="row">Shield</th><td>Swipe down or tap the shield button</td><td>↓ or S</td></tr>
</tbody></table>
<p>On touchscreens, you can also tap the left or right side of the game to steer, or the center to jump. Use the pause button to take a break; on desktop, press Escape, P or Space during a run.</p>
<h2>How to survive and score</h2>
<ul><li>Follow stars and steer around rocks. Swipe twice when you need to cross two lanes.</li><li>Jump over striped barriers and breaking waves; dodge sharks or time a jump near its peak.</li><li>Use your shield strategically. It lasts 2.4 seconds and has a 10-second cooldown.</li><li>Each eight stars without a hit increases the score multiplier up to ×5. Magnets attract stars for seven seconds.</li><li>Center the boat in the open lane at bends and watch the star path as steering hints become less specific later in the run.</li></ul>
<p>One unshielded collision ends the run. Try again to beat your best score.</p>`
 },
 '/faq':{
  heading:'Drift Bay FAQ',
  body:questions.map(([question,answer])=>'<section><h2>'+e(question)+'</h2><p>'+e(answer)+'</p></section>').join('\n')
 }
};
export function renderPage(route, verification) {
 const {heading,body}=documents[route.path];
 const links=routes.map(r=>'<a href="'+r.path+'"'+(r.path===route.path?' aria-current="page"':'')+'>'+e(r.label)+'</a>').join('');
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#103e58">
${metadata(route,verification)}
<link rel="stylesheet" href="/seo.css">
</head>
<body>
<header class="site-header"><a class="wordmark" href="/">Drift Bay</a><nav aria-label="Site navigation">${links}</nav></header>
<main id="content"><h1>${e(heading)}</h1>${body}<p class="action"><a class="play" href="/">Play Drift Bay</a></p></main>
<footer><p>${e(credit)}</p><p>Maara Studios</p></footer>
</body>
</html>
`;
}
export function sitemap() {
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  routes.map(r=>'  <url><loc>'+url(r.path)+'</loc></url>').join('\n')+'\n</urlset>\n';
}
export const robots = 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+url('/sitemap.xml')+'\n';
