---
layout: page
title: Others
permalink: /others/
description: Life outside of the lab
nav: true
nav_order: 6
---

<div class="tiles">
{% assign sections = site.pages | where: "others_section", true | sort: "others_order" %}
{% for section in sections %}
<a class="tile" href="{{ section.url | relative_url }}">
<div class="tile-picture">
{% if section.preview == "shelf" %}
{% assign books = site.shelf | sort: "order" %}
{% for book in books limit: 3 %}
{% include picture.liquid path=book.cover alt="" class="tile-cover" sizes="7rem" %}
{% endfor %}
{% elsif section.preview == "quotes" %}
{% assign quotes = site.quotes | sort: "date" | reverse %}
<blockquote{% if quotes.first.lang %} lang="{{ quotes.first.lang }}"{% endif %}>{{ quotes.first.content }}</blockquote>
{% else %}
<img src="{{ section.img | relative_url }}" alt="">
{% endif %}
</div>
<h2>{{ section.title }}</h2>
</a>
{% endfor %}
</div>
