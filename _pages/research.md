---
layout: page
permalink: /research/
title: Research
description: Reaction dynamics, potential energy surfaces, and a bit of machine learning.
nav: true
nav_order: 2
surface: true # loads the script for the surface figure
seo_description: How Ajay M. Rawat studies chemical reactions, from building potential energy surfaces to quantum and classical state-to-state dynamics.
---

<div class="research-page">

<p class="research-lead">
  Chemical reactions begin with a collision. Most collisions bounce or reshuffle energy;
  a few remake the molecules. I study that last case&mdash;how atoms and small molecules
  rearrange on a potential energy surface&mdash;with classical trajectories, quantum
  wave packets, and tools that make those surfaces easier to build and explore.
</p>

<section class="research-row">
<h2>From surface to dynamics</h2>
<div>

<p>
  To follow a reaction, you need the potential energy of the system at every geometry
  the atoms visit. Fitting that landscape into a usable potential energy surface (PES)
  is the bottleneck; running the dynamics on it is the payoff. My PhD work at the
  University of Hyderabad centered on atom&ndash;diatom reactions
  (systems such as H&nbsp;+&nbsp;LiH<sup>+</sup> and He&nbsp;+&nbsp;LiH<sup>+</sup>):
  constructing PESs, then computing state-to-state cross sections and rates with
  time-dependent quantum mechanics and quasi-classical trajectories.
</p>

<p>
  That line of work also asked finer questions&mdash;how reagent vibration and rotation
  steer the outcome, when quantum interference shows up in the mechanism, and how
  isotopic substitution changes the picture.
</p>
</div>
</section>

<div class="surface-block">
{% include surface_player.liquid %}
<p class="small">
  Potential energy surface and classical dynamics of HeLiH<sup>+</sup> in the collinear arrangement He&ndash;Li&ndash;H. Model surface:
  pair potentials and long-range terms with the parameters of <a href="{{ '/assets/pdf/thesis.pdf' | relative_url }}#page=119">Chapter&nbsp;4 of the thesis</a>,
  plus an induced-dipole three-body term. The surface fitted to <i>ab initio</i> energies is reported in
  <a href="{{ '/publications/' | relative_url }}#pes_ajay"><i>J.&nbsp;Chem.&nbsp;Phys.</i> 2024</a>. Trajectories run on the model surface and start from the
  zero-point level of the diatom; the outcome counts are illustrative. 1&nbsp;a<sub>0</sub> = 0.529&nbsp;&Aring;.
</p>
</div>

<section class="research-row research-sub">
<h3>Why lithium</h3>
<div>

<p>
  Lithium was among the few elements made just after the Big Bang. LiH<sup>+</sup> and
  LiHe<sup>+</sup> are part of the small set of molecules it went on to form, and how fast
  they react with hydrogen and helium affects how much of them there could have been.
</p>
</div>
</section>

<section class="research-row research-sub">
<h3>A reaction that takes its time</h3>
<div>
<p class="reaction">H + LiH<sup>+</sup> &rarr; H<sub>2</sub> + Li<sup>+</sup></p>
<p>
  This reaction destroys LiH<sup>+</sup>. Nothing stands in the way: there is no energy barrier, and about
  4.4&nbsp;eV is released. Even so, some collisions do not react straight away. In one of them the two hydrogen
  atoms roam around Li<sup>+</sup> for more than two picoseconds before they leave together as H<sub>2</sub>.
</p>
<p><a class="button-link" href="{{ '/animations/' | relative_url }}#roaming">Watch the collision</a></p>
</div>
</section>

<h2>What I focus on</h2>

