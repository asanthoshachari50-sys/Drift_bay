# Drift Bay · Maara Studios

### Bay Rush

Choose Play Bay Rush for an endless three-lane course. Swipe left or right to change lanes, up to jump striped barriers and breaking waves, and down to trigger a 2.4-second shield with a 10-second cooldown. Arrow keys and WASD work too. Tap the sides to steer or the center to jump.

Follow the stars around rocks. Each eight stars without a hit raises the multiplier up to ×5. Magnets attract stars for seven seconds. Each run has one life. The first unshielded collision ends it.

### Shark Inlet

Look for foam rings and listen for the splash. Follow the star path to dodge a shark, or time a jump to pass over it near the top of your arc for 200 points. Rocks still require a lane change. Yellow chevrons mark paired bends. Two arrows mean two swipes. Center the boat in the open lane at a bend for 75 points.

The course gets faster after the opening stretch. At 420 m, steering hints become less specific; at 840 m, early hints disappear. Wild Waters, Tempest and Extreme labels mark escalating challenge. Visual S-bends, peripheral storm rain and speed streaks intensify the experience without altering verified scoring physics. Distant sharks use fin-and-wake silhouettes to reduce rendering work, with full 3D meshes nearby. Reduced-motion disables the additional effects. Shark encounters and bends have extra space for landing and changing lanes. The server replays the same seeded course at 60 simulation steps per second.

### Player profiles

Select Play Bay Rush, enter a nickname and select Play, or choose Play as guest. No saved player shortcuts appear. Open the separate trophy button to view standings. Higher personal bests rank first; tied scores share a rank. Guest points are displayed for the current run only, never written to storage or submitted. Legacy guest score keys are removed on load. Named local profile data remains on the device; only server-verified scores enter the global leaderboard.

## Vercel: global leaderboard

1. Connect this repository to the existing Vercel project and use the root directory, Other framework, and the repository's `vercel.json` build configuration.
2. By default the Vercel functions forward validated requests to the public Drift Bay scoring service at https://drift-bay.fernyartichoke16.chatgpt.site. No additional database is required. To use a separate PostgreSQL leaderboard instead, set BAY_BOARD=postgres and supply a pooled DATABASE_URL in production. That option maintains an independent list of scores. Switching providers does not migrate existing scores.
3. Redeploy the production branch. Open `/api/board` and confirm it returns JSON with `rows`, then finish a named run and check the board in a second browser or incognito window. Play as guest and confirm no additional row or guest local storage key appears.

The board is public and refreshes after a verified run, when opened, and every 15 seconds while visible. Named play requires a successful ranked start on Vercel. The results screen waits for score verification, displays the global rank and verified best, and offers a direct View leaderboard button. If the database is unavailable, ranked play reports the error rather than silently treating a named run as ranked. Named profiles use a random, secure, HttpOnly browser cookie, not a login; a nickname is claimed by the first verified run and cannot be recovered on another browser if the cookie is lost. Five ranked names per browser. No cookie is issued by the public board endpoint; guest gameplay never calls ranked start or finish. Named runs that cannot be verified stay unranked. Do not treat replay verification as complete bot protection. Use provider-side abuse controls before large public launches.

### Shared rankings on Sites

The Sites hosted edition shows the top 100 verified personal bests publicly. No sign-in is required. A random browser key identifies named players on this site. The first verified run claims a nickname for that browser and site. Up to five nicknames can rank per browser key. Changing devices, domains or clearing browser data can prevent reclaiming your nickname. Only nicknames, points and ranks are returned by the standings endpoint. Existing browser scores never enter the shared board.

The server issues a single-use run ID with a course seed and calculates scores from timed inputs using the same 60 Hz simulation as the game. Starting another ranked run replaces the previous ticket for that browser. Ranked runs allow 15 minutes of simulation, 30 minutes including pauses, 6,000 controls and 20 inputs per second. Failed checks and offline runs remain local. Replay verification cannot rule out automation.

Run `node build.mjs && node test.mjs` on Node 24. The Worker requires a D1 binding named DB with the schema from drizzle/0000_board.sql and the trusted Sites identity gateway. Never trust user-supplied identity headers on a standalone host.

Later sections bring faster speeds, tighter spacing and less predictable barriers. Three consecutive green gates give a short tailwind.

