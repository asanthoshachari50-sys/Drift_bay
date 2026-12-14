# Drift Bay · Maara Studios

### Bay Rush

Choose Start run for an endless three-lane course. Swipe left or right to change lanes, up to jump striped barriers, and down to trigger a 2.4-second shield with a 10-second cooldown. Arrow keys and WASD work too. Tap the sides to steer or the center to jump.

Follow the stars around rocks. Each eight stars without a hit raises the multiplier up to ×5. Magnets attract stars for seven seconds. Losing all three hearts ends the run. The browser stores your best distance and score locally.


Later sections bring faster speeds, tighter spacing and less predictable barriers. Three consecutive green gates give a short tailwind.

### Race

Start fifth in a staggered field and beat four computer-controlled boats over 630 m. Drag sideways to steer and slide up and hold to accelerate. Use the arrow keys or WASD on desktop. Avoid red buoys and rocks. Waves launch the boat automatically. Each green gate gives a burst of speed, with a longer boost every third consecutive gate. Course direction and rival pace vary between runs.

The HUD shows your place, speed and remaining distance. Finish times are interpolated within the last simulation step. Your best race time is stored locally under `bay-sprint-best`. Tap Pause to restart or return to the bay.

Keep `index.html` and `react-18.3.1.js` together and open the HTML file in a modern browser.

## Hosting


Serve both files from any static web server. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root) and save.

## Implementation

React and React DOM 18.3.1 are bundled locally in `react-18.3.1.js` with their MIT license. `index.html` contains the components, styles, engine and mesh data. WebGL renders the tug, mountain islands, lighthouses, gates, stars and a reflected water pass. The dolphin and fir meshes were modeled in Higgsfield 3D Jutsu and embedded as vertices and faces. Devices without WebGL use a simplified Canvas 2D scene. Web Audio synthesizes the effects.

## Lighting and sound

Select the sun or moon on the title screen to change the lighting. The speaker toggles the local Web Audio mix. Sound starts when you play, and your browser remembers both settings. Try headphones to hear the direction of turns and close passes. Bay Rush awards 25 extra points for narrowly clearing a rock without contact.

The Lantern Point lighthouse was built in Higgsfield 3D Jutsu. Its mesh is embedded alongside the existing fir and dolphin geometry, so the game has no external mesh downloads.


## Sound controls

Open the mixer from the home or pause screen to adjust water, engine and effects. Choose Gentle or Water only, or customize the three sliders.

## React interface


The game remembers the last mode you started in localStorage under `bay-mode`. Pause and choose Restart to reset a run without going back to the home screen.

`App` subscribes to display changes with `useSyncExternalStore`. The game loop publishes a snapshot when HUD values change. Steering, physics, audio synthesis and canvas rendering stay outside React. `Home` owns the Maara Studios credit and unmounts during gameplay. `PausePanel` and `Mixer` use portals into native dialogs and React.memo to skip unrelated score changes.

