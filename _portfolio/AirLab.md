---
order: 1
organization: "CMU AirLab"
field: "Research"
short_title: "Autonomous site inspection"
summary: "I flew two drones that covered all 261 inspection targets on one battery each. I also led the team building CMU's 140 lb drone."
cover_alt: "CMU’s 12-rotor aircraft on the flight test pad"
title: "CMU AirLab"
date: 2025-09-01
featured: true
last_modified_at: 2026-12-11
excerpt: "Autonomous drone surveys for Shimizu: coverage planning, semantic 3D mapping, and real-world flight testing at CMU AirLab."
toc: true
toc_label: "Table of Contents"
header:
  teaser: /assets/images/airlab/flight.jpg
sidebar:
  - title: "Role"
    text: "Graduate Research Assistant"
  - title: "Organization"
    text: "The AirLab at Carnegie Mellon University"
  - title: "Period"
    text: "Aug 2025 – Present"
  - title: "Stack"
    text: "NVIDIA Isaac Sim · AirStack · ArduPilot · C++ · Python"
---

# Inspecting a construction site

After heavy rain, a site engineer might want a map of exposed soil and a closer look at the walls of a dig. A drone can see much of the floor from above, but a pile of soil can hide part of a wall. Where should it fly next to get the missing view?

At Carnegie Mellon’s AirLab, I work on aerial inspection for Shimizu. The drone builds a 3D map as it flies. A useful view depends on the surface. For soil, a close, steep view helps with volume estimates. For a wall, the drone needs to see the face from the side. For an excavator, the frame should include the ground between the machine and the edge of the dig.

## Choosing the next view

The planner groups targets by which ones the camera can see from each candidate position. It weighs the value of newly visible targets against the time it takes to get there. Then it orders those views so the drone sees important surfaces early, even if the flight ends before the survey is complete. It revises the route as new geometry comes into view.

I’m also exploring whether a language or vision-language model can help prioritize regions. For example, a visible steel beam might continue behind a column. A model can suggest looking there. The geometric planner chooses feasible viewpoints and paths, and only camera observations count toward coverage.

## Excavation simulation

We tested the flight software in Isaac Sim on a reconstruction of a real excavation. Each run allowed **180 seconds to observe 80 targets** in one region. Both planners could fly through waypoints without stopping. The comparison used equal target weights to isolate the effect of route planning.

| Planner | Runs with full coverage | Mean distance flown |
| --- | --- | --- |
| Greedy next view | 0 of 5 | 78.3 m |
| Replanned tour | 5 of 5 | 56.2 m |

The drone observed all 80 targets in **130 seconds on average** and flew **28% less distance** than it did with the greedy planner. These preliminary results measure route planning in simulation. The effect of model-guided region selection is still under evaluation.

# Shimizu: Autonomous Site Survey & Mapping

For the hardware tests, we flew two separate survey missions inside CMU’s HighBay and merged the resulting maps.

In the **September 28, 2026 test flights**, the two drones observed **all 261 required targets**. Each target appeared in at least two camera frames, and each drone completed its mission on one battery.

<!-- Figures: AviDube/Shimizu-semantic-planner at 8ba0faabf455af1e07e4c99a0d15614b398efdb2, outputs/shimizu_deck_brief_20260930/images/P2, P6, P7. Viewer controls are cropped in CSS; P2's panel contains an older steel-beam statistic. -->
<figure class="shimizu-figure">
  <div class="shimizu-map-crop shimizu-map-crop--fused">
    <img src="{{ '/assets/images/airlab/shimizu-fused-map.png' | relative_url }}" alt="Combined HighBay semantic map with coverage targets and paths from two separate drone flights" width="1600" height="1000" loading="lazy">
  </div>
  <figcaption>Two flights, one map. Magenta and orange traces show the two drones' paths; green spheres mark coverage targets.</figcaption>
</figure>

## Project Videos

### Flight Demonstration

