# Drift_bay
Game

## Drift Bay

Steer a 3D tugboat through a mountain lake and collect stars. Cross Pine Inlet, Amber Sound and Summit Cove at your own pace. Your best completed voyage score is saved in this browser.

Open index.html in a modern browser, online or offline. No dependencies, build step, accounts or API keys are required.

- Select Set sail. Drag sideways to steer, up to accelerate and down to slow. Release to cruise. Keyboard controls use the arrow keys or WASD.
- Ride approaching waves to jump automatically. Accelerate before the crest for extra height and steer into gold rings to earn three stars.\n- Dodge drifting red buoys and rocks. A bump slows the ship temporarily.
- Enable the speaker to hear engine, wake, landing, collision and star sounds.
- Press P or use the pause button to take a break. Returning to the bay resets the score.

## Hosting

Serve index.html from any static web server. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root) and save.

## Implementation

The HTML file includes all CSS, JavaScript and mesh data. WebGL renders the tug, mountain islands, lighthouses, gates, stars and a reflected water pass. The dolphin and fir meshes were modeled in Higgsfield 3D Jutsu and embedded as vertices and faces. Devices without WebGL use a simplified Canvas 2D scene. Web Audio synthesizes the effects.
