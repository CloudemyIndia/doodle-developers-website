# 0005 — Cinematic order journey

## Context

The owner asked to remove the branded storefront and replace the continuous miniature workshop with one focal scene per scroll chapter. The demo needs a tappable 3D collection and a checkout action.

## Choice

Use an unbranded Three.js product collection with a perspective camera and GSAP for the preview and scroll choreography. Carry the selected item into the demo checkout and workshop notification. Cut from the cloud relay to documentary-style generated stills for workshop and delivery. Keep each shot independent and preserve the written fallback.

## Rejected alternatives

A single connected diorama made neighboring actions visible and drew attention away from the current handover. A storefront capture could show a catalog but could not support the requested 3D product selection.

## Consequences

The garment preview renders in browser 3D. The physical fulfillment shots use still imagery with animated framing. Checkout simulates an order and sends no data.

## Supersession

Supersedes [0004 — Order journey](0004-order-journey.md).