{% include video id="1Xb_KSfJiD3m08uSGNoiepyjDYmsCSTFr" provider="google-drive" title="Shimizu project — Drone 2 flight demonstration" %}

[Watch the flight video on Google Drive](https://drive.google.com/file/d/1Xb_KSfJiD3m08uSGNoiepyjDYmsCSTFr/view)

### Foxglove Visualization

{% include video id="1CR6ZIntkEGMDX-0pyZ2tmwHNfhW8zP84" provider="google-drive" title="Shimizu project — Drone 2 Foxglove visualization" %}

[Watch the Foxglove recording on Google Drive](https://drive.google.com/file/d/1CR6ZIntkEGMDX-0pyZ2tmwHNfhW8zP84/view)

### AirStack Mesh Simulation

A simulation of the mesh in AirStack, complementing the real-world flight and mapping recordings above.

{% include video id="1oqdV9PzOLzz7zwhZyfeTv8uNkhg8qOVW" provider="google-drive" title="Shimizu project — mesh simulation in AirStack" %}

[Watch the AirStack simulation on Google Drive](https://drive.google.com/file/d/1oqdV9PzOLzz7zwhZyfeTv8uNkhg8qOVW/view)

## From Sensing to Autonomous Flight

The drone gathers camera images, geometry, and position data while a ground-station laptop updates the maps, selects the next viewpoint, and plans an obstacle-avoiding path. Data passes over Wi-Fi, and the drone executes the planned path. After each flight attempt, the system updates coverage and repeats until all required targets have been observed.

The flight platform is a **ModalAI Starling 2 Max with an added Livox LiDAR**. The LiDAR sits beneath the airframe on a 30° mount. We use the forward field of view for planning and the lower region for odometry. RayFronts provides open-vocabulary semantic mapping on the ground station. A pilot handles takeoff and landing and can take over during the mission; autonomous movement begins after the operator enables it.

## Coverage-Driven Viewpoint Planning

The survey volume contains **132 coverage balls** arranged in an **11 × 3 × 4 grid**, with 5 m horizontal spacing, 1.2 m vertical spacing, and a 1 m radius. These balls represent places the camera needs to see; one camera view can observe several balls.

A target counts as covered only after it appears in **at least two different camera frames**. It must be in front of the camera, inside the image, within 8 m, and visible before an intervening surface. The planner scores candidate viewpoints by balancing new coverage against travel distance and a height preference, then builds a safe path to the chosen viewpoint.

## Semantic 3D Mapping

The perception pipeline assigns labels from an **11-class vocabulary** without training on this site: floor, wall, window, door, table, chair, cart, shelving, roof, steel beam, and light. Observations from within 8 m are combined into a 3D map made of **30 cm voxels**.

Geometry-based rules refine the camera labels, particularly for floors and steel beams. In the comparison shown in the project presentation, the share labeled as floor increased from **27% to 41%** after applying those rules; this measures the label distribution, not a validated accuracy score.

<figure class="shimizu-figure">
  <div class="shimizu-map-crop">
    <img src="{{ '/assets/images/airlab/shimizu-labels-before.png' | relative_url }}" alt="Before geometry refinement: RayFronts floor and steel-beam predictions in the fused HighBay map" width="1500" height="900" loading="lazy">
  </div>
  <figcaption><strong>Before — RayFronts labels.</strong> Yellow-green marks floor predictions and purple marks steel-beam predictions.</figcaption>
</figure>

<figure class="shimizu-figure">
  <div class="shimizu-map-crop">
    <img src="{{ '/assets/images/airlab/shimizu-labels-after.png' | relative_url }}" alt="After geometry refinement: a more continuous floor region and refined overhead beams and columns, shown from the same viewpoint" width="1500" height="900" loading="lazy">
  </div>
  <figcaption><strong>After — geometry and label propagation.</strong> Shape rules extend labels along the floor plane and connected steel structures. These are model predictions, not ground-truth annotations.</figcaption>
</figure>

## Flight Results & Current Work

| September 28 test | Required targets covered | Excluded targets | Battery use |
| --- | --- | --- | --- |
| Drone 1 | 131 / 131 | 1 | 1 battery |
| Drone 2 | 130 / 130 | 2 | 1 battery |

Coverage is calculated over non-excluded targets, with two camera observations required for each. These flights demonstrated complete required-target coverage and a combined map from separate drone runs. Current work focuses on improving semantic label quality for **roofs, steel beams, and lights**, including testing image settings to reduce label noise.

[View the Shimizu project presentation](https://docs.google.com/presentation/d/1-TXtyHgxmDLMwCgSln7nXe3FM1feOyfmtu271ACWLbM/edit?usp=sharing)

# Broader AirLab Research

## Construction site perception

I built an automated labeling pipeline with SAM 3 that annotated **1,885 construction images**. I also fine-tuned a vision foundation model on more than 5,000 images, raising mean intersection over union (mIoU) from **35 to 60**. The mapping system labels **11 types of construction objects** in 3D, processing each camera frame in under 0.1 seconds.

## Terrain mapping

To turn **1.1 million points** into a terrain mesh, I designed an adaptive quadtree that samples slopes more densely than flat ground. The pipeline ran **28% faster** and achieved **6.6 cm average error**.

# AirStack

I added multi-drone support to **AirStack**, the lab's open-source autonomy platform built on **NVIDIA Isaac Sim**. I also created a digital twin of a real construction site where a simulated drone observed **93% of the site surface**. My contributions include:

- Enhancing simulation fidelity and sim-to-real transfer pipelines
- Improving system safety margins and flight operations robustness
- Developing autonomy modules that generalize across drone platforms

The goal is to give researchers and developers a reliable foundation so they can focus on algorithm development rather than rebuilding infrastructure — the same philosophy that drove SWARM at Purdue.

# Largest Drone Ever Built at CMU

In the Robotics Institute's **Large Air Vehicle Development Course**, I led the team building the **largest university-built drone at Carnegie Mellon**. Our project received the **GoAERO Stage 1 and University Innovation awards**.

<figure class="shimizu-figure">
  <img src="{{ '/assets/images/airlab/flight.jpg' | relative_url }}" alt="CMU’s 12-rotor aircraft on the test pad" width="1500" height="1000" loading="lazy">
  <figcaption>Our 12-rotor aircraft on the flight test pad.</figcaption>
</figure>

{% include video id="YxfsG7Sj5Kc" provider="youtube" %}

**The platform:** a dodecacopter (12-motor) with a custom carbon fiber airframe
**Weight:** ~140 lbs
**Thrust:** ~600 lbs
**First flight:** September 30th — on deadline

The project covered the full engineering stack:

## Mechanical & Structural
Hands-on design and fabrication of a large-scale carbon fiber airframe, with structural analysis to validate load-bearing components and quality wire soldering throughout.

## Propulsion
Twelve 6S LiPo batteries powering a high-current ESC and motor controller system delivering ~600 lbs of total thrust — requiring careful thermal management and power routing.

## Controls
ArduPilot integration with dual-GPS redundancy, followed by systematic PID tuning to achieve stable flight for a multirotor of this scale and inertia. Multirotor dynamics at this size are fundamentally different from smaller platforms.

## Autonomy Foundations
Developing a vehicle model inside AirLab's AirStack on **NVIDIA Isaac Sim**, laying groundwork for full autonomous operations via sim-to-real transfer.

After 5–6 hour days in the lab leading up to the deadline, stable first flight was achieved on September 30th. The project continues with work on extended flight time and full autonomy.

# Research Focus

My broader research at AirLab sits in **physical AI** — integrating large language models, transformers, and vision systems to build robots that can reason about and operate in the real world. Drones are a compelling testbed: they must fuse sensor data in real time, plan under uncertainty, and execute in dynamic environments where failure has real consequences.
