# Orbitfolio

A WebXR-ready 3D portfolio explorer that maps holdings as orbiting bodies
sized by weight and colored by risk and return.

Built as a started project for the PICO Space Program. The idea: a flat
portfolio table hides concentration. In space, a heavy, high-risk position
is visibly a big red body on a wide orbit — you can walk around your risk.

## What is built now

- Three.js scene with a portfolio core, one orbit ring per asset class, and
  a labeled body per holding.
- Body size encodes portfolio weight; orbit radius encodes asset class.
- Two color modes: **risk** (blue → amber → red) and **day return**
  (red/green), switchable from the panel.
- Click/tap a body to see its asset class, weight, risk score, and day
  return in the detail panel.
- Pause/resume orbit motion, drag to look around, scroll to zoom.
- WebXR: `renderer.xr` is enabled and an Enter VR button is added when the
  browser supports it; the page reports immersive-vr support honestly
  instead of assuming a headset is present.
- Synthetic sample holdings only (`data.js`) — no real positions,
  prices, accounts, or investment advice.

## Run it

No build step. Serve the folder over HTTP (ES modules do not load from
`file://` in most browsers), for example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Three.js is loaded from the jsDelivr CDN via an import map in `index.html`.

## Stack

- Three.js + vanilla JavaScript (ES modules)
- WebXR (`immersive-vr`) via Three.js `VRButton`

## Next steps

- Load a user-supplied CSV of holdings instead of the sample data.
- Scenario mode: shock one asset class and watch bodies resize/recolor.
- Hand-tracking selection and passthrough layout tuning on a PICO headset.
- Optional Python service to compute risk scores from price history.

## Status

Started December 2026. Prototype with sample data; not a finished product
and not financial advice.
