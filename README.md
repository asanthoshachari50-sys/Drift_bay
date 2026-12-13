# Drift_bay
Game

## Drift Bay

Steer a 3D tugboat through a mountain lake and collect stars. There is no timer or finish line.

Open index.html in a modern browser, online or offline. No dependencies, build step, accounts or API keys are required.

- Select Set sail. Drag sideways to steer, up to accelerate and down to slow. Release to cruise. Keyboard controls use the arrow keys or WASD.
- Dodge drifting red buoys and rocks. A bump slows the ship temporarily.
- Enable the speaker to hear engine, wake, collision and star sounds.
- Press P or use the pause button to take a break. Returning to the bay resets the score.

## Hosting

Serve index.html from any static web server. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root) and save.

## Implementation

The HTML file includes all CSS and JavaScript. A custom perspective projection draws the tugboat and moving scenery on Canvas 2D. Web Audio synthesizes the chimes.
