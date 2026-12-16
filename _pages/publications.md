---
layout: page
permalink: /publications/
title: publications
og_title: Publications
description: Research publications by Alejandro Escontrela in robotics, reinforcement learning, and AI.
years: [2018, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
nav: true
nav_order: 2
show_title: false
---
<!-- _pages/publications.md -->
<div class="publications">
<p> Please refer to <a href="https://scholar.google.com/citations?user={{ site.scholar_userid }}" title="Google Scholar">Google Scholar <i class="ai ai-google-scholar"></i></a> for more info :) </p>
{%- assign years = page.years | sort | reverse %}
{%- for y in years %}
  <h2 class="year">{{y}}</h2>
  {% bibliography -f papers -q @*[year={{y}}]* %}
{% endfor %}

</div>
