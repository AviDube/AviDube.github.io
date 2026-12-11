---
layout: page
title: Resume
permalink: /resume/
excerpt: Download Avi Dube’s resume for robotics, software engineering, or machine learning roles.
resumes:
  - title: Autonomy & Robotics
    file: Amikosh_Dube_Autonomy_Robotics_Resume.pdf
    version: e9a8f524e5
    description: Autonomous flight, 3D mapping, and coverage planning
  - title: Software Engineering
    file: Amikosh_Dube_Resume_SWE_General.pdf
    version: efb2b84d3c
    description: Real-time C++, distributed systems, and embedded control
  - title: Machine Learning
    file: Amikosh_Dube_Resume_ML_DL.pdf
    version: 1d3fd8976a
    description: Computer vision, robot video prediction, and diffusion models
---
<div class="resumes">
  {% for resume in page.resumes %}
  {% assign url = '/assets/downloads/' | append: resume.file | relative_url | append: '?v=' | append: resume.version %}
  {% if forloop.first %}{% assign preview_url = url %}{% endif %}
  <div class="resume">
    <div>
      <h2>{{ resume.title | escape }}</h2>
      <p>{{ resume.description }}</p>
    </div>
    <a class="text-link" href="{{ url }}" target="_blank" rel="noopener" aria-label="Open {{ resume.title | escape }} PDF in a new tab">Open PDF {% include icon.html name="out" %}</a>
    <a class="btn secondary" href="{{ url }}" download aria-label="Download {{ resume.title | escape }} PDF">{% include icon.html name="download" %} Download</a>
  </div>
  {% endfor %}
</div>

<div class="preview">
  <h2>Autonomy &amp; Robotics</h2>
  <object data="{{ preview_url }}" type="application/pdf" aria-label="Autonomy and Robotics resume">
    <p>Use the PDF links above to read or download the resume.</p>
  </object>
</div>
