---
order: 4.5
organization: "CMU"
field: "Embedded systems · 2026"
cover_alt: "Our drive-by-wire car at night with its lights on and a pink tongue on the front bumper"
title: "Drive-by-Wire Car on Dual CAN"
excerpt: "We built a car that keeps steering and braking when a CAN bus fails. A shared clock synchronized the front and rear blinkers to within 2.5 µs."
date: 2026-12-10
permalink: /portfolio/drive-by-wire-car/
header:
  image: /assets/images/drive-by-wire/pcb_render_top.png
  teaser: /assets/images/drive-by-wire/car_night.jpg
toc: true
toc_label: "Table of Contents"
sidebar:
  - title: "Institution"
    text: "Carnegie Mellon University"
  - title: "Term"
    text: "Fall 2026"
  - title: "Course"
    text: "18-449/649 Distributed Embedded Systems"
  - title: "Stack"
    text: "STM32 · Zephyr · Raspberry Pi · CAN · Raft · KiCad"
---

# Overview

**Course:** 18-449/649 · **Team:** Alex Beuerle, Aniket Bhosale, Avi Dube · **Code:** [github.com/BhosaleAniket/18-649_team2](https://github.com/BhosaleAniket/18-649_team2)

We nicknamed our tabletop car “Dinosaur.” A steering wheel and pedals control the car, which has a steering servo, two DC drive motors with encoders and four blinkers. A laptop streams the wheel and pedal inputs over UDP to the cockpit. The three zone controllers communicate over two independent CAN buses.

- **N1 cockpit:** Raspberry Pi 4. Validates wheel input and sends the control, blinker and fault messages.
- **N2 front zone:** STM32F401. Steering servo, front blinkers, servo current sensing.
- **N3 rear zone:** STM32F401. H-bridge motor driver, encoders, motor current sensing, rear blinkers.

Every frame goes out on both buses and the receiver keeps the first copy. If two nodes lose their shared bus, a node that is still on both buses relays between them. On top of that, all three nodes run **Raft consensus over CAN** to agree on which nodes and links are up, and the Raft leader is also the time master, so the front and rear blinkers on different boards switch together on a shared global clock.

The final hardware is our own 4-layer PCB carrying both STM32 zones, all six CAN controllers and transceivers, the power stage, the motor driver and the sensing.

<div class="car-demo" markdown="1">
<div markdown="1">
<video width="100%" controls muted playsinline preload="metadata" aria-label="Dinosaur driving and turning on the lab floor">
  <source src="/assets/images/drive-by-wire/demo.mp4" type="video/mp4">
</video>

> *Dinosaur turns on the lab floor. A teammate resets the car for another run.*

</div>
<div markdown="1">

![The finished car on the bench, PCB on the top plate and the Pi connected by the ribbon cable](/assets/images/drive-by-wire/car_bench_face.jpg)

> *The finished car (googly eyes and tongue not part of the spec).*

</div>
</div>

---

# Hardware

## Board design

The board is a 4-layer, 235 × 110 mm PCB that bolts onto the chassis grid. The schematic has a root sheet and four child sheets for Power, Front (steering), Rear (drivetrain) and Cockpit. It passed DRC and ERC. JLCPCB fabricated the bare board and we assembled it by hand.

![Board block diagram](/assets/images/drive-by-wire/board_block_diagram.png)

> *One power stage feeds all three zones, and every zone has two CAN controllers, one per bus.*

| Item | Final design (board rev 12) |
|---|---|
| Zone controllers | 2 × STM32F401 on the internal 16 MHz oscillator with PLL to 84 MHz |
| Cockpit | Raspberry Pi 4 over a 40-pin ribbon cable |
| CAN | 6 × MCP2515 controllers with SN65HVD230 transceivers. A DIP switch per bus on each node disconnects it from that bus. 120 Ω termination at both ends |
| Drive and steering | L298N H-bridge with heatsink, 20 kHz PWM with encoder feedback. Servo on its own regulated rail |
| Current sensing | Hall-effect sensors on the drive motors, a shunt amplifier on the servo |
| Power | 3S LiPo, fuse and reverse-polarity protection, buck converters for the 6.6 V servo and 5 V rails, LDO for 3.3 V. Jumpers bring each rail up separately |

![3D render of the top side of the PCB](/assets/images/drive-by-wire/pcb_render_top.png)

> *The rear zone and power stage sit on the left, the Pi ribbon header in the center and the front zone on the right.*

![The four copper layers of the PCB](/assets/images/drive-by-wire/pcb_layers.png)

> *The four copper layers.*

## Assembly and bring-up

We hand-assembled the board and checked every placement against the BOM with a small parts-finder tool, which caught two wrong placements before power-up. Rail-break jumpers let us bring the rails up one at a time on a current-limited bench supply before running from the pack. An X-ray of the fine-pitch joints showed solder bridges on the STM32 pins that were invisible by eye. We reworked them until the shorts were gone.

![Hand assembly of the PCB](/assets/images/drive-by-wire/hand_assembly.jpg)

> *Hand assembly.*

![X-ray inspection station](/assets/images/drive-by-wire/xray_inspection.jpg)

> *X-ray inspection of the LQFP-64 and TSSOP joints.*

---

# Software

![Software architecture](/assets/images/drive-by-wire/software_architecture.png)

> *Software architecture. The Raft agent is the same C code on all three nodes.*

## Zone firmware (Zephyr on STM32)

Thread priorities are deadline-monotonic. On the rear zone the brake path is the highest-priority application task. The drive task always applies the brake first. On the front zone the relay task is highest, because it carries the rear zone's brake commands when the cockpit and the rear zone share no bus. A 500 ms independent watchdog resets any zone that stops feeding it.

The blinker threads sleep until 200 µs before an edge of global time and then spin as cooperative threads, so nothing can preempt them in that window. That is how lamps on two different boards switch within microseconds of each other.

## Cockpit (Raspberry Pi)

A Python process reads the wheel and pedal stream over UDP, runs the blinker and error logic, and sends the control frame. A C library owns both CAN buses and handles heartbeats, bus and zone monitoring, relaying, Raft, time sync and a pulse-per-second output. It runs as a real-time process on its own CPU core. A UDP packet reaches the CAN bus in at most 502 µs.

## Raft consensus over CAN

- **Log and state machine.** The log holds node, link and cockpit status events. An entry commits once 2 of 3 nodes have it, and applying it updates a shared network graph every node can read.
- **Clients.** Each node reports what it detects (a bus silent for 20 ms, a lost heartbeat) to the leader and retries every 50 ms until the entry commits. The leader drops repeats, so retries never duplicate entries.
- **Elections.** A pre-vote runs before a real vote, with a 60 to 99 ms randomized timeout. A rejoining node catches up one entry every 2 ms so control traffic is never starved.
- **Routing.** A node on both buses relays a frame to the other bus when the committed graph (or the sender's latest heartbeat) says the destination has no link there. Each frame is relayed at most once, so there are no loops.

## Time synchronization

The leader sends a reference frame every 20 ms carrying the send time of the previous one. Followers estimate their clock offset and drift from it. Small corrections are slewed over one period so time never jumps. Every node toggles a PPS pin on each whole global second, which we scoped to check alignment.

## Cloud uplink

A background thread on the Pi queues every committed log entry and sends it over HTTPS to a FastAPI + Redis server on AWS, whose GUI shows the nodes, links, leader and time master. Nothing on the CAN path waits for it. Control latency measured 183 µs with the uplink off and 186 µs with it on.

![Zone and Raft state charts](/assets/images/drive-by-wire/state_chart.png)

> *(a) Operating state of each zone. (b) Raft role of each node. A link failure only changes the DEGRADED sub-state. Only a lost leader triggers an election.*

---

# Fault Tolerance and Results

Every zone boots into ERROR (motor braked, servo centred, hazards on) and only goes to NORMAL once it hears every peer and a valid control frame. We tested every failure case by flipping the per-bus isolation switches on the running car.

| Injected fault | What the car does |
|---|---|
| One node off one bus | Keeps driving. That bus's DEG LED lights within 11 to 31 ms. One LINK DOWN entry commits on all nodes |
| Two nodes off different buses | Keeps driving. The node on both buses relays (with the Pi off bus B and the rear zone off bus A, the front zone relays the brake path) |
| One node off both buses | Isolated node goes safe. The others enter ERROR in 63 ms. An election runs only if the lost node was the leader |
| All nodes off one bus | Keeps driving on the other bus. DEG on every node in 35 ms without an election |
| Switches closed again | Recovers in 63 ms or less with no reset. Held log entries replay once, marked replayed |

| Requirement | Limit | Measured |
|---|---|---|
| Steering response | 50 ms | 23.5 ms bound (28.8 ms with relaying) |
| Blinker start | 100 ms | 6.5 ms bound (13.5 ms with relaying) |
| Front/rear lamp edge skew | 1 ms | **2.5 µs** on the scope |
| Degraded-bus detect / clear | 60 / 100 ms | 11 to 35 ms / 63 ms or less |
| New leader after leader loss | 1 s | 60 to 99 ms election timeout plus one vote round |
| Blink rates | 1 / 2 / 4 Hz | 1.002 / 2.00 / 4.03 Hz |

![Front and rear lamp edges on the oscilloscope, 2.5 microseconds apart](/assets/images/drive-by-wire/scope_lamp_skew.jpg)

> *Front and rear lamp edges from two different boards, 2 µs/div. The edges are 2.5 µs apart.*

## Key Findings

Driving lamps from a consensus-agreed global clock, instead of from the cockpit's blink phase, cut the front/rear skew from 3.8 ms in our earlier design to 2.5 µs. Relaying based on the committed network graph let the car keep steering and braking with complementary links down, which a fixed always-relay design could not cover. Bringing rails up one at a time and X-raying the fine-pitch parts caught faults that would have been very hard to debug on a powered, fully populated board.

![The finished car at night](/assets/images/drive-by-wire/car_night.jpg)

> *Dinosaur with its lights on after dark.*

---

# Technologies

| Area | Key Tools |
|---|---|
| Hardware | KiCad · 4-layer PCB · STM32F401 · MCP2515 / SN65HVD230 · L298N · ACS712 · INA181 |
| Firmware | C · Zephyr RTOS · SPI · deadline-monotonic scheduling · IWDG |
| Cockpit | Raspberry Pi 4 · Linux SocketCAN · Python · C · UDP |
| Distributed | Raft consensus over CAN · clock synchronization · graph-based relay routing |
| Cloud | FastAPI · Redis · AWS · HTTPS |
| Test | Oscilloscope · candump · X-ray inspection · fault injection |
