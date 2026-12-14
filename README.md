# Drift Bay · Maara Studios

### Bay Rush

Choose Start run for an endless three-lane course. Swipe left or right to change lanes, up to jump striped barriers, and down to trigger a 2.4-second shield with a 10-second cooldown. Arrow keys and WASD work too. Tap the sides to steer or the center to jump.

Follow the stars around rocks. Each eight stars without a hit raises the multiplier up to ×5. Magnets attract stars for seven seconds. Losing all three hearts ends the run. The browser stores your best distance and score locally.

### Free sail

Choose Free sail on the title screen for the original voyage.

Steer a 3D tugboat through a mountain lake and collect stars. Cross Pine Inlet, Amber Sound and Summit Cove at your own pace. Your best completed voyage score is saved in this browser.

Keep `index.html` and `react-18.3.1.js` together and open `index.html` in a modern browser. No build step, accounts or API keys are required.

- Select Set sail. Drag sideways to steer, up to accelerate and down to slow. Release to cruise. Keyboard controls use the arrow keys or WASD.
- Ride approaching waves to jump automatically. Accelerate before the crest for extra height and steer into gold rings to earn three stars.
- Dodge drifting red buoys and rocks. A bump slows the ship temporarily.
- Enable the speaker to hear engine, wake, landing, collision and star sounds.
- Press P or use the pause button to take a break. Returning to the bay resets the score.

## Hosting

Serve both files from any static web server. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root) and save.

## Implementation

React and React DOM 18.3.1 are bundled locally in `react-18.3.1.js` with their MIT license. `index.html` contains the components, styles, engine and mesh data. WebGL renders the tug, mountain islands, lighthouses, gates, stars and a reflected water pass. The dolphin and fir meshes were modeled in Higgsfield 3D Jutsu and embedded as vertices and faces. Devices without WebGL use a simplified Canvas 2D scene. Web Audio synthesizes the effects.

## Lighting and sound

Select the sun or moon on the title screen to change the lighting. The speaker toggles the local Web Audio mix. Sound starts when you play, and your browser remembers both settings. Try headphones to hear the direction of turns and close passes. Bay Rush awards 25 extra points for narrowly clearing a rock without contact.

The Lantern Point lighthouse was built in Higgsfield 3D Jutsu. Its mesh is embedded alongside the existing fir and dolphin geometry, so the game has no external mesh downloads.

## Quiet Cove and sound mixer

Quiet Cove starts a continuous, unscored cruise without obstacles. Drag sideways to steer and slide up or down to change speed. Release to ease back into a steady cruise. Bay Rush and Free sail remain on the home screen.

Use the sliders icon before playing or choose Sound mixer while paused. Gentle blends waves, engine and game effects. Water only turns off the engine and game effects. Each level is saved locally. Use the speaker for quick mute.


## React interface

The game remembers the last mode you started in localStorage under `bay-mode`. Pause and choose Restart to reset a run without going back to the home screen.

`App` subscribes to display changes with `useSyncExternalStore`. The game loop publishes a snapshot when HUD values change. Steering, physics, audio synthesis and canvas rendering stay outside React. `Home` owns the Maara Studios credit and unmounts during gameplay. `PausePanel` and `Mixer` use portals into native dialogs and React.memo to skip unrelated score changes.

## Slalom and steering

Free Sail has nine optional green gates. Bay Rush gates mark open lanes. Cross three consecutive gates to earn a 2.4-second tailwind. The three bars under the route fill as you go. Missing a gate breaks the sequence without costing a life. Quiet Cove has no gates or boosts.

Drag from anywhere on the water to steer in Free Sail and Quiet Cove. Slide up for throttle and release to cruise. In Bay Rush, swipe sideways to change lanes. The camera follows turns, and stereo wake, engine and wind react to steering and jumps. Reduced motion disables channel bending and camera follow.