<div class="research-themes">
  <section id="surfaces">
    <div class="theme-head">
      <h3>Potential energy surfaces</h3>
      <p>Analytical and data-driven representations that are accurate enough for dynamics and fast enough to evaluate on the fly.</p>
    </div>
    <ul>
      <li>
        <img src="{{ '/assets/img/publication_preview/jcp_2024_pes.jpg' | relative_url }}" alt="" loading="lazy" decoding="async">
        <div>
          <h4>A new surface for HeLiH<sup>+</sup>, and different rates</h4>
          <p>Fitted with a neural network and Aguado&ndash;Paniagua functions with an RMS error of 1.8&nbsp;meV against the ab initio energies. The cross sections and rate constants for He&nbsp;+&nbsp;LiH<sup>+</sup> differ clearly from the earlier study, which appears to trace back to how collisions that break everything apart are counted.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#pes_ajay"><i>J. Chem. Phys.</i> 2024</a></p>
        </div>
      </li>
      <li class="no-figure">
        
        <div>
          <h4>Can a machine-learning expansion do the same job?</h4>
          <p>Jacobi&ndash;Legendre polynomials come from machine-learned force fields. For HeLiH<sup>+</sup> and HSO they fit the short and medium range to a few meV; the long range is still hard for them.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#jacobi_legendre_2026"><i>Theor. Chem. Acc.</i>, accepted 2026</a></p>
        </div>
      </li>
    </ul>
  </section>
  <section id="dynamics">
    <div class="theme-head">
      <h3>State-to-state reaction dynamics</h3>
      <p>Quantum and classical treatments of small reactive systems, with an eye on energy disposal, product distributions, and mechanism.</p>
    </div>
    <ul>
      <li>
        <img src="{{ '/assets/img/publication_preview/pccp_2021.jpg' | relative_url }}" alt="" loading="lazy" decoding="async">
        <div>
          <h4>Slow collisions wander, fast ones go direct</h4>
          <p>In H&nbsp;+&nbsp;LiH<sup>+</sup> most low-energy reactions are indirect, some of them <a href="{{ '/animations/' | relative_url }}#roaming">roaming</a>. Around 0.1&nbsp;eV the <a href="{{ '/animations/' | relative_url }}#directions">direct route</a> takes over.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#jks_lih2p_int"><i>Phys. Chem. Chem. Phys.</i> 2021</a> and <a href="{{ '/publications/' | relative_url }}#qct_qm_ajay"><i>J. Phys. Chem. A</i> 2023</a></p>
        </div>
      </li>
      <li>
        <img src="{{ '/assets/img/publication_preview/jpca2023.gif' | relative_url }}" alt="" loading="lazy" decoding="async">
        <div>
          <h4>For this reaction, classical mechanics is enough</h4>
          <p>Quasi-classical trajectories follow the exact quantum results closely, even state by state, at a much lower cost. Replacing H by D changes the reactivity, in step with the skew angle of the surface.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#qct_qm_ajay"><i>J. Phys. Chem. A</i> 2023</a></p>
        </div>
      </li>
      <li>
        <img src="{{ '/assets/img/publication_preview/jcp_2025.png' | relative_url }}" alt="" loading="lazy" decoding="async">
        <div>
          <h4>Resonances in H&nbsp;+&nbsp;LiHe<sup>+</sup></h4>
          <p>The well in the surface leaves rich resonances in the reaction probabilities. Dissociation opens at only about 0.075&nbsp;eV and visibly changes the outcome.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#amsr_sm"><i>J. Chem. Phys.</i> 2025</a></p>
        </div>
      </li>
      <li>
        <img src="{{ '/assets/img/publication_preview/jcp_2026_rovib.jpg' | relative_url }}" alt="" loading="lazy" decoding="async">
        <div>
          <h4>Vibration matters, rotation much less</h4>
          <p>Exciting the vibration of LiH<sup>+</sup> clearly affects He&nbsp;+&nbsp;LiH<sup>+</sup>; exciting its rotation has only a mild effect.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#sasrm_jcp"><i>J. Chem. Phys.</i> 2026</a></p>
        </div>
      </li>
    </ul>
  </section>
  <section id="tools">
    <div class="theme-head">
      <h3>Tools and ML in chemistry</h3>
      <p>Software for exploring 3D landscapes, and broader interest in where machine learning helps (and where it should stay out of the way).</p>
    </div>
    <ul>
      <li>
        <img src="{{ '/assets/img/publication_preview/jcc_2026_pestrotter.jpg' | relative_url }}" alt="" loading="lazy" decoding="async">
        <div>
          <h4>PES-trotter: walk on the surface</h4>
          <p>An open-source application to walk or fly over an energy landscape, find its critical points and ride along a trajectory. It runs on a computer, on a phone or in the browser.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#epamsr_jcc"><i>J. Comput. Chem.</i> 2026</a></p>
        </div>
      </li>
      <li class="no-figure">
        
        <div>
          <h4>Atoms and bonds are there in the electron density</h4>
          <p>Simple machine-learning models can recognise the chemical character of atoms and bonds from the density alone, with 98% and 99% accuracy.</p>
          <p class="theme-papers"><a href="{{ '/publications/' | relative_url }}#chemical_concepts_ai_2026">Preprint, 2026</a></p>
        </div>
      </li>
    </ul>
  </section>
</div>

<section class="research-row">
<h2>Now</h2>
<div>

<p>
  At the University of Padova I work with
  <a href="https://sites.google.com/view/sergio-rampino/home">Dr.&nbsp;Sergio Rampino</a>
  on reaction dynamics and on making PES analysis more interactive and portable.
  Details and papers live on the
  <a href="{{ '/publications/' | relative_url }}">Publications</a> page.
</p>
</div>
</section>

</div>
