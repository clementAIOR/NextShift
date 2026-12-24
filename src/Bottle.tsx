// Original vector still life. A single scalable drawing keeps the lesson legible on small screens.
function Blossom({ x, y, r, angle = 0 }: { x: number; y: number; r: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${r / 25})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 72})`}
          d="M0 2 Q-17 -14 -7 -23 Q1 -31 8 -21 Q14 -10 0 2Z"
          fill="url(#petal)"
        />
      ))}
      <circle r="5" fill="#f9ad37" />
      <circle r="2" cx="1" cy="-2" fill="#fff3a2" />
    </g>
  )
}

export function Bottle() {
  return (
    <svg className="bottle" viewBox="0 0 380 360" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#668276" />
          <stop offset="1" stopColor="#123e42" />
        </linearGradient>
        <linearGradient id="petal" x2="0" y2="1">
          <stop stopColor="#fffdf5" />
          <stop offset=".8" stopColor="#ffedcd" />
          <stop offset="1" stopColor="#eca676" />
        </linearGradient>
        <linearGradient id="glass">
          <stop stopColor="#78431d" />
          <stop offset=".025" stopColor="#f1a83c" />
          <stop offset=".085" stopColor="#ffe2a3" />
          <stop offset=".16" stopColor="#ffd171" />
          <stop offset=".48" stopColor="#ffb14e" />
          <stop offset=".8" stopColor="#ea7c22" />
          <stop offset=".94" stopColor="#a94811" />
          <stop offset=".98" stopColor="#ffbe56" />
          <stop offset="1" stopColor="#85371b" />
        </linearGradient>
        <linearGradient id="liquid" x2=".2" y2="1">
          <stop stopColor="#ffe3a9" stopOpacity=".8" />
          <stop offset=".3" stopColor="#ffb63e" stopOpacity=".25" />
          <stop offset=".87" stopColor="#e95300" stopOpacity=".38" />
          <stop offset=".97" stopColor="#843805" stopOpacity=".76" />
          <stop offset="1" stopColor="#ffffb3" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="lid">
          <stop stopColor="#131a27" />
          <stop offset=".2" stopColor="#484a5b" />
          <stop offset=".33" stopColor="#363847" />
          <stop offset=".75" stopColor="#171723" />
          <stop offset=".96" stopColor="#090a14" />
          <stop offset="1" stopColor="#424050" />
        </linearGradient>
        <linearGradient id="gold">
          <stop stopColor="#83542a" />
          <stop offset=".18" stopColor="#fff2ac" />
          <stop offset=".38" stopColor="#e29936" />
          <stop offset=".59" stopColor="#fed381" />
          <stop offset=".94" stopColor="#6e351b" />
          <stop offset="1" stopColor="#ffdd85" />
        </linearGradient>
        <linearGradient id="plinth">
          <stop stopColor="#cccdf7" />
          <stop offset=".31" stopColor="#acaae7" />
          <stop offset="1" stopColor="#817bcd" />
        </linearGradient>
        <linearGradient id="orange" x1="0" y1=".2" x2="1" y2=".9">
          <stop stopColor="#ffda76" />
          <stop offset=".37" stopColor="#ffa032" />
          <stop offset="1" stopColor="#df571c" />
        </linearGradient>
        <pattern id="lines" width="3.5" height="8" patternUnits="userSpaceOnUse">
          <path d="M1 0V8" stroke="#000" opacity=".45" />
          <path d="M2 0V8" stroke="#fff" opacity=".16" />
        </pattern>
        <filter id="soft" x="-50%" width="200%" y="-150%" height="400%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch" />
        </filter>
      </defs>
      <circle cx="265" cy="187" r="155" fill="#f5f2ff" opacity=".65" />
      <path d="M67 310H467V419H67Z" fill="url(#plinth)" />
      <ellipse cx="267" cy="310" rx="200" ry="35" fill="#eeedff" />
      <ellipse cx="268" cy="307" rx="142" ry="13" fill="#736cb4" opacity=".38" filter="url(#soft)" />
      <g stroke="#2b5948" strokeWidth="2.6">
        <path d="M185 284C309 208 285 87 382 28" />
        <path d="M219 257Q274 183 377 142M302 183Q303 149 293 117" />
        <path d="M273 166Q282 90 225 47" />
      </g>
      <g fill="url(#leaf)">
        <path d="M297 146C264 82 293 28 334 11Q333 95 297 146Z" />
        <path d="M309 116Q360 37 425 71Q364 125 309 116Z" />
        <path d="M270 146Q200 99 216 42Q273 64 270 146Z" />
        <path d="M264 211Q269 149 380 135C343 169 367 184 264 211Z" />
        <path d="M243 227Q355 176 388 252Q343 233 306 247Q274 250 243 227Z" />
        <path d="M263 210Q204 149 236 97Q271 123 263 210Z" />
      </g>
      <path
        d="M297 139Q299 67 327 26M314 113Q368 79 396 78M271 203Q307 173 353 150M251 226Q306 213 353 234M264 128Q246 83 224 58"
        stroke="#a5bf8f"
        opacity=".6"
      />
      <Blossom x={299} y={134} r={23} />
      <Blossom x={320} y={152} r={15} angle={25} />
      <ellipse cx="182" cy="306" rx="91" ry="9" fill="#5b4165" opacity=".45" filter="url(#soft)" />
      <g>
        <rect x="144" y="92" width="66" height="29" rx="4" fill="url(#gold)" />
        <path d="M144 100H210" stroke="#61380c" strokeWidth="3" />
        <rect x="126" y="42" width="102" height="58" rx="8" fill="url(#lid)" />
        <rect x="127" y="45" width="100" height="53" rx="7" fill="url(#lines)" />
        <ellipse cx="177" cy="45" rx="49" ry="4.4" fill="#3f4051" />
        <ellipse cx="177" cy="44.5" rx="45" ry="3" fill="#252535" />
        <path d="M129 100H225" stroke="#191723" strokeWidth="2" />
        <rect x="143" y="110" width="68" height="15" rx="4" fill="url(#glass)" />
        <rect
          x="93"
          y="116"
          width="168"
          height="193"
          rx="25"
          fill="url(#glass)"
          stroke="#b45c1b"
          strokeWidth="1"
        />
        <rect
          x="104"
          y="129"
          width="146"
          height="166"
          rx="15"
          fill="url(#liquid)"
          stroke="#86380e"
          strokeOpacity=".5"
        />
        <rect x="106" y="131" width="142" height="20" rx="10" fill="#ffedc4" opacity=".45" />
        <path
          d="M110 150H245M101 270V142Q101 122 123 122H229"
          stroke="#fffbd5"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".85"
        />
        <path
          d="M256 145V267M107 297Q109 303 123 303H238Q248 303 251 296"
          stroke="#ffecba"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".6"
        />
        <path d="M111 288Q177 293 244 288" stroke="#a34f11" strokeWidth="2" opacity=".68" />
        <rect x="118" y="165" width="117" height="100" rx="2" fill="#6c3713" opacity=".24" />
        <rect x="118" y="163" width="117" height="100" rx="2" fill="#fff9ed" />
        <rect x="123" y="168" width="107" height="90" stroke="#dac7a8" strokeWidth=".7" />
        <g stroke="#3d3838" strokeWidth="1.3" strokeLinecap="round">
          <path d="M177 222C160 205 178 188 177 188C193 204 177 222 177 222Z" />
          <path d="M177 222Q160 225 155 199Q173 201 177 222Q182 201 199 199Q194 223 177 222Z" />
          <path d="M177 215V197M157 237H197M168 242H186" />
        </g>
      </g>
      <g transform="translate(296,271) rotate(-18)">
        <circle r="54" fill="url(#orange)" />
        <ellipse cx="-8" cy="-4" rx="46" ry="49" fill="#ffebac" />
        <g transform="translate(-8 -4) scale(.88 1)">
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 36})`}>
              <path d="M0 -5L-12 -40Q0 -46 12 -40Z" fill={i % 3 ? '#ff9d2b' : '#ffb132'} />
              <path d="M0 -7L5 -36 M-2 -21L-8 -38M-1 -28L-2 -40" stroke="#ffc94f" strokeWidth="2" />
            </g>
          ))}
        </g>
      </g>
      <path d="M229 305Q284 258 366 322Q298 344 229 305Z" fill="url(#leaf)" />
      <path d="M238 306Q291 299 355 321" stroke="#aec597" />
      <Blossom x={221} y={302} r={23} angle={28} />
      <Blossom x={247} y={314} r={15} />
      <path d="M137 313Q102 285 49 300Q90 338 137 313Z" fill="url(#leaf)" />
      <path d="M119 313Q101 304 59 301" stroke="#94b296" />
      <Blossom x={128} y={306} r={17} />
      <Blossom x={92} y={315} r={10} angle={22} />
      <rect
        x="0"
        width="380"
        height="360"
        opacity=".08"
        filter="url(#grain)"
        style={{ mixBlendMode: 'multiply' }}
      />
    </svg>
  )
}
