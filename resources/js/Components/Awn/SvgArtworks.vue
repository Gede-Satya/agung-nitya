<script setup lang="ts">
defineProps<{
  variant: 'server' | 'printer' | 'system' | 'household' | 'horizon';
}>();
</script>

<template>
  <!-- Isometric Multi-Tier Server Rack Stack -->
  <svg
    v-if="variant === 'server'"
    viewBox="0 0 800 560"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <pattern id="awn-srv-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#DCE6F0" stroke-opacity="0.06" stroke-width="1" />
      </pattern>
      <linearGradient id="awn-srv-glow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1D4ED8" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#0F1A2E" stop-opacity="0" />
      </linearGradient>
    </defs>
    <rect width="800" height="560" fill="#0F1A2E" />
    <rect width="800" height="560" fill="url(#awn-srv-grid)" />
    <circle cx="430" cy="260" r="240" fill="url(#awn-srv-glow)" />

    <!-- Floor isometric plane -->
    <g stroke="#5B6B7F" stroke-opacity="0.35" stroke-width="1">
      <polygon points="400,470 660,340 400,210 140,340" fill="#0B1220" fill-opacity="0.55" />
      <line x1="205" y1="307.5" x2="465" y2="437.5" />
      <line x1="270" y1="275" x2="530" y2="405" />
      <line x1="335" y1="242.5" x2="595" y2="372.5" />
      <line x1="205" y1="372.5" x2="465" y2="242.5" />
      <line x1="270" y1="405" x2="530" y2="275" />
      <line x1="335" y1="437.5" x2="595" y2="307.5" />
    </g>

    <!-- Rear Rack Unit -->
    <g>
      <polygon points="470,130 575,182 575,355 470,303" fill="#101E38" stroke="#5B6B7F" stroke-width="1.2" />
      <polygon points="390,170 470,130 470,303 390,343" fill="#0D182C" stroke="#5B6B7F" stroke-width="1.2" />
      <polygon points="390,170 470,130 575,182 495,222" fill="#172846" stroke="#DCE6F0" stroke-opacity="0.35" stroke-width="1.2" />
      <!-- Rear blades -->
      <g v-for="i in 6" :key="'r' + i">
        <line
          :x1="482"
          :y1="158 + i * 25"
          :x2="562"
          :y2="198 + i * 25"
          stroke="#DCE6F0"
          stroke-opacity="0.28"
          stroke-width="1"
        />
        <circle :cx="492" :cy="155 + i * 25" r="2.6" fill="#3B82F6" :fill-opacity="i % 2 === 0 ? 0.95 : 0.45" />
      </g>
    </g>

    <!-- Primary Foreground Rack Unit -->
    <g>
      <polygon points="365,120 495,185 495,410 365,345" fill="#14233F" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="1.4" />
      <polygon points="265,170 365,120 365,345 265,395" fill="#0E1B31" stroke="#5B6B7F" stroke-width="1.2" />
      <polygon points="265,170 365,120 495,185 395,235" fill="#1C3156" stroke="#DCE6F0" stroke-opacity="0.5" stroke-width="1.4" />

      <!-- Rack blade bays -->
      <g v-for="i in 7" :key="'m' + i">
        <polygon
          :points="`376,${144 + i * 27} 484,${198 + i * 27} 484,${214 + i * 27} 376,${160 + i * 27}`"
          fill="#0B1220"
          stroke="#5B6B7F"
          stroke-opacity="0.6"
          stroke-width="1"
        />
        <line
          :x1="396"
          :y1="162 + i * 27"
          :x2="454"
          :y2="191 + i * 27"
          stroke="#DCE6F0"
          stroke-opacity="0.32"
          stroke-dasharray="4 4"
          stroke-width="1.2"
        />
        <circle :cx="386" :cy="157 + i * 27" r="2.8" fill="#3B82F6" />
        <circle :cx="468" :cy="198 + i * 27" r="2" fill="#3B82F6" :fill-opacity="i === 3 || i === 5 ? 0.95 : 0.35" />
      </g>

      <!-- Side vents -->
      <g stroke="#5B6B7F" stroke-opacity="0.4" stroke-width="1">
        <line v-for="v in 9" :key="'v' + v" :x1="285" :y1="190 + v * 19" :x2="345" :y2="160 + v * 19" />
      </g>
    </g>

    <!-- Companion Compute Node -->
    <g>
      <polygon points="565,305 635,340 635,405 565,370" fill="#13223D" stroke="#DCE6F0" stroke-opacity="0.4" stroke-width="1.2" />
      <polygon points="515,330 565,305 565,370 515,395" fill="#0D182C" stroke="#5B6B7F" stroke-width="1.1" />
      <polygon points="515,330 565,305 635,340 585,365" fill="#1B2E52" stroke="#DCE6F0" stroke-opacity="0.4" stroke-width="1.2" />
      <circle cx="580" cy="342" r="2.6" fill="#3B82F6" />
      <line x1="590" y1="347" x2="622" y2="363" stroke="#DCE6F0" stroke-opacity="0.4" stroke-width="1.4" />
    </g>

    <!-- Connection bus lines -->
    <g fill="none" stroke="#3B82F6" stroke-width="1.5" stroke-opacity="0.7">
      <polyline points="495,355 540,378 565,365" />
      <circle cx="495" cy="355" r="3" fill="#3B82F6" />
      <circle cx="565" cy="365" r="3" fill="#3B82F6" />
    </g>

    <!-- Technical callout frame & ticks -->
    <g stroke="#DCE6F0" stroke-opacity="0.24" stroke-width="1" fill="none">
      <path d="M120 92 H152 M120 92 V124" />
      <path d="M680 92 H648 M680 92 V124" />
      <path d="M120 468 H152 M120 468 V436" />
      <path d="M680 468 H648 M680 468 V436" />
      <line x1="218" y1="120" x2="255" y2="120" />
      <line x1="218" y1="395" x2="255" y2="395" />
      <line x1="230" y1="120" x2="230" y2="395" stroke-dasharray="3 5" />
    </g>
    <g fill="#DCE6F0" fill-opacity="0.48" font-family="Inter Tight, sans-serif" font-size="11" letter-spacing="2">
      <text x="164" y="106">ISO-RACK / MOD-01</text>
      <text x="580" y="458">AWN-SPEC</text>
    </g>
  </svg>

  <!-- Technical Multifunction Printer & Precision Sheet Flow -->
  <svg
    v-else-if="variant === 'printer'"
    viewBox="0 0 800 560"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <pattern id="awn-prt-grid" width="36" height="36" patternUnits="userSpaceOnUse">
        <path d="M36 0H0V36" fill="none" stroke="#DCE6F0" stroke-opacity="0.06" stroke-width="1" />
      </pattern>
    </defs>
    <rect width="800" height="560" fill="#0F1A2E" />
    <rect width="800" height="560" fill="url(#awn-prt-grid)" />

    <!-- Blueprint floor guide -->
    <polygon points="400,455 670,325 400,195 130,325" fill="#0B1220" fill-opacity="0.5" stroke="#5B6B7F" stroke-opacity="0.35" stroke-width="1" />

    <!-- Output sheets fanning gently along precision rail -->
    <g stroke="#DCE6F0" stroke-width="1">
      <polygon points="150,356 260,304 335,340 225,392" fill="#172846" stroke-opacity="0.42" />
      <polygon points="175,344 285,292 360,328 250,380" fill="#1B3054" stroke-opacity="0.55" />
      <line x1="205" y1="342" x2="275" y2="309" stroke="#DCE6F0" stroke-opacity="0.35" />
      <line x1="220" y1="350" x2="290" y2="317" stroke="#DCE6F0" stroke-opacity="0.35" />
      <line x1="235" y1="358" x2="282" y2="336" stroke="#3B82F6" stroke-opacity="0.8" />
    </g>

    <!-- Main MFP chassis -->
    <g>
      <polygon points="330,175 490,98 625,164 465,241" fill="#1D3257" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="1.4" />
      <polygon points="330,175 465,241 465,375 330,309" fill="#0E1B31" stroke="#5B6B7F" stroke-width="1.2" />
      <polygon points="465,241 625,164 625,298 465,375" fill="#142442" stroke="#DCE6F0" stroke-opacity="0.45" stroke-width="1.2" />

      <!-- Paper output recess -->
      <polygon points="348,246 446,294 446,316 348,268" fill="#0B1220" stroke="#5B6B7F" stroke-opacity="0.7" stroke-width="1" />

      <!-- Lower dual paper drawers -->
      <polygon points="484,270 606,211 606,244 484,303" fill="#0B1220" stroke="#5B6B7F" stroke-opacity="0.7" stroke-width="1" />
      <polygon points="484,312 606,253 606,286 484,345" fill="#0B1220" stroke="#5B6B7F" stroke-opacity="0.7" stroke-width="1" />
      <line x1="532" y1="264" x2="558" y2="251" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="2" />
      <line x1="532" y1="306" x2="558" y2="293" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="2" />

      <!-- Top ADF scanner lid -->
      <polygon points="355,148 485,85 590,136 460,199" fill="#213A63" stroke="#DCE6F0" stroke-opacity="0.6" stroke-width="1.2" />
      <polygon points="355,148 460,199 460,217 355,166" fill="#101E38" stroke="#5B6B7F" stroke-width="1" />
      <polygon points="460,199 590,136 590,154 460,217" fill="#152746" stroke="#5B6B7F" stroke-width="1" />

      <!-- Status strip & control panel -->
      <polygon points="478,225 538,196 558,206 498,235" fill="#0B1220" stroke="#3B82F6" stroke-width="1.3" />
      <circle cx="500" cy="224" r="2.8" fill="#3B82F6" />
      <line x1="510" y1="219" x2="540" y2="205" stroke="#DCE6F0" stroke-opacity="0.5" stroke-width="1.2" />
    </g>

    <!-- Precision feed dashed arcs -->
    <g fill="none" stroke="#3B82F6" stroke-opacity="0.65" stroke-width="1.3" stroke-dasharray="4 4">
      <path d="M350 258 C295 280 265 296 225 316" />
      <path d="M398 128 C448 104 495 104 548 130" />
    </g>

    <!-- Registration crosshairs -->
    <g stroke="#DCE6F0" stroke-opacity="0.28" stroke-width="1">
      <path d="M120 92 H152 M120 92 V124" />
      <path d="M680 92 H648 M680 92 V124" />
      <path d="M120 468 H152 M120 468 V436" />
      <path d="M680 468 H648 M680 468 V436" />
      <circle cx="645" cy="145" r="10" fill="none" />
      <line x1="630" y1="145" x2="660" y2="145" />
      <line x1="645" y1="130" x2="645" y2="160" />
    </g>
    <g fill="#DCE6F0" fill-opacity="0.48" font-family="Inter Tight, sans-serif" font-size="11" letter-spacing="2">
      <text x="164" y="106">PRINT-UNIT / MOD-02</text>
      <text x="562" y="458">SHEET-FLOW</text>
    </g>
  </svg>

  <!-- Modular IT System Topology & Reverse-Engineering Blueprint -->
  <svg
    v-else-if="variant === 'system'"
    viewBox="0 0 800 560"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <pattern id="awn-sys-grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="#DCE6F0" stroke-opacity="0.06" stroke-width="1" />
      </pattern>
    </defs>
    <rect width="800" height="560" fill="#0F1A2E" />
    <rect width="800" height="560" fill="url(#awn-sys-grid)" />

    <!-- Outer architecture frame -->
    <rect x="132" y="114" width="536" height="332" rx="12" fill="#0B1220" fill-opacity="0.45" stroke="#5B6B7F" stroke-opacity="0.38" stroke-dasharray="6 6" />

    <!-- Bus connections -->
    <g fill="none" stroke="#3B82F6" stroke-width="1.6" stroke-opacity="0.72">
      <path d="M272 200 H345 V260 H352" />
      <path d="M272 360 H345 V300 H352" />
      <path d="M448 260 H480 V192 H528" />
      <path d="M448 280 H528" />
      <path d="M448 300 H480 V368 H528" />
    </g>
    <g fill="#3B82F6">
      <circle cx="345" cy="200" r="3" />
      <circle cx="345" cy="360" r="3" />
      <circle cx="480" cy="192" r="3" />
      <circle cx="480" cy="280" r="3" />
      <circle cx="480" cy="368" r="3" />
    </g>

    <!-- Left input nodes -->
    <g>
      <rect x="160" y="160" width="112" height="80" rx="8" fill="#13223D" stroke="#DCE6F0" stroke-opacity="0.45" stroke-width="1.2" />
      <line x1="176" y1="184" x2="236" y2="184" stroke="#DCE6F0" stroke-opacity="0.6" stroke-width="2" />
      <line x1="176" y1="202" x2="252" y2="202" stroke="#5B6B7F" stroke-width="1.5" />
      <line x1="176" y1="218" x2="220" y2="218" stroke="#5B6B7F" stroke-width="1.5" />
      <circle cx="256" cy="184" r="3" fill="#3B82F6" />

      <rect x="160" y="320" width="112" height="80" rx="8" fill="#13223D" stroke="#DCE6F0" stroke-opacity="0.45" stroke-width="1.2" />
      <rect x="176" y="340" width="24" height="24" rx="4" fill="#0B1220" stroke="#3B82F6" stroke-width="1.2" />
      <line x1="210" y1="346" x2="254" y2="346" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="1.8" />
      <line x1="210" y1="360" x2="244" y2="360" stroke="#5B6B7F" stroke-width="1.4" />
      <line x1="176" y1="382" x2="252" y2="382" stroke="#5B6B7F" stroke-dasharray="4 3" stroke-width="1.2" />
    </g>

    <!-- Central Core Unit (layered stack) -->
    <g>
      <rect x="364" y="218" width="96" height="96" rx="10" fill="#101D35" stroke="#5B6B7F" stroke-opacity="0.5" stroke-width="1.2" />
      <rect x="358" y="226" width="96" height="96" rx="10" fill="#16294B" stroke="#DCE6F0" stroke-opacity="0.4" stroke-width="1.2" />
      <rect x="352" y="232" width="96" height="96" rx="10" fill="#1C345E" stroke="#3B82F6" stroke-width="1.8" />
      <circle cx="400" cy="280" r="22" fill="#0B1220" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="1.3" />
      <circle cx="400" cy="280" r="7" fill="#3B82F6" />
      <path d="M400 246 V258 M400 302 V314 M366 280 H378 M422 280 H434" stroke="#DCE6F0" stroke-opacity="0.5" stroke-width="1.3" />
    </g>

    <!-- Right subsystem blocks -->
    <g v-for="(y, idx) in [156, 244, 332]" :key="'sub' + idx">
      <rect x="528" :y="y" width="112" height="72" rx="8" fill="#13223D" stroke="#DCE6F0" stroke-opacity="0.45" stroke-width="1.2" />
      <circle cx="546" :cy="y + 22" r="3.5" :fill="idx === 1 ? '#3B82F6' : '#5B6B7F'" />
      <line x1="558" :y1="y + 22" x2="620" :y2="y + 22" stroke="#DCE6F0" stroke-opacity="0.55" stroke-width="1.8" />
      <line x1="544" :y1="y + 42" x2="612" :y2="y + 42" stroke="#5B6B7F" stroke-width="1.4" />
      <line x1="544" :y1="y + 54" x2="594" :y2="y + 54" stroke="#5B6B7F" stroke-width="1.4" />
    </g>

    <!-- Corner brackets -->
    <g stroke="#DCE6F0" stroke-opacity="0.28" stroke-width="1" fill="none">
      <path d="M120 92 H152 M120 92 V124" />
      <path d="M680 92 H648 M680 92 V124" />
      <path d="M120 468 H152 M120 468 V436" />
      <path d="M680 468 H648 M680 468 V436" />
    </g>
    <g fill="#DCE6F0" fill-opacity="0.48" font-family="Inter Tight, sans-serif" font-size="11" letter-spacing="2">
      <text x="164" y="106">TOPOLOGY / MOD-03</text>
      <text x="530" y="468">ARCH-REVERSE</text>
    </g>
  </svg>

  <!-- Architectural Modular Floorplan & Household/Office Facilities -->
  <svg
    v-else-if="variant === 'household'"
    viewBox="0 0 800 560"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <pattern id="awn-hh-grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="#DCE6F0" stroke-opacity="0.06" stroke-width="1" />
      </pattern>
    </defs>
    <rect width="800" height="560" fill="#0F1A2E" />
    <rect width="800" height="560" fill="url(#awn-hh-grid)" />

    <!-- Floorplan perimeter -->
    <rect x="148" y="128" width="504" height="304" fill="#0B1220" fill-opacity="0.58" stroke="#DCE6F0" stroke-opacity="0.5" stroke-width="2" />
    <!-- Interior partition walls -->
    <g stroke="#DCE6F0" stroke-opacity="0.38" stroke-width="1.5">
      <line x1="400" y1="128" x2="400" y2="270" />
      <line x1="148" y1="296" x2="320" y2="296" />
      <line x1="468" y1="296" x2="652" y2="296" />
    </g>
    <!-- Door swing arcs -->
    <g fill="none" stroke="#3B82F6" stroke-opacity="0.7" stroke-width="1.2" stroke-dasharray="4 3">
      <path d="M320 296 A44 44 0 0 1 364 340" />
      <path d="M400 270 A34 34 0 0 0 434 304" />
    </g>

    <!-- Zone A: Desk & Chair modules -->
    <g fill="#152746" stroke="#5B6B7F" stroke-width="1.2">
      <rect x="180" y="160" width="92" height="44" rx="4" />
      <rect x="284" y="160" width="92" height="44" rx="4" />
      <circle cx="226" cy="224" r="14" fill="#101E38" />
      <circle cx="330" cy="224" r="14" fill="#101E38" />
    </g>

    <!-- Zone B: Storage & Cabinet modules -->
    <g fill="#152746" stroke="#5B6B7F" stroke-width="1.2">
      <rect x="434" y="156" width="186" height="34" rx="3" />
      <line x1="496" y1="156" x2="496" y2="190" stroke="#DCE6F0" stroke-opacity="0.35" />
      <line x1="558" y1="156" x2="558" y2="190" stroke="#DCE6F0" stroke-opacity="0.35" />
      <rect x="454" y="218" width="146" height="52" rx="6" fill="#12213B" />
      <circle cx="527" cy="244" r="10" fill="none" stroke="#3B82F6" stroke-width="1.3" />
    </g>

    <!-- Zone C: Utility & Facility modules -->
    <g fill="#14233F" stroke="#5B6B7F" stroke-width="1.2">
      <rect x="180" y="330" width="110" height="72" rx="6" />
      <line x1="196" y1="350" x2="274" y2="350" stroke="#DCE6F0" stroke-opacity="0.4" />
      <line x1="196" y1="366" x2="274" y2="366" stroke="#DCE6F0" stroke-opacity="0.25" />
      <line x1="196" y1="382" x2="246" y2="382" stroke="#3B82F6" stroke-opacity="0.75" />

      <rect x="488" y="330" width="58" height="72" rx="4" />
      <rect x="562" y="330" width="58" height="72" rx="4" />
      <circle cx="517" cy="366" r="12" fill="#0B1220" stroke="#5B6B7F" />
      <circle cx="591" cy="366" r="12" fill="#0B1220" stroke="#3B82F6" stroke-opacity="0.85" />
    </g>

    <!-- Dimension ruler lines -->
    <g stroke="#DCE6F0" stroke-opacity="0.28" stroke-width="1">
      <path d="M120 92 H152 M120 92 V124" />
      <path d="M680 92 H648 M680 92 V124" />
      <path d="M120 468 H152 M120 468 V436" />
      <path d="M680 468 H648 M680 468 V436" />
      <line x1="148" y1="448" x2="652" y2="448" stroke-dasharray="3 4" />
      <line x1="148" y1="441" x2="148" y2="455" />
      <line x1="400" y1="441" x2="400" y2="455" />
      <line x1="652" y1="441" x2="652" y2="455" />
    </g>
    <g fill="#DCE6F0" fill-opacity="0.48" font-family="Inter Tight, sans-serif" font-size="11" letter-spacing="2">
      <text x="164" y="106">FACILITY / MOD-04</text>
      <text x="536" y="468">PLAN-MODULAR</text>
    </g>
  </svg>

  <!-- Closing Band Architectural Blueprint Horizon -->
  <svg
    v-else
    viewBox="0 0 1440 900"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <g stroke="#DCE6F0" stroke-opacity="0.12" stroke-width="1" fill="none">
      <!-- Horizon line -->
      <line x1="0" y1="490" x2="1440" y2="490" stroke-opacity="0.28" />

      <!-- Vanishing point perspective floor rays -->
      <line x1="720" y1="490" x2="-120" y2="900" />
      <line x1="720" y1="490" x2="140" y2="900" />
      <line x1="720" y1="490" x2="360" y2="900" />
      <line x1="720" y1="490" x2="550" y2="900" />
      <line x1="720" y1="490" x2="720" y2="900" />
      <line x1="720" y1="490" x2="890" y2="900" />
      <line x1="720" y1="490" x2="1080" y2="900" />
      <line x1="720" y1="490" x2="1300" y2="900" />
      <line x1="720" y1="490" x2="1560" y2="900" />

      <!-- Perspective horizontal depth lines -->
      <line x1="0" y1="520" x2="1440" y2="520" />
      <line x1="0" y1="560" x2="1440" y2="560" />
      <line x1="0" y1="615" x2="1440" y2="615" />
      <line x1="0" y1="688" x2="1440" y2="688" />
      <line x1="0" y1="782" x2="1440" y2="782" />
    </g>

    <!-- Distant structural elevation silhouettes -->
    <g fill="#0D192E" fill-opacity="0.55" stroke="#5B6B7F" stroke-opacity="0.35" stroke-width="1">
      <rect x="180" y="390" width="90" height="100" />
      <rect x="290" y="340" width="64" height="150" />
      <rect x="440" y="420" width="120" height="70" />
      <rect x="860" y="365" width="76" height="125" />
      <rect x="960" y="295" width="110" height="195" />
      <rect x="1095" y="375" width="95" height="115" />
      <rect x="1220" y="410" width="84" height="80" />
    </g>

    <!-- Subtle cobalt coordinate nodes -->
    <g fill="#3B82F6" fill-opacity="0.7">
      <circle cx="960" cy="295" r="3" />
      <circle cx="1070" cy="295" r="3" />
      <circle cx="720" cy="490" r="3.5" />
      <circle cx="290" cy="340" r="2.5" />
    </g>
    <line x1="960" y1="295" x2="1070" y2="295" stroke="#3B82F6" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="1015" y1="220" x2="1015" y2="295" stroke="#3B82F6" stroke-opacity="0.3" stroke-dasharray="4 4" />
  </svg>
</template>
