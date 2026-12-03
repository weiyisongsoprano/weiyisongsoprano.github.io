---
layout: default
title: Contact
permalink: /contact/
fullbleed: true
hide_footer: true
nav: true
nav_order: 8
---

<section class="contact">
  <div class="contact__img" style="background-image: url('{{ '/assets/img/prof_pic_2.jpg' | relative_url }}');"></div>
  <div class="contact__shade"></div>

  <div class="contact__panel">
    {% include contact_form.liquid %}
  </div>
</section>
