---
layout: page
permalink: /animations/
title: Animations
description: Results from my papers, set in motion.
nav: true
nav_order: 3.5 # between Publications and News
animations: true # loads the scripts for the players below
seo_description: Animations made from the published reaction dynamics results of Ajay M. Rawat, starting with H + LiH+.
---

<section class="research-row animation" id="roaming">
<div>
<h2>A reaction that takes its time</h2>
<p class="reaction">H + LiH<sup>+</sup> &rarr; H<sub>2</sub> + Li<sup>+</sup></p>
<p>One collision, in which the two hydrogen atoms roam around Li<sup>+</sup> for more than two picoseconds before they leave together.</p>
</div>
<div>
{% include roaming_player.liquid %}
<p class="small">
  A classical trajectory from <a href="{{ '/assets/pdf/thesis.pdf' | relative_url }}#page=104">my PhD thesis</a>
  (Figure 3.29a), redrawn from its three interatomic distances. The figure does not record orientation, so the
  direction of travel is a drawing choice.
</p>
</div>
</section>

<section class="research-row animation" id="directions">
<div>
<h2>Which way does H<sub>2</sub> go?</h2>
<p class="reaction">H + LiH<sup>+</sup> &rarr; H<sub>2</sub> + Li<sup>+</sup></p>
<p>The same reaction many times over, at eight collision energies. The faster H arrives, the more reactions are direct, over within 90&nbsp;femtoseconds. H<sub>2</sub> prefers to carry on the way H was travelling.</p>
</div>
<div>
{% include directions_player.liquid %}
<p class="small">
  The angles and the direct and indirect shares are classical trajectory results from
  <a href="{{ '/assets/pdf/thesis.pdf' | relative_url }}#page=94">my PhD thesis</a> (Figure 3.18), part of the study in
  <a href="{{ '/publications/' | relative_url }}#qct_qm_ajay"><i>J. Phys. Chem. A</i> 2023</a>.
  Each dot stands for one H<sub>2</sub>, placed to follow those results. The equal speeds, the small loops of the indirect
  collisions and the point of view are drawing choices, and the recoil of Li<sup>+</sup> is left out.
</p>
</div>
</section>
