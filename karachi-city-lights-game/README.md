# Karachi Drive — The City of Lights

A responsive 2D road-driving and road-awareness browser game built with React, Vite and HTML5 Canvas. It is designed for desktop keyboards and mobile touch controls and can be deployed as a static site to Vercel.

## Included
- Five selectable Karachi routes: DHA Karachi, Gulistan-e-Johar, NIPA, 4K-Nagan and Shahrah-e-Faisal.
- User-provided Mira image shown in vehicle selection.
- CD 70-inspired original in-game motorcycle illustration (not an official Honda asset).
- Day/night theme, generated sound cues, traffic, pedestrians, zebra crossings, score, good-citizen points, collision/game-over, mobile controls.
- Route-specific speed caps and road-awareness prompts.
- Responsive UI for desktop, Android browsers and iOS Safari.

## Requirements
- Node.js 20 LTS or newer (Node 22 LTS recommended)
- VS Code
- Chrome / Edge / Firefox for desktop testing
- Optional: Android Studio emulator for Android Chrome testing
- Optional: iPhone/iPad with Safari for real iOS testing

## Run locally
1. Extract the ZIP.
2. Open the `karachi-city-lights-game` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL printed by Vite (normally http://localhost:5173).

## Build and preview
```bash
npm run build
npm run preview
```
The production site is generated in `dist/`.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the repository.
4. Framework preset: Vite (usually detected automatically).
5. Build command: `npm run build`
6. Output directory: `dist`
7. Click Deploy.

The included `vercel.json` supports SPA routing.

## Controls
- Desktop: W/A/S/D or arrow keys to steer/accelerate/brake.
- Space or Down/S: brake.
- F: drift in the car on DHA only.
- Mobile: on-screen left/right, brake and accelerate; drift appears for eligible car/map selection.
- Tap Pause to pause the drive.

## Important prototype notes
This is a playable starter prototype, not a geographically accurate Karachi road simulation. Map photos supplied in the PDF are used as route thumbnails; the Canvas game creates stylized illustrative road scenes. Traffic percentages are game spawn tuning values, not measured real-world traffic statistics. Pedestrian/vehicle traffic is simulated, not a real count. The 80/30 km/h limits are user-provided game rules, not a statement of current legal speed limits. NIPA and other map hazards are simplified gameplay events.

The prototype currently uses simple collision boxes and procedural traffic. It does not yet include GPS navigation, multiplayer, real traffic feeds, full 3D vehicle physics, licensed real vehicle sprites, or detailed road-by-road GIS geometry.

## Assets and attribution
- `public/assets/vehicles/mira-reference.jpg`: user-provided Mira reference image.
- `public/assets/maps/*.jpg`: photographs extracted from the user-provided `Image.pdf`. The PDF contains visible third-party watermarks/overlays on some pages; retain those credits and confirm usage rights before public commercial distribution.
- CD 70-style gameplay bike is drawn procedurally in Canvas; no external Google image is bundled.
