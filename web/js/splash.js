// The Noisewater Labs splash, carried over as it is from its own page, plus a small still badge.
export const SPLASH = `<svg viewBox="-60 -60 1060 1035" role="img" aria-labelledby="nwl-nw-title">
<title id="nwl-nw-title">Noisewater Labs logo</title>
<defs>
<linearGradient id="nwl-gold" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#ffe08a"/>
<stop offset=".28" stop-color="#f2b928"/>
<stop offset=".55" stop-color="#ffd463"/>
<stop offset=".8" stop-color="#d99a16"/>
<stop offset="1" stop-color="#b97e0c"/>
</linearGradient>
<linearGradient id="nwl-goldText" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#fff0a8"/>
<stop offset=".2" stop-color="#f6c33d"/>
<stop offset=".45" stop-color="#c98a12"/>
<stop offset=".62" stop-color="#f9d36a"/>
<stop offset=".85" stop-color="#b97a0a"/>
<stop offset="1" stop-color="#e8ac2a"/>
</linearGradient>
<linearGradient id="nwl-sheenGrad" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#fff6d6" stop-opacity="0"/>
<stop offset=".5" stop-color="#fff6d6" stop-opacity=".85"/>
<stop offset="1" stop-color="#fff6d6" stop-opacity="0"/>
</linearGradient>
<radialGradient id="nwl-bloomGrad">
<stop offset="0" stop-color="#f2b928" stop-opacity=".45"/>
<stop offset="1" stop-color="#f2b928" stop-opacity="0"/>
</radialGradient>
<filter id="nwl-stone" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".0025 .055" numOctaves="5" seed="5" result="layers"/>
<feTurbulence type="fractalNoise" baseFrequency=".25 1.1" numOctaves="2" seed="11" result="grain"/>
<feTurbulence type="fractalNoise" baseFrequency=".003 .005" numOctaves="3" seed="17" result="tone"/>
<feTurbulence type="turbulence" baseFrequency=".0015 .09" numOctaves="2" seed="29" result="streak"/>
<feComposite in="layers" in2="grain" operator="arithmetic" k2=".85" k3=".22" result="h"/>
<feDiffuseLighting in="h" surfaceScale="3" diffuseConstant="1" lighting-color="#ffffff" result="lit">
<feDistantLight azimuth="265" elevation="58"/>
</feDiffuseLighting>
<feColorMatrix in="lit" type="matrix" values=".165 0 0 0 .012  0 .18 0 0 .016  0 0 .2 0 .022  0 0 0 0 1" result="slate"/>
<feColorMatrix in="tone" type="matrix" values="0 0 0 0 0  0 0 0 0 .01  0 0 0 0 .02  -1.6 0 0 0 .9" result="mottle"/>
<feColorMatrix in="streak" type="matrix" values="0 0 0 0 .42  0 0 0 0 .45  0 0 0 0 .5  -7 0 0 0 .3" result="streaks"/>
<feMerge result="stoneAll"><feMergeNode in="slate"/><feMergeNode in="streaks"/><feMergeNode in="mottle"/></feMerge>
<feComposite in="stoneAll" in2="SourceGraphic" operator="in"/>
</filter>
<radialGradient id="nwl-vig" cx=".42" cy=".38" r=".75">
<stop offset=".5" stop-color="#000" stop-opacity="0"/>
<stop offset="1" stop-color="#000" stop-opacity=".6"/>
</radialGradient>
<filter id="nwl-goldMetal" x="-8%" y="-8%" width="116%" height="124%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".012 .7" numOctaves="2" seed="4" result="brush"/>
<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="2" result="ham"/>
<feComposite in="brush" in2="ham" operator="arithmetic" k2=".35" k3=".75" result="bump"/>
<feSpecularLighting in="bump" surfaceScale="1" specularConstant="1" specularExponent="24" lighting-color="#fff3c4" result="spec">
<feDistantLight azimuth="225" elevation="50"/>
</feSpecularLighting>
<feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
<feColorMatrix in="bump" type="matrix" values="0 0 0 0 .18  0 0 0 0 .1  0 0 0 0 0  -.5 0 0 0 .3" result="shade"/>
<feComposite in="shade" in2="SourceAlpha" operator="in" result="shadeIn"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="ab"/>
<feSpecularLighting in="ab" surfaceScale="7" specularConstant="1.1" specularExponent="16" lighting-color="#fff4c8" result="bevel">
<feDistantLight azimuth="225" elevation="38"/>
</feSpecularLighting>
<feComposite in="bevel" in2="SourceAlpha" operator="in" result="bevelIn"/>
<feMerge result="metal"><feMergeNode in="SourceGraphic"/><feMergeNode in="shadeIn"/></feMerge>
<feComposite in="metal" in2="specIn" operator="arithmetic" k2="1" k3=".25" result="m1"/>
<feComposite in="m1" in2="bevelIn" operator="arithmetic" k2="1" k3=".7" result="m2"/>
<feComposite in="m2" in2="SourceAlpha" operator="in" result="m3"/>
<feDropShadow in="m3" dx="0" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".75"/>
</filter>
<filter id="nwl-emboss" x="-10%" y="-10%" width="120%" height="130%">
<feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".7"/>
</filter>
<filter id="nwl-glow" x="-20%" y="-20%" width="140%" height="140%">
<feGaussianBlur stdDeviation="4" result="b"/>
<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<clipPath id="nwl-nwClip">
<text x="130" y="635" font-family="Montserrat, Arial Black, sans-serif" font-weight="800" font-size="455" textLength="310" lengthAdjust="spacingAndGlyphs">N</text>
<text x="468" y="635" font-family="Montserrat, Arial Black, sans-serif" font-weight="800" font-size="455" textLength="378" lengthAdjust="spacingAndGlyphs">w</text>
</clipPath>
</defs>
<ellipse class="s-bloom" cx="470" cy="460" rx="620" ry="560" fill="url(#nwl-bloomGrad)"/>
<g>
<g class="s-panel-fill">
<path d="M48 22H892L918 48V867L892 893H48L22 867V48Z" fill="#151412"/>
<path d="M48 22H892L918 48V867L892 893H48L22 867V48Z" fill="#000" filter="url(#nwl-stone)"/>
<path d="M48 22H892L918 48V867L892 893H48L22 867V48Z" fill="url(#nwl-vig)"/>
<path d="M32 0H908L940 32V883L908 915H32L0 883V32Z" fill="none" stroke="#000" stroke-width="22" opacity=".35" transform="translate(0 4)"/>
</g>
<g filter="url(#nwl-goldMetal)">
<path class="s-draw" style="--t:.2s;--d:1.5s" pathLength="1" d="M470 0H908L940 32V883L908 915H32L0 883V32L32 0Z" fill="none" stroke="url(#nwl-gold)" stroke-width="11" stroke-linejoin="miter"/>
<path class="s-draw" style="--t:.5s;--d:1.4s" pathLength="1" d="M470 893H48L22 867V48L48 22H892L918 48V867L892 893Z" fill="none" stroke="url(#nwl-gold)" stroke-width="4" opacity=".9"/>
</g>
<g filter="url(#nwl-emboss)">
<path class="s-draw" filter="url(#nwl-goldMetal)" style="--t:1.5s;--d:.9s" pathLength="1"
d="M672 102L696 122V250Q696 280 726 280H812Q842 280 842 250V122L866 102"
fill="none" stroke="url(#nwl-gold)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
<rect class="s-bar" style="--t:2.15s" x="720" y="147" width="62" height="14" rx="7" fill="url(#nwl-gold)"/>
<rect class="s-bar" style="--t:2.3s"  x="740" y="177" width="78" height="15" rx="7.5" fill="#1fc98a" filter="url(#nwl-glow)"/>
<rect class="s-bar" style="--t:2.45s" x="740" y="207" width="68" height="15" rx="7.5" fill="#f1f1ec"/>
<rect class="s-bar" style="--t:2.6s"  x="720" y="238" width="46" height="14" rx="7" fill="url(#nwl-gold)"/>
</g>
<g filter="url(#nwl-goldMetal)">
<text class="s-letter" style="--t:2.55s" x="130" y="635" font-family="Montserrat, Arial Black, sans-serif" font-weight="800" font-size="455" textLength="310" lengthAdjust="spacingAndGlyphs" fill="url(#nwl-goldText)">N</text>
<text class="s-letter" style="--t:2.8s" x="468" y="635" font-family="Montserrat, Arial Black, sans-serif" font-weight="800" font-size="455" textLength="378" lengthAdjust="spacingAndGlyphs" fill="url(#nwl-goldText)">w</text>
</g>
<g clip-path="url(#nwl-nwClip)">
<g transform="skewX(-18)"><rect class="s-sheen" x="-200" y="250" width="260" height="420" fill="url(#nwl-sheenGrad)"/></g>
</g>
<g filter="url(#nwl-goldMetal)">
<text class="s-word" style="--t:3.25s" x="470" y="745" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="84" textLength="700" lengthAdjust="spacingAndGlyphs" fill="url(#nwl-goldText)">Noisewater Labs</text>
</g>
</g>
</svg>`;
export const BADGE = `<svg viewBox="-14 -14 968 943" aria-hidden="true"><defs><linearGradient id="nwb-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".28" stop-color="#f2b928"/><stop offset=".55" stop-color="#ffd463"/><stop offset=".8" stop-color="#d99a16"/><stop offset="1" stop-color="#b97e0c"/></linearGradient></defs><path d="M32 0H908L940 32V883L908 915H32L0 883V32Z" fill="#151412" stroke="url(#nwb-g)" stroke-width="26"/><path d="M672 102L696 122V250Q696 280 726 280H812Q842 280 842 250V122L866 102" fill="none" stroke="url(#nwb-g)" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/><path d="M742 205H796" stroke="#1fc98a" stroke-width="26" stroke-linecap="round"/><g fill="url(#nwb-g)" stroke="none" font-family="Montserrat,Arial Black,sans-serif" font-weight="800" font-size="455"><text x="130" y="660" textLength="310" lengthAdjust="spacingAndGlyphs">N</text><text x="468" y="660" textLength="378" lengthAdjust="spacingAndGlyphs">w</text></g></svg>`;
