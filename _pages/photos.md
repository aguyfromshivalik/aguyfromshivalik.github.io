---
layout: page
title: Memories
permalink: /memories/
description: Places and people along the way.
nav: true
nav_order: 5
photo_viewer: true
---

{% for place in site.data.photos %}
<section class="place" aria-labelledby="place-{{ place.id }}">
<header>
<div>
<h2 id="place-{{ place.id }}">{{ place.title }}</h2>
{% if place.subtitle %}<p>{{ place.subtitle }}</p>{% endif %}
</div>
</header>
{% if place.photos.size > 0 %}
<div class="carousel" data-carousel>
<div class="strip" data-deck>
{% for photo in place.photos %}
{% capture file %}/assets/img/memories/{{ place.id }}/{{ photo.file }}{% endcapture %}
<figure class="photo" style="--ratio: {{ photo.width | times: 1.0 | divided_by: photo.height | round: 4 }}">
<a href="{{ file | relative_url }}" data-photo="{{ place.id }}" data-caption="{{ photo.alt | escape }}">
{% include picture.liquid path=file alt=photo.alt width=photo.width height=photo.height sizes="(max-width: 44rem) 78vw, 36rem" %}
</a>
<figcaption>{{ photo.alt }}</figcaption>
</figure>
{% endfor %}
</div>
{% if place.photos.size > 1 %}
<button type="button" class="carousel-arrow carousel-previous" data-previous aria-label="Previous photo of {{ place.title }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3l-9 9 9 9"/></svg></button>
<button type="button" class="carousel-arrow carousel-next" data-next aria-label="Next photo of {{ place.title }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3l9 9-9 9"/></svg></button>
<div class="carousel-dots" data-dots>
{% for photo in place.photos %}<button type="button" aria-label="Photo {{ forloop.index }} of {{ forloop.length }}"></button>{% endfor %}
<button type="button" class="carousel-play" data-play aria-label="Pause the moving photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="sign-pause" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/><path class="sign-play" d="M8 5l11 7-11 7z"/></svg></button>
</div>
{% endif %}
<p class="carousel-caption" data-carousel-caption>{{ place.photos.first.alt }}</p>
</div>
{% else %}
<p>Photos coming soon.</p>
{% endif %}
</section>
{% endfor %}
