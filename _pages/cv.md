---
layout: page
permalink: /cv/
title: cv
og_title: CV
description: Curriculum vitae of Alejandro Escontrela, Senior Research Scientist at Google DeepMind.
nav: true
nav_order: 4
cv_pdf: aescontrela_cv.pdf
---

<div class="cv-page">
    <div class="cv-actions">
        <a class="cv-download-btn" href="{{ page.cv_pdf | prepend: 'assets/pdf/' | relative_url}}" target="_blank" rel="noopener noreferrer">
            <i class="fas fa-download" aria-hidden="true"></i> Download CV (PDF)
        </a>
    </div>
    <div class="embed-responsive embed-responsive-us-letter pdf-outline">
        <div class="embed-responsive-item" id="pdf-viewer" style="overflow-y: scroll; overflow-x: hidden; scrollbar-gutter: stable;">
            <!-- Pages will be appended here -->
        </div>
    </div>
</div>
