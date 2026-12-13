# Drift_bay
Game

## Drift Bay

Steer a paper boat through a mountain lake and collect stars. There is no timer, penalty or finish line.

Open index.html in a modern browser, online or offline. No dependencies, build step, accounts or API keys are required.

- Select Set sail. Tap or drag on the lake, use the arrow keys or press A and D.
- Enable the speaker to play chimes as you collect stars.
- Press P or use the pause button to take a break. Returning to the bay resets the score.

## Hosting

Serve index.html from any static web server. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root) and save.

## Implementation

The HTML file includes all CSS and JavaScript. A custom perspective projection draws the folded boat and moving scenery on Canvas 2D. Web Audio synthesizes the chimes.
