---
layout: page
title: Resume
permalink: /resume/
excerpt: Download Avi Dube’s resume for robotics, software engineering, or machine learning roles.
resumes:
  - title: Autonomy & Robotics
    file: Amikosh_Dube_Autonomy_Robotics_Resume.pdf
    description: Flight control, perception, and motion planning
  - title: Software Engineering
    file: Amikosh_Dube_Resume_SWE_General.pdf
    description: Embedded C++, distributed systems, and real-time software
  - title: Machine Learning
    file: Amikosh_Dube_Resume_ML_DL.pdf
    description: Computer vision, reinforcement learning, and diffusion models
---
<div class="resumes">
  {% for resume in page.resumes %}
  {% assign url = '/assets/downloads/' | append: resume.file | relative_url %}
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
  <object data="{{ '/assets/downloads/' | append: page.resumes.first.file | relative_url }}" type="application/pdf" aria-label="Autonomy and Robotics resume">
    <p>Use the PDF links above to read or download the resume.</p>
  </object>
</div>
