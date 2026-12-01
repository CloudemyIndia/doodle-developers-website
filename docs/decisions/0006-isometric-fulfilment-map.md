# 0006 — Isometric fulfilment map

## Context

The owner asked to replace the scroll chapters and image-based scenes with a single isometric map. The whole route should stay visible.

## Choice

Use a fixed Three.js camera and original geometry for the storefront preview, warehouse, van, homes and route. Animate the product, conveyor, order signal and delivery route in place. Pause on request and start still when reduced motion is enabled.

## Consequences

The illustration uses browser WebGL. The route remains available as text if the renderer cannot start.

## Supersession

Supersedes [0005 — Cinematic order journey](0005-cinematic-order-journey.md).
