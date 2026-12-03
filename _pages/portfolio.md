---
layout: page
title: Opera & Performance
nav_name: Opera
permalink: /portfolio/
description:
eyebrow: On stage
wide: true
nav: true
nav_order: 3
# Add / reorder performances here. `id` is the YouTube video id (the part after "watch?v=").
# The entry marked `featured: true` is the large video at the top (here and on the home page);
# the others appear in the grid below, in this order (roughly newest first, by YouTube publish date).
videos:
  - id: PLVmS267ejQ
    title: "I Want Magic"
    work: "A Streetcar Named Desire"
    composer: "André Previn"
  - id: IG2Yzd9xg_Y
    title: "Quando me’n vo’"
    work: "La bohème"
    composer: "Giacomo Puccini"
  - id: i0bu6Eizo8U
    title: "Ferry Sisters swing moment"
    portrait: true # vertical video: shown in an upright frame
    work: "The Eleanors"
    composer: "Jodi Goble"
    note: "World premiere · Savannah VOICE Festival"
  - id: W4Em3OzLVLA
    title: "A Night Mooring by Maple Bridge"
    work: "枫桥夜泊"
    composer: "Yinghai Li"
    note: "Chinese art song"
  - id: J_g5P9xa074
    title: "Bevo al tuo fresco sorriso"
    work: "La rondine"
    composer: "Giacomo Puccini"
    note: "Quartet · Live performance"
  - id: aBZVmhbrerA
    title: "Meine Lippen, sie küssen so heiß"
    work: "Giuditta"
    composer: "Franz Lehár"
  - id: h7CCMny7rqI
    title: "Godfather Death"
    featured: true
    work: "Transformations"
    composer: "Conrad Susa"
    note: "Orchestral · Live"
  - id: bAPj1S69O2c
    title: "Quando me’n vo’"
    work: "La bohème"
    composer: "Giacomo Puccini"
    note: "Live performance"
  - id: e34zCtESn_o
    title: "Transformations — full performance"
    cover: /assets/img/covers/transformations.jpg # optional: use this image instead of the YouTube thumbnail
    work: "Carnegie Mellon Opera"
    composer: "Conrad Susa"
    note: "Livestream · October 9, 2024"
---

{% assign featured = page.videos | where: "featured", true | first %}
{% unless featured %}{% assign featured = page.videos | first %}{% endunless %}

<div class="theatre">
  <!-- Featured -->
  <button
    class="poster poster--feature"
    type="button"
    data-video="{{ featured.id }}"
    data-title="{{ featured.title | escape }}"
    data-reveal="mask"
    data-tilt
  >
    {% if featured.cover %}
      <img src="{{ featured.cover | relative_url }}" alt="" loading="eager">
    {% else %}
      <img src="https://i.ytimg.com/vi/{{ featured.id }}/maxresdefault.jpg" data-yt="{{ featured.id }}" alt="" loading="eager">
    {% endif %}
    <span class="poster__shade"></span>
    <span class="poster__badge">Featured</span>
    <span class="poster__play" aria-hidden="true"><i></i></span>
    <span class="poster__meta">
      <small>{{ featured.composer }}{% if featured.work %} · {{ featured.work }}{% endif %}</small>
      <strong>{{ featured.title }}</strong>
      {% if featured.note %}<em>{{ featured.note }}</em>{% endif %}
    </span>
  </button>

  <!-- Programme -->
  <div class="section-head section-head--left" data-reveal>
    <p class="section-head__eyebrow">Programme</p>
    <h2 class="section-head__title">Selected performances</h2>
  </div>

  <div class="theatre__grid">
    {% assign n = 1 %}
    {% for v in page.videos %}
      {% if v.id == featured.id %}{% continue %}{% endif %}
      {% assign n = n | plus: 1 %}
      {% assign col = n | minus: 2 | modulo: 2 %}
      <div class="theatre__item{% if v.portrait %} theatre__item--portrait{% endif %}" data-drift="{% cycle '26', '-34', '-18', '30' %}">
      <button
        class="poster"
        type="button"
        data-video="{{ v.id }}"
        data-title="{{ v.title | escape }}"
        data-reveal
        data-tilt
        style="--d: {{ col }}"
      >
        <span class="poster__frame">
          {% if v.cover %}
            <img src="{{ v.cover | relative_url }}" alt="" loading="lazy">
          {% else %}
            <img src="https://i.ytimg.com/vi/{{ v.id }}/maxresdefault.jpg" data-yt="{{ v.id }}" alt="" loading="lazy">
          {% endif %}
          <span class="poster__shade"></span>
          <span class="poster__play" aria-hidden="true"><i></i></span>
          <span class="poster__num">{{ n | prepend: '0' | slice: -2, 2 }}</span>
        </span>
        <span class="poster__meta">
          <small>{{ v.composer }}{% if v.work %} · {{ v.work }}{% endif %}</small>
          <strong>{{ v.title }}</strong>
          {% if v.note %}<em>{{ v.note }}</em>{% endif %}
        </span>
      </button>
      </div>
    {% endfor %}
  </div>

  <p class="theatre__more" data-reveal>
    <a class="btn-stage btn-stage--ghost" href="https://www.youtube.com/@{{ site.data.socials.youtube_id }}" target="_blank" rel="noopener" data-magnetic>
      <span>More on YouTube</span><i class="btn-stage__arrow" aria-hidden="true">↗</i>
    </a>
  </p>
</div>
