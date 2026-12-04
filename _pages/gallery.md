---
layout: page
title: Gallery
permalink: /gallery/
description:
eyebrow: Moments
wide: true
nav: true
nav_order: 5
# Photos listed here (file name without extension) are not shown in the gallery (the files stay in assets/pics).
hide:
  - WechatIMG27550
  - WechatIMG27547
  - WechatIMG27566
  - WechatIMG27572
  - IMG_3346 # near-duplicate of IMG_5960 (same moment); the vertical frame is kept
  - "Screenshot 2025-03-01 at 11.37.11"
# Photos whose watermark goes in the top-left corner instead of the bottom-right
# (re-run bin/prepare-gallery after changing this list).
watermark_top_left:
  - WechatIMG27557
  - IMG_5942
  - IMG_3347
  - boheme_musetta_cafe
  - boheme_musetta_lifted
  - IMG_5947
  - IMG_5946
  - IMG_5944
  - "IMG_3080"
  - "IMG_3082"
  - "IMG_6536"
  - "IMG_0592"
  - "IMG_0598"
  - "IMG_0969"
  - "IMG_0144"
  - "portrait_white_seated"
  - "WechatIMG27549"
  - "WechatIMG27561"
  - "WechatIMG27569"
  - "WechatIMG27552"
  - "WechatIMG27573"
  - "WechatIMG27576"
  - "WechatIMG27578"
  - "WechatIMG27577"
  - "IMG_3067"
  - "WechatIMG27554"
  - "portrait_white_shoulder"
  - "WechatIMG27571"
  - "WechatIMG27579"
  - "WechatIMG27556"
# Photos listed here are shown large, on their own row, as "pauses" between the columns
# (they stay at their normal place in the order). Landscape photos work best.
feature:
  - WechatIMG27551 # opener
  - "IMG_3345 2"
  - boheme_musetta_lifted # closes the opera section
  - IMG_0969 # closes the concert section
# Studio portraits: laid out together as their own designed spread (large / small, staggered).
# The 1st and 6th in the gallery order below are the two large ones.
portraits:
  - portrait_warm_closeup
  - headshot_sofa
  - portrait_sofa_smile
  - portrait_white_shoulder
  - headshot_white_hand
  - portrait_white_seated
  - headshot_white_closeup
  - portrait_white_smile
# The gallery order, grouped by kind of photo (and by colour tone within each group).
# File names without extension. Photos not listed here are added at the end.
order:
  # Opera on stage — dark, then violet and blue light
  - "WechatIMG27551"
  - "IMG_5960"
  - "IMG_3345 2"
  - "IMG_5947"
  - "IMG_5946"
  - "IMG_5942"
  - "IMG_3347"
  - "IMG_5945"
  - "IMG_5944"
  - "boheme_musetta_cafe"
  - "boheme_musetta_lifted"
  # Concerts and recitals, kept together — dark, wine, warm hall, then the white recital stage
  - "DSC_6819"
  - "WechatIMG27565"
  - "IMG_3068"
  - "IMG_3069"
  - "IMG_3067"
  - "IMG_3080"
  - "IMG_3081"
  - "IMG_3082"
  - "IMG_3083"
  - "IMG_6536"
  - "Screenshot 2025-03-01 at 17.37.03"
  - "IMG_0592"
  - "IMG_0598"
  - "IMG_0969"
  # Offstage, on her own
  - "IMG_0960"
  - "IMG_0144"
  - "IMG_2877"
  # Studio portraits
  - "portrait_warm_closeup"
  - "headshot_sofa"
  - "portrait_sofa_smile"
  - "portrait_white_shoulder"
  - "headshot_white_hand"
  - "portrait_white_seated"
  - "headshot_white_closeup"
  - "portrait_white_smile"
  # Photos with other people — towards the back
  - "WechatIMG27571"
  - "WechatIMG27549"
  - "WechatIMG27579"
  - "WechatIMG27553"
  - "WechatIMG27570"
  # Hosting / microphone photos (kept at the end) — dark, reds, warm, green, blue, violet
  - "WechatIMG27567"
  - "WechatIMG27561"
  - "WechatIMG27556"
  - "WechatIMG27555"
  - "WechatIMG27568"
  - "WechatIMG27569"
  - "WechatIMG27575"
  - "WechatIMG27574"
  - "WechatIMG27557"
  - "WechatIMG27558"
  - "WechatIMG27562"
  - "WechatIMG27560"
  - "WechatIMG27563"
  - "WechatIMG27564"
  - "WechatIMG27554"
  - "WechatIMG27548"
  - "WechatIMG27573"
  - "WechatIMG27552"
  - "WechatIMG27559"
  - "WechatIMG27576"
  - "WechatIMG27578"
  - "WechatIMG27577"
---

<!--
  Gallery photos live in assets/pics/ as web-sized, watermarked copies.
  To add photos: put the full-resolution originals in _originals/pics/ (kept off the
  website and out of git), then run  bin/prepare-gallery  and rebuild.
-->

{% assign all_pics = site.static_files | where_exp: "f", "f.path contains '/assets/pics/'" | sort: "name" %}
{% assign pics = "" | split: "" %}
{% for pic in all_pics %}
  {% unless page.hide contains pic.basename %}{% assign pics = pics | push: pic %}{% endunless %}
{% endfor %}

<div class="photo-gallery" data-lightbox-group>
  {% comment %} Order: page.order (as listed), then any photo not listed, by file name. {% endcomment %}
  {% assign ordered = "" | split: "" %}
  {% for name in page.order %}
    {% for pic in pics %}
      {% if pic.basename == name %}{% assign ordered = ordered | push: pic %}{% endif %}
    {% endfor %}
  {% endfor %}
  {% for pic in pics %}
    {% unless page.order contains pic.basename %}{% assign ordered = ordered | push: pic %}{% endunless %}
  {% endfor %}

  {% assign n = 0 %}
  {% for pass in (1..1) %}
    {% for pic in ordered %}
      {% assign n = n | plus: 1 %}
      {% assign sz = site.data.gallery_sizes[pic.basename] %}
      <button type="button" class="photo-card{% if page.feature contains pic.basename %} photo-card--feature{% endif %}{% if page.portraits contains pic.basename %} photo-card--portrait{% endif %}" data-full="{{ pic.path | relative_url }}"{% if sz %} data-ratio="{{ sz[1] | times: 1.0 | divided_by: sz[0] | round: 4 }}"{% endif %} data-lightbox data-reveal style="--d: {{ n | modulo: 3 }}" aria-label="Open photograph {{ n }}">
        <img src="{{ pic.path | relative_url }}" alt="Weiyi Song — photograph {{ n }}" {% if sz %}width="{{ sz[0] }}" height="{{ sz[1] }}" {% endif %}loading="lazy" decoding="async" draggable="false">
        <span class="photo-card__num">{{ n | prepend: '00' | slice: -2, 2 }}</span>
      </button>
    {% endfor %}
  {% endfor %}
</div>
