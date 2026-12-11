---
layout: page
title: "About Me"
permalink: /about/
---

<div class="about-layout" markdown="1">

  <aside class="about-sidebar">
    <img src="/assets/images/unnamed.png" alt="Avi Dube" class="about-avatar">
    <div class="about-name">Amikosh (Avi) Dube</div>
    <div class="about-role">Graduate Research Assistant @ CMU AirLab</div>
    <div class="about-socials">
      {% for link in site.author.links %}
      <a href="{{ link.url }}">{{ link.label }} {% include icon.html name='out' %}</a>
      {% endfor %}
      <a href="{{ '/resume/' | relative_url }}">Resume {% include icon.html name='arrow' %}</a>
    </div>
  </aside>

  <div class="about-main" markdown="1">

I'm Avi, a **graduate research assistant at CMU AirLab** and a **Master's student in Computer and Civil Engineering at Carnegie Mellon University**, graduating in December 2026. I build autonomous systems that connect perception, planning, and control, with a focus on getting algorithms working in simulation and on real hardware.

My work spans drone autonomy, adaptive flight control, computer vision, and machine learning. Across research, industry, and founding a company, I've built everything from embedded C++ controller frameworks to cloud-based multi-agent simulation platforms.

## Aurora Flight Sciences

From **May to August 2026**, I was an **Autonomy Intern at Aurora Flight Sciences, a Boeing company**, working on the DARPA LINC-funded FALCON program. I extended adaptive control capabilities to quadrotors and built a C++ framework that can switch between four PX4 controllers in a **250 Hz** loop without reflashing. The tuned system achieved **0.06–0.07 rad/s roll/pitch tracking error under disturbance**, and I led a live quadcopter demonstration for Boeing and DARPA stakeholders.

I built a real-time localization pipeline that replaced AprilTag markers. It produced **3× as many matches** and improved pose accuracy by **20%**. I also doubled boat-detection throughput by optimizing YOLO with TensorRT on an NVIDIA Jetson.

[Explore my Aurora internship]({{ '/portfolio/Aurora Internship/' | relative_url }})

## Research at CMU AirLab

I integrate mapping, planning, and flight software for **Shimizu's construction surveys**. I also added multi-drone support to **AirStack**, the lab's open-source simulation platform built on NVIDIA Isaac Sim.

In our September 2026 HighBay tests, I flew two autonomous drones that covered **all 261 required inspection targets**, each on one battery. We merged the two flights into a single 3D map.

I also led the team building **CMU's largest university-built drone**, a 140 lb aircraft with 12 motors and approximately 600 lb of thrust. The project received **GoAERO Stage 1 and University Innovation awards**.

[See the Shimizu project and flight videos]({{ '/portfolio/AirLab/' | relative_url }})

## Building Systems & Leading Teams

From **May 2022 to August 2026**, I was **Founder and Technical Lead of Codex Labs LLC**. I led development of a cloud-based drone simulator adopted by MIT Lincoln Laboratory, Alarm.com, and Purdue researchers. I reduced setup to a two-step installation and documented the API.

Across **three summer internships at Saab (2023–2025)**, I worked on federated learning, sensor fusion, synthetic training data, and real-time vision systems. I trained a drone detector on **10,000 synthetic images with 89% precision on real-world data**, built an asynchronous C++ inference pipeline in Unreal Engine, and automated image annotation for model training.

At **Purdue**, I led drone SWARMS research in SLAM and semantic obstacle avoidance using LiDAR and cameras, presenting the work four times at the Undergraduate Research Expo.

## Beyond Flight

In fall 2026, I reimplemented **iVideoGPT** for robot video prediction. In training runs of 100,000 steps, I found that **67% of the model's visual vocabulary went unused**.

For our [drive-by-wire car]({{ '/portfolio/drive-by-wire-car/' | relative_url }}), I helped design and assemble the custom circuit board. Three controllers coordinate over two CAN buses and can elect a new leader within one second if the current leader fails.

My [machine learning projects]({{ '/portfolio/machine-learning/' | relative_url }}) include robot manipulation, drone control, diffusion models for image editing, and classroom occupancy forecasting. I placed in the **top 10% of CMU's deep learning Kaggle competitions**.

Robotics has been part of my life since VEX: I was a **four-time Worlds qualifier, World Quarter Finalist, and mentor**, with a team ranked in the world's top 25. Away from the lab and coursework, you'll usually find me on the basketball court.

## Education

| Degree | Institution | Completion |
|---|---|---|
| M.S. Computer and Civil Engineering | Carnegie Mellon University | Expected December 2026 |
| B.S. Computer Engineering | Purdue University | May 2025 |

At CMU, I'm a fully funded graduate research assistant with the Robotics Institute (Courtesy Student status), with a **3.8/4.0 GPA**.

## Experience

| Role | Organization | Period |
|---|---|---|
| Graduate Research Assistant | CMU AirLab | Aug 2025 – Present |
| Autonomy Intern | Aurora Flight Sciences (Boeing) | May–Aug 2026 |
| Founder and Technical Lead | Codex Labs LLC | May 2022 – Aug 2026 |
| Machine Learning Software Engineering Intern | Saab | Summers 2023, 2024 & 2025 |
| Lead Drone SWARMS Researcher | Purdue University | Aug 2021 – May 2025 |

## Contact Me

<div class="contact-form">
  <form action="https://formspree.io/f/xqkjeedp" method="POST">
    <div class="form-row">
      <div class="form-group">
        <label class="form-label" for="contact-name">Name</label>
        <input class="form-input" type="text" id="contact-name" name="name" placeholder="Your name" required>
      </div>
      <div class="form-group">
        <label class="form-label" for="contact-email">Email</label>
        <input class="form-input" type="email" id="contact-email" name="email" placeholder="you@example.com" required>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label" for="contact-message">Message</label>
      <textarea class="form-textarea" id="contact-message" name="message" placeholder="What's on your mind?" required></textarea>
    </div>
    <button type="submit" class="btn primary">Send Message</button>
  </form>
</div>

  </div>

</div>
