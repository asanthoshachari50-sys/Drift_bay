# Drift Bay · Maara Studios

### Bay Rush

Choose Play Bay Rush for an endless three-lane course. Swipe left or right to change lanes, up to jump striped barriers and breaking waves, and down to trigger a 2.4-second shield with a 10-second cooldown. Arrow keys and WASD work too. Tap the sides to steer or the center to jump.

Follow the stars around rocks. Each eight stars without a hit raises the multiplier up to ×5. Magnets attract stars for seven seconds. Each run has one life. The first unshielded collision ends it.

### Player profiles

Tap Guest in the top left to add a nickname or switch players. Each player has a personal best, longest distance, run count and five recent scores. Profiles are shared by everyone using this browser on this site. They have no password or cloud sync. Clearing site data removes them. Older three-life records are kept separate.

Later sections bring faster speeds, tighter spacing and less predictable barriers. Three consecutive green gates give a short tailwind.

Watch for diagonal star trails as you pick up speed. Swipe twice to cross from one outside lane to the other. A jump earns 50 points, or 150 if you reach the peak over the obstacle. Clear a 210 m channel without contact for another 250 points. A shield protects your hearts but a collision still breaks a clean channel.

Keep `index.html` and `react-18.3.1.js` together and open the HTML file in a modern browser.

## Hosting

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