Watch for diagonal star trails as you pick up speed. Swipe twice to cross from one outside lane to the other. A jump earns 50 points, or 150 if you reach the peak over the obstacle. Clear a 210 m channel without contact for another 250 points. A shield protects your boat but a collision still breaks a clean channel.

Keep `index.html` and `react-18.3.1.js` together and open the HTML file in a modern browser.

## GitHub Pages (local standings only)

Serve both files from the same directory. No build step, API key or database is required.

1. Open [GitHub Pages settings](https://github.com/asanthoshachari50-sys/Drift_bay/settings/pages).
2. Under Build and deployment, select **Deploy from a branch**.
3. Select **main** and **/ (root)**, then save.
4. Wait for the Pages deployment in Actions to succeed and open the URL shown in Settings → Pages.
5. Create a player, play to the first collision, then reload. Check that the best score persists and a second player starts with zero points.

## Implementation

React and React DOM 18.3.1 are bundled locally in `react-18.3.1.js` with their MIT license. `index.html` contains the components, styles, engine and mesh data. WebGL renders the tug, mountain islands, lighthouses, gates, stars and a reflected water pass. The dolphin and fir meshes were modeled in Higgsfield 3D Jutsu and embedded as vertices and faces. Devices without WebGL use a simplified Canvas 2D scene. Web Audio synthesizes the effects.

## Lighting and sound

Select the sun or moon on the title screen to change the lighting. The speaker toggles the local Web Audio mix. Sound starts when you play, and your browser remembers both settings. Try headphones to hear the direction of turns and close passes. Bay Rush awards 25 extra points for narrowly clearing a rock without contact.

The Lantern Point lighthouse was built in Higgsfield 3D Jutsu. Its mesh is embedded alongside the existing fir and dolphin geometry, so the game has no external mesh downloads.

## Sound controls

Open the mixer from the home or pause screen to adjust water, engine and effects. Choose Gentle or Water only, or customize the three sliders.

## React interface

Pause and choose Restart to reset a run without going back to the home screen.

`App` subscribes to display changes with `useSyncExternalStore`. The game loop publishes a snapshot when HUD values change. Steering, physics, audio synthesis and canvas rendering stay outside React. `Home` owns the Maara Studios credit and unmounts during gameplay. `PausePanel` and `Mixer` use portals into native dialogs and React.memo to skip unrelated score changes.


## Technical SEO and Google Search Console

The official canonical origin is `https://driftbay.vercel.app`. The Vercel build generates independent HTML for `/`, `/about`, `/developer`, `/how-to-play`, and `/faq`, with real navigation links and visible developer credit on the home menu. There is no SPA fallback for unknown routes. Those pages share canonical metadata, a linked Schema.org VideoGame/WebSite/Person graph, and social previews featuring an actual game screenshot. The game logic is unchanged; the production scripts load in order using `defer`, and the content-hashed game bundle and pinned React bundle are cacheable. The informational pages load no JavaScript or game resources.

To verify ownership and submit the sitemap:

1. Open [Google Search Console](https://search.google.com/search-console) and add a **URL prefix** property for `https://driftbay.vercel.app/`.
2. Choose the HTML tag verification method and copy **only** its content value.
3. In the existing Vercel project's Settings → Environment Variables, create `GOOGLE_SITE_VERIFICATION` for Production with that value. Redeploy the production branch, then click Verify in Search Console. The token is generated into the HTML on build; no value or placeholder appears if it is unset.
4. Submit `https://driftbay.vercel.app/sitemap.xml` in Search Console. Use URL Inspection on the homepage and the four linked pages to check crawlability and request indexing if needed.
5. Monitor Page Indexing and Core Web Vitals once enough real-world traffic exists. The implementation does not guarantee ranking, a rich result, or an indexing date.

Run `npm run build` to generate the production output in `public/` and `npm test` for both gameplay/scoring regression checks and SEO checks. Do not hand-edit generated files in `public/` or `lib/ranked-worker.mjs`. Edit page content/metadata in `seo/content.mjs` and the social assets in `seo/assets/`. The four information pages use `seo/site.css`.

Vercel's clean URLs remove HTML extensions. Its preview deployments may be protected or noindexed by the platform independently of the app, and only the production hostname is the canonical origin.
