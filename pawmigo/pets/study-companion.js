/* Layered vector artwork from study-companions.svg. Each instance owns its pose. */
(() => {
  const artwork = {
    cat: `
<g data-part="pet">
<g data-part="tail"><path d="M151 181 C169 188 183 173 181 159 C179 147 178 137 185 133 C197 124 205 138 203 151 C201 177 190 207 159 202Z" fill="#EDA365" stroke="#523C34" stroke-width="3.1"/><path d="M181 146 Q192 148 202 139 Q201 147 201 150 Q192 158 182 154Z" fill="#C97949" stroke="none" stroke-width="3.1"/><path d="M181 164 Q187 167 198 161 L194 171 Q186 176 179 173Z" fill="#C97949" stroke="none" stroke-width="3.1"/></g>
<g data-part="back"><path d="M101 139 C97 148 91 160 91 177 C83 186 83 200 90 208 Q99 216 117 211 Q128 215 139 211 Q155 216 166 206 Q174 197 164 180 C164 162 155 149 151 139Z" fill="#EDA365" stroke="#523C34" stroke-width="3.1"/><path d="M154 154 Q160 160 160 164 Q151 166 146 162 Q146 159 154 154Z M161 170 L163 176 Q151 177 149 174 Q150 171 161 170Z" fill="#C97949" stroke="none" stroke-width="3.1"/><path d="M104 170 Q108 154 124 153 Q141 151 147 169 Q157 190 143 201 Q127 212 111 201 Q98 193 104 170Z" fill="#FFDCAB" stroke="none" stroke-width="3.1"/></g>
<g data-part="feet"><g transform="translate(101 207) scale(1 1)"><path d="M-13 2 Q-13 -6 -6 -8 Q3 -11 11 -5 Q16 1 12 7 Q4 12 -7 9 Q-14 8 -13 2Z" fill="#FFDCAB" stroke="#523C34" stroke-width="2.8"/><path d="M-6 7 L-6 4 M0 8 L0 5" fill="none" stroke="#BD9273" stroke-width="1.45"/></g><g transform="translate(153 207) scale(-1 1)"><path d="M-13 2 Q-13 -6 -6 -8 Q3 -11 11 -5 Q16 1 12 7 Q4 12 -7 9 Q-14 8 -13 2Z" fill="#FFDCAB" stroke="#523C34" stroke-width="2.8"/><path d="M-6 7 L-6 4 M0 8 L0 5" fill="none" stroke="#BD9273" stroke-width="1.45"/></g></g><path data-part="arm-left" fill="#EDA365" stroke="#523C34" stroke-width="2.8"/><path data-part="arm-right" fill="#EDA365" stroke="#523C34" stroke-width="2.8"/>
<g data-part="collar"><path d="M96 142 Q126 154 157 141 L153 153 Q125 166 102 153Z" fill="#A7B79A" stroke="#523C34" stroke-width="3.1"/><g transform="translate(0 5)"><ellipse cx="128" cy="156" rx="5.8" ry="6.6" fill="#F9CC67" stroke="#523C34" stroke-width="2.2"/><path d="M126 159 Q129 158 130 160" fill="none" stroke="#523C34" stroke-width="1.25"/><ellipse cx="126.3" cy="153.7" rx="1.4" ry="1.3" fill="#FFF1AE" stroke="none" stroke-width="3"/></g></g>
<g data-part="head"><path d="M80 108 Q76 90 78 67 Q79 59 86 62 Q100 68 110 78 Q128 74 146 78 Q162 65 171 62 Q179 60 178 69 L177 105 Q189 125 175 138 Q160 152 131 153 Q99 154 83 144 Q65 133 74 117Z" fill="#EDA365" stroke="#523C34" stroke-width="3.1"/><path d="M83 94 L83 68 Q95 73 102 81Z M154 82 Q165 72 172 69 L172 95Z" fill="#DF9786" stroke="none" stroke-width="3.1"/><g transform=""><path d="M111 80 Q115 78 118 79 Q118 89 115 91 Q112 89 111 80Z M123 78 Q128 77 133 78 Q131 92 127 93 Q124 90 123 78Z M139 79 L146 81 Q144 89 139 91 Q138 88 139 79Z" fill="#C97949" stroke="none" stroke-width="3.1"/></g><path d="M77 128 Q86 132 96 128 Q109 117 125 124 Q134 127 141 123 Q154 119 162 126 Q168 131 179 125 Q179 145 151 148 Q119 157 92 146 Q81 142 77 135Z" fill="#FFDCAB" stroke="none" stroke-width="3.1"/><path d="M85 126 L71 123 M84 132 L70 134 M169 126 L182 122 M170 132 L184 134" fill="none" stroke="#523C34" stroke-width="1.8"/>
<g data-part="eye-left"><ellipse cx="102" cy="112" rx="5.6" ry="7.8" fill="#523C34" stroke="none" stroke-width="3"/><ellipse cx="100.4" cy="109.4" rx="1.8" ry="2.1" fill="#FFF5D9" stroke="none" stroke-width="3"/>
<g data-part="star-left"><path d="M102.00,102.60 L104.42,107.67 L109.99,108.40 L105.91,112.27 L106.94,117.80 L102.00,115.12 L97.06,117.80 L98.09,112.27 L94.01,108.40 L99.58,107.67Z" fill="#FFD362" stroke="none" stroke-width="3.1"/><ellipse cx="107.6" cy="103.8" rx="1.8" ry="2" fill="#FFF7DE" stroke="none" stroke-width="3"/></g></g>
<g data-part="brow-left"><g transform="translate(102 100) scale(1 1)"><path d="M-5 -1 Q0 -2 5 1" fill="none" stroke="#523C34" stroke-width="2.1"/></g></g><ellipse cx="97" cy="127" rx="5.6" ry="2.6" fill="#EAA696" stroke="none" stroke-width="3"/>
<g data-part="eye-right"><ellipse cx="151" cy="112" rx="5.6" ry="7.8" fill="#523C34" stroke="none" stroke-width="3"/><ellipse cx="149.4" cy="109.4" rx="1.8" ry="2.1" fill="#FFF5D9" stroke="none" stroke-width="3"/>
<g data-part="star-right"><path d="M151.00,102.60 L153.42,107.67 L158.99,108.40 L154.91,112.27 L155.94,117.80 L151.00,115.12 L146.06,117.80 L147.09,112.27 L143.01,108.40 L148.58,107.67Z" fill="#FFD362" stroke="none" stroke-width="3.1"/><ellipse cx="156.6" cy="103.8" rx="1.8" ry="2" fill="#FFF7DE" stroke="none" stroke-width="3"/></g></g>
<g data-part="brow-right"><g transform="translate(151 100) scale(-1 1)"><path d="M-5 -1 Q0 -2 5 1" fill="none" stroke="#523C34" stroke-width="2.1"/></g></g><ellipse cx="156" cy="127" rx="5.6" ry="2.6" fill="#EAA696" stroke="none" stroke-width="3"/><path d="M122 123 Q126 120 132 123 Q134 125 128 129 Q126 130 122 126Z" fill="#523C34" stroke="#523C34" stroke-width="1.2"/>
<g data-part="smile"><path d="M115 132 Q120 141 127 132 Q134 140 141 131" fill="none" stroke="#523C34" stroke-width="2.4"/></g>
<g data-part="grin"><path d="M115 132 Q120 136 127 131 Q134 136 140 131 C141 140 135 148 127 148 Q117 147 115 132Z" fill="#87564D" stroke="#523C34" stroke-width="2.1"/><path d="M121 142 Q127 136 136 140 Q134 147 128 147 Q124 147 121 142Z" fill="#EAA497" stroke="none" stroke-width="3.1"/></g>
<g data-part="lids"><path d="M95 113 Q102 120 109 113 M144 113 Q151 120 158 113" fill="none" stroke="#523C34" stroke-width="2.8"/></g>
<g data-part="drop"><path d="M163 73 Q165 80 170 85 C179 96 164 102 161 94 Q158 89 163 73Z" fill="#94CAD9" stroke="#523C34" stroke-width="2.4"/><path d="M163 86 Q162 90 164 92" fill="none" stroke="#DBF4F4" stroke-width="2"/></g></g>
<g data-part="paw-left"><path d="M-9 11 C-15 7 -14 -6 -9 -10 C-7 -13 -4 -13 -2 -12 Q2 -16 6 -12 Q13 -13 14 -4 C17 5 10 13 2 14Z" fill="#FFDCAB" stroke="#523C34" stroke-width="2.8"/>
<g data-part="pads-left"><path d="M-5 4 Q-3 -3 1 -2 Q6 -3 8 3 Q9 8 4 8 Q1 7 -2 8 Q-6 9 -5 4Z" fill="#D99183" stroke="none" stroke-width="3.1"/><ellipse cx="-7" cy="-4" rx="2" ry="2.6" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="0" cy="-7" rx="2.1" ry="2.8" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="7" cy="-5" rx="2.1" ry="2.5" fill="#EAA497" stroke="none" stroke-width="3"/></g></g>
<g data-part="paw-right"><path d="M-9 11 C-15 7 -14 -6 -9 -10 C-7 -13 -4 -13 -2 -12 Q2 -16 6 -12 Q13 -13 14 -4 C17 5 10 13 2 14Z" fill="#FFDCAB" stroke="#523C34" stroke-width="2.8"/>
<g data-part="pads-right"><path d="M-5 4 Q-3 -3 1 -2 Q6 -3 8 3 Q9 8 4 8 Q1 7 -2 8 Q-6 9 -5 4Z" fill="#D99183" stroke="none" stroke-width="3.1"/><ellipse cx="-7" cy="-4" rx="2" ry="2.6" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="0" cy="-7" rx="2.1" ry="2.8" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="7" cy="-5" rx="2.1" ry="2.5" fill="#EAA497" stroke="none" stroke-width="3"/></g></g>
<g data-part="curl"><path d="M183 160 C201 161 205 180 189 195 C168 214 133 216 107 207 Q96 203 99 194 Q102 187 111 190 C140 199 169 192 174 175 Q175 164 183 160Z" fill="#EDA365" stroke="#523C34" stroke-width="3.1"/><path d="M109 191 Q116 193 122 193 Q118 202 121 209 Q114 208 108 205 Q104 197 109 191Z M134 195 L145 194 Q140 205 143 211 L133 211 Q130 202 134 195Z M158 190 Q164 187 168 184 Q167 198 173 204 L164 207 Q158 202 158 190Z" fill="#C97949" stroke="none" stroke-width="3.1"/></g></g>
<g data-part="z0"><path d="M0 0h7l-7 8h8" fill="none" stroke="#796C80" stroke-width="2.2"/></g>
<g data-part="z1"><path d="M0 0h7l-7 8h8" fill="none" stroke="#796C80" stroke-width="2.2"/></g>
<g data-part="z2"><path d="M0 0h7l-7 8h8" fill="none" stroke="#796C80" stroke-width="2.2"/></g>
<g data-part="glint0"><path d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8Z" fill="#F9CC67" stroke="#B78143" stroke-width="1.2"/></g>
<g data-part="glint1"><path d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8Z" fill="#F9CC67" stroke="#B78143" stroke-width="1.2"/></g>
<g data-part="glint2"><path d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8Z" fill="#F9CC67" stroke="#B78143" stroke-width="1.2"/></g>`,
    puppy: `
<g data-part="pet">
<g data-part="tail"><path d="M151 182 C166 179 177 170 179 156 Q183 155 184 160 Q193 150 195 155 C201 179 185 197 157 199Z" fill="#CCA071" stroke="#523C34" stroke-width="3.1"/><path d="M170 187 Q183 183 188 173" fill="none" stroke="#BA895F" stroke-width="2.5"/></g>
<g data-part="back"><path d="M101 139 C97 148 91 160 91 177 C83 186 83 200 90 208 Q99 216 117 211 Q128 215 139 211 Q155 216 166 206 Q174 197 164 180 C164 162 155 149 151 139Z" fill="#F6E3BF" stroke="#523C34" stroke-width="3.1"/><path d="M148 154 Q154 151 159 161 Q163 169 156 172 Q148 175 145 168 Q141 161 148 154Z" fill="#CCA071" stroke="none" stroke-width="3.1"/><ellipse cx="158" cy="180" rx="3.4" ry="4.2" fill="#CCA071" stroke="none" stroke-width="3"/><path d="M90 180 Q94 175 99 180 Q104 189 97 194 Q91 198 87 191Z" fill="#CCA071" stroke="none" stroke-width="3.1"/><path d="M104 170 Q108 154 124 153 Q141 151 147 169 Q157 190 143 201 Q127 212 111 201 Q98 193 104 170Z" fill="#FFF0D3" stroke="none" stroke-width="3.1"/></g>
<g data-part="feet"><g transform="translate(101 207) scale(1 1)"><path d="M-13 2 Q-13 -6 -6 -8 Q3 -11 11 -5 Q16 1 12 7 Q4 12 -7 9 Q-14 8 -13 2Z" fill="#FFF0D3" stroke="#523C34" stroke-width="2.8"/><path d="M-6 7 L-6 4 M0 8 L0 5" fill="none" stroke="#BD9273" stroke-width="1.45"/></g><g transform="translate(153 207) scale(-1 1)"><path d="M-13 2 Q-13 -6 -6 -8 Q3 -11 11 -5 Q16 1 12 7 Q4 12 -7 9 Q-14 8 -13 2Z" fill="#FFF0D3" stroke="#523C34" stroke-width="2.8"/><path d="M-6 7 L-6 4 M0 8 L0 5" fill="none" stroke="#BD9273" stroke-width="1.45"/></g></g><path data-part="arm-left" fill="#F6E3BF" stroke="#523C34" stroke-width="2.8"/><path data-part="arm-right" fill="#F6E3BF" stroke="#523C34" stroke-width="2.8"/>
<g data-part="collar"><path d="M149 144 Q165 136 171 142 Q170 148 160 152 Q170 152 166 160 Q156 159 150 151Z" fill="#B39EBF" stroke="#523C34" stroke-width="3.1"/><path d="M96 141 Q123 151 157 140 Q147 156 127 170 Q113 162 96 145Z" fill="#B39EBF" stroke="#523C34" stroke-width="3.1"/><path d="M105 147 Q125 155 146 147" fill="none" stroke="#897797" stroke-width="1.6"/><path d="M126 163 L132 159" fill="none" stroke="#D7C8DF" stroke-width="2"/></g>
<g data-part="head"><path d="M79 104 C75 83 93 66 117 65 Q122 62 127 60 Q128 63 128 65 Q135 60 138 62 L136 66 C164 65 181 84 178 109 Q186 132 166 145 C148 156 109 155 89 145 Q69 136 79 104Z" fill="#F6E3BF" stroke="#523C34" stroke-width="3.1"/><path d="M87 105 C87 89 100 82 111 86 C123 89 124 101 118 116 Q112 129 99 126 Q86 123 87 105Z" fill="#CCA071" stroke="none" stroke-width="3.1"/>
<g data-part="ear-left"><g transform=""><g transform="rotate(0 90 82)"><path d="M89 78 C77 75 68 88 63 107 Q58 124 64 131 Q70 138 79 129 C90 117 97 89 94 82Z" fill="#CCA071" stroke="#523C34" stroke-width="3.1"/><path d="M68 117 Q66 124 68 127 Q73 128 78 119" fill="none" stroke="#BA895F" stroke-width="2.3"/></g></g></g>
<g data-part="ear-right"><g transform="translate(256 0) scale(-1 1)"><g transform="rotate(0 90 82)"><path d="M89 78 C77 75 68 88 63 107 Q58 124 64 131 Q70 138 79 129 C90 117 97 89 94 82Z" fill="#CCA071" stroke="#523C34" stroke-width="3.1"/><path d="M68 117 Q66 124 68 127 Q73 128 78 119" fill="none" stroke="#BA895F" stroke-width="2.3"/></g></g></g><path d="M98 131 C100 121 113 117 125 121 Q133 123 140 120 Q153 116 159 128 C168 145 144 152 125 148 Q103 147 98 139Z" fill="#FFF0D3" stroke="none" stroke-width="3.1"/>
<g data-part="eye-left"><ellipse cx="102" cy="112" rx="5.6" ry="7.8" fill="#523C34" stroke="none" stroke-width="3"/><ellipse cx="100.4" cy="109.4" rx="1.8" ry="2.1" fill="#FFF5D9" stroke="none" stroke-width="3"/>
<g data-part="star-left"><path d="M102.00,102.60 L104.42,107.67 L109.99,108.40 L105.91,112.27 L106.94,117.80 L102.00,115.12 L97.06,117.80 L98.09,112.27 L94.01,108.40 L99.58,107.67Z" fill="#FFD362" stroke="none" stroke-width="3.1"/><ellipse cx="107.6" cy="103.8" rx="1.8" ry="2" fill="#FFF7DE" stroke="none" stroke-width="3"/></g></g>
<g data-part="brow-left"><g transform="translate(102 100) scale(1 1)"><path d="M-5 -1 Q0 -2 5 1" fill="none" stroke="#523C34" stroke-width="2.1"/></g></g><ellipse cx="97" cy="127" rx="5.6" ry="2.6" fill="#EAB2A1" stroke="none" stroke-width="3"/>
<g data-part="eye-right"><ellipse cx="151" cy="112" rx="5.6" ry="7.8" fill="#523C34" stroke="none" stroke-width="3"/><ellipse cx="149.4" cy="109.4" rx="1.8" ry="2.1" fill="#FFF5D9" stroke="none" stroke-width="3"/>
<g data-part="star-right"><path d="M151.00,102.60 L153.42,107.67 L158.99,108.40 L154.91,112.27 L155.94,117.80 L151.00,115.12 L146.06,117.80 L147.09,112.27 L143.01,108.40 L148.58,107.67Z" fill="#FFD362" stroke="none" stroke-width="3.1"/><ellipse cx="156.6" cy="103.8" rx="1.8" ry="2" fill="#FFF7DE" stroke="none" stroke-width="3"/></g></g>
<g data-part="brow-right"><g transform="translate(151 100) scale(-1 1)"><path d="M-5 -1 Q0 -2 5 1" fill="none" stroke="#523C34" stroke-width="2.1"/></g></g><ellipse cx="156" cy="127" rx="5.6" ry="2.6" fill="#EAB2A1" stroke="none" stroke-width="3"/><path d="M120 122 Q127 118 134 122 Q137 125 131 129 Q126 133 121 128 Q118 125 120 122Z" fill="#523C34" stroke="#523C34" stroke-width="1.3"/>
<g data-part="smile"><path d="M115 132 Q120 141 127 132 Q134 140 141 131" fill="none" stroke="#523C34" stroke-width="2.4"/></g>
<g data-part="grin"><path d="M115 132 Q120 136 127 131 Q134 136 140 131 C141 140 135 148 127 148 Q117 147 115 132Z" fill="#87564D" stroke="#523C34" stroke-width="2.1"/><path d="M124 140 Q129 138 136 139 L135 146 Q133 152 128 151 Q124 150 124 145Z" fill="#EAA497" stroke="#523C34" stroke-width="1.8"/></g>
<g data-part="lids"><path d="M95 113 Q102 120 109 113 M144 113 Q151 120 158 113" fill="none" stroke="#523C34" stroke-width="2.8"/></g>
<g data-part="drop"><path d="M163 73 Q165 80 170 85 C179 96 164 102 161 94 Q158 89 163 73Z" fill="#94CAD9" stroke="#523C34" stroke-width="2.4"/><path d="M163 86 Q162 90 164 92" fill="none" stroke="#DBF4F4" stroke-width="2"/></g></g>
<g data-part="paw-left"><path d="M-9 11 C-15 7 -14 -6 -9 -10 C-7 -13 -4 -13 -2 -12 Q2 -16 6 -12 Q13 -13 14 -4 C17 5 10 13 2 14Z" fill="#FFF0D3" stroke="#523C34" stroke-width="2.8"/>
<g data-part="pads-left"><path d="M-5 4 Q-3 -3 1 -2 Q6 -3 8 3 Q9 8 4 8 Q1 7 -2 8 Q-6 9 -5 4Z" fill="#D99183" stroke="none" stroke-width="3.1"/><ellipse cx="-7" cy="-4" rx="2" ry="2.6" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="0" cy="-7" rx="2.1" ry="2.8" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="7" cy="-5" rx="2.1" ry="2.5" fill="#EAA497" stroke="none" stroke-width="3"/></g></g>
<g data-part="paw-right"><path d="M-9 11 C-15 7 -14 -6 -9 -10 C-7 -13 -4 -13 -2 -12 Q2 -16 6 -12 Q13 -13 14 -4 C17 5 10 13 2 14Z" fill="#FFF0D3" stroke="#523C34" stroke-width="2.8"/>
<g data-part="pads-right"><path d="M-5 4 Q-3 -3 1 -2 Q6 -3 8 3 Q9 8 4 8 Q1 7 -2 8 Q-6 9 -5 4Z" fill="#D99183" stroke="none" stroke-width="3.1"/><ellipse cx="-7" cy="-4" rx="2" ry="2.6" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="0" cy="-7" rx="2.1" ry="2.8" fill="#EAA497" stroke="none" stroke-width="3"/><ellipse cx="7" cy="-5" rx="2.1" ry="2.5" fill="#EAA497" stroke="none" stroke-width="3"/></g></g></g>
<g data-part="z0"><path d="M0 0h7l-7 8h8" fill="none" stroke="#796C80" stroke-width="2.2"/></g>
<g data-part="z1"><path d="M0 0h7l-7 8h8" fill="none" stroke="#796C80" stroke-width="2.2"/></g>
<g data-part="z2"><path d="M0 0h7l-7 8h8" fill="none" stroke="#796C80" stroke-width="2.2"/></g>
<g data-part="glint0"><path d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8Z" fill="#F9CC67" stroke="#B78143" stroke-width="1.2"/></g>
<g data-part="glint1"><path d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8Z" fill="#F9CC67" stroke="#B78143" stroke-width="1.2"/></g>
<g data-part="glint2"><path d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8Z" fill="#F9CC67" stroke="#B78143" stroke-width="1.2"/></g>`
  };

  const neutral = {
    sleep: 0, lift: 0, squash: 0, tilt: 0, nod: 0, ear: 0, wag: 0,
    left: 0, right: 0, joy: 0, blink: 0, worry: 0, sparkle: 0, breath: 0
  };
  const pose = (values = {}) => ({ ...neutral, ...values });
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => n * n * (3 - 2 * n);
  function between(a, b, n) {
    const result = {};
    for (const k of Object.keys(neutral)) result[k] = a[k] + (b[k] - a[k]) * n;
    return result;
  }

  // Times are seconds. All joint values interpolate between poses.
  const actions = {
    celebrating: [
      [0, pose()],
      [.19, pose({ squash: .1, nod: 4, ear: -8, joy: .75 })],
      [.34, pose({ lift: 16, squash: -.05, right: .77, left: .33, joy: 1, ear: 10, wag: -10 })],
      [.51, pose({ lift: 29, left: 1, right: 1, joy: 1, ear: 43, tilt: -4, wag: 17, sparkle: 1 })],
      [.66, pose({ lift: 21, left: .94, right: 1, joy: 1, ear: 47, tilt: -3, wag: -8, sparkle: .86 })],
      [.86, pose({ lift: 0, squash: .09, left: .34, right: .54, joy: 1, ear: 19, wag: 14, sparkle: .25 })],
      [1.03, pose({ squash: -.02, joy: .9, ear: -9, wag: -7, right: .16 })],
      [1.44, pose({ joy: .6, ear: 2, wag: 4 })],
      [1.82, pose()]
    ],
    encouraging: [
      [0, pose()],
      [.18, pose({ worry: 1, nod: 4, squash: .04, tilt: -6, ear: -9 })],
      [.34, pose({ worry: .85, tilt: -7, nod: 4, ear: -10 })],
      [.48, pose({ blink: 1, tilt: 9, ear: 15, wag: -4 })],
      [.64, pose({ blink: .9, tilt: -5, ear: -6, right: .15 })],
      [.86, pose({ right: 1, tilt: -5, lift: 3, joy: .25, wag: 13, ear: 6 })],
      [1.1, pose({ right: .86, tilt: -3, joy: .2, wag: -6 })],
      [1.75, pose({ right: .88, tilt: -3, joy: .2, wag: 7 })],
      [2.16, pose()]
    ],
    checking: [
      [0, pose()], [.45, pose({ tilt: -8, right: .55, ear: 6 })],
      [.74, pose({ tilt: -8, right: .8, wag: 6 })], [1.4, pose({ tilt: -6, right: .65 })],
      [1.85, pose()]
    ]
  };
  const states = ['focused', 'resting', ...Object.keys(actions)];
  const fmt = n => String(Math.round(n * 100) / 100);
  const move = (x,y) => `translate(${fmt(x)} ${fmt(y)})`;
  const scale = (x,y=x) => `scale(${fmt(x)} ${fmt(y)})`;
  const turn = (a,x=0,y=0) => `rotate(${fmt(a)} ${x} ${y})`;
  const at = (x,y,op) => move(x,y)+' '+op+' '+move(-x,-y);

  class StudyCompanion extends HTMLElement {
    static observedAttributes = ['pet','state','still'];
    constructor() {
      super();
      this.attachShadow({mode:'open'});
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.current = pose();
      this.age = 0;
      this.frame = 0;
      this.visible = true;
      this.sync = () => {
        cancelAnimationFrame(this.frame);
        clearTimeout(this.hold);
        this.frame = 0;
        this.last = null;
        if (document.hidden || !this.visible || !this.isConnected) return;
        if (this.motion.matches || this.hasAttribute('still')) {
          this.current = this.stillPose();
          this.draw(this.current, 0);
          const track = actions[this.activity];
          if (track) this.hold = setTimeout(() => this.settle(), track[track.length-1][0]*1000);
        } else {
          this.frame = requestAnimationFrame(t => this.tick(t));
        }
      };
    }
    get species() { return this.getAttribute('pet') === 'puppy' ? 'puppy' : 'cat'; }
    get activity() {
      const value = this.getAttribute('state');
      return states.includes(value) ? value : 'focused';
    }
    connectedCallback() {
      this.build();
      this.current = this.stillPose();
      this.start = {...this.current};
      this.age = 0;
      this.draw(this.current,0);
      this.observer = new IntersectionObserver(entries => {
        this.visible = entries[0].isIntersecting;
        this.sync();
      });
      this.observer.observe(this);
      this.motion.addEventListener('change',this.sync);
      document.addEventListener('visibilitychange',this.sync);
      this.sync();
    }
    disconnectedCallback() {
      cancelAnimationFrame(this.frame);
      clearTimeout(this.hold);
      this.observer.disconnect();
      this.motion.removeEventListener('change',this.sync);
      document.removeEventListener('visibilitychange',this.sync);
    }
    attributeChangedCallback(name,oldValue,newValue) {
      if (oldValue === newValue || !this.isConnected || !this.parts) return;
      if (name === 'pet') this.build();
      if (name !== 'still') this.restart();
      else this.sync();
    }
    build() {
      this.shadowRoot.innerHTML = `<style>:host{display:inline-block;width:var(--pet-size,128px);aspect-ratio:1}svg{display:block;width:100%;height:100%}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${artwork[this.species]}</svg>`;
      this.parts = Object.fromEntries([...this.shadowRoot.querySelectorAll('[data-part]')].map(n=>[n.dataset.part,n]));
      this.parts.bodyOutline = this.parts.back.firstElementChild;
    }
    // play() also replays a one-shot when two identical events arrive consecutively.
    play(state) {
      if (!states.includes(state)) throw new RangeError('Unknown companion state: '+state);
      if (this.getAttribute('state') === state) this.restart();
      else this.setAttribute('state',state);
    }
    restart() {
      this.start = {...this.current};
      this.age = 0;
      this.sync();
    }
    settle() {
      this.current=pose();
      this.setAttribute('state','focused');
      this.dispatchEvent(new CustomEvent('pet-settled',{bubbles:true}));
    }
    stillPose() {
      switch (this.activity) {
        case 'resting': return pose({sleep:1,blink:1});
        case 'celebrating': return pose({joy:1,left:.75,right:.75});
        case 'encouraging': return pose({right:.88,tilt:-3,joy:.2});
        case 'checking': return pose({tilt:-7,right:.6});
        default: return pose();
      }
    }
    tick(now) {
      if (this.last === null) this.last=now;
      const dt=now-this.last;
      // Keep a small, single pet inexpensive on high-refresh laptop screens.
      if (dt >= 32) {
        this.age += Math.min(dt,100)/1000;
        this.last=now;
        const t=this.age, track=actions[this.activity];
        let target;
        if (track) {
          const actionTime=Math.max(0,t-(this.start.sleep>.1 ? .78 : 0));
          const end=track[track.length-1][0];
          if (actionTime>=end) {
            this.settle();
            return;
          }
          const i=track.findIndex(([time])=>time>actionTime);
          const [a,from]=track[i-1], [b,to]=track[i];
          target=between(from,to,ease(clamp((actionTime-a)/(b-a))));
        } else if (this.activity==='resting') {
          target=pose({sleep:1,blink:1,breath:(1-Math.cos(t*Math.PI/2))*.5});
        } else {
          const phase=t%5.3;
          target=pose({breath:(1-Math.cos(t*1.38))*.26,blink:clamp(1-Math.abs(phase-3.6)/.135),wag:2.2*Math.sin(t*1.9)});
        }
        // On interruption start at the actual visible pose, including mid-jump.
        const duration=this.start.sleep>.1 || this.activity==='resting' ? .87 : .18;
        this.current=t<duration ? between(this.start,target,ease(t/duration)) : target;
        this.draw(this.current,t);
      }
      this.frame=requestAnimationFrame(t=>this.tick(t));
    }
    draw(p,t) {
      const nodes=this.parts, cat=this.species==='cat', s=p.sleep, air=p.lift;
      const set=(n,k,v)=>{const el=nodes[n]; if(el && el.getAttribute(k)!==v) el.setAttribute(k,v)};
      const tr=(n,v)=>set(n,'transform',v);
      const alpha=(n,v)=>set(n,'opacity',fmt(clamp(v)));
      tr('pet',move(0,-air)+' '+at(128,213,scale(1+p.squash*.55,1-p.squash)));
      tr('back',move(10*s,0)+' '+at(128,207,scale(1+.60*s,1-.14*s+.055*p.breath)));
      // Round the exposed shoulders into the arched back as the head lowers.
      set('bodyOutline','d',`M101 139 C97 148 91 160 91 177 C83 186 83 200 90 208 Q99 216 117 211 Q128 215 139 211 Q155 216 166 206 Q174 197 164 180 C164 162 155 149 151 139 Q126 ${fmt(124-21*s)} 101 139Z`);
      tr('feet',move(9*s,-2*s)+' '+at(128,207,scale(1+.26*s,1-.22*s)));
      tr('tail',move(7*s,3*s)+' '+turn(p.wag+(cat?18:25)*s,155,191));
      if(cat) alpha('tail',1-clamp((s-.23)/.65));
      // The chest and neck move together; the head rests lower and slightly forward.
      const hx=-34*s, hy=54*s+p.nod-1.2*p.breath;
      const head=move(hx,hy)+' '+turn(p.tilt-(cat?13:4)*s,127,142)+' '+at(127,142,scale(1-.12*s));
      tr('head',head);
      tr('collar',move(7*s,-8*s)+' '+head);
      tr('ear-left',turn(p.ear-5*s,90,82));
      tr('ear-right',turn(-p.ear+5*s,166,82));
      const closed=clamp(p.blink), wide=p.joy*(1-closed);
      for (const [i,side] of ['left','right'].entries()) {
        const x=i?151:102;
        tr('eye-'+side,at(x,112,scale(1+.55*wide-.14*p.worry,(1+.55*wide-.3*p.worry)*(1-closed))));
        alpha('eye-'+side,1-clamp((closed-.8)*5));
        alpha('star-'+side,clamp((p.joy-.28)*1.6));
        tr('star-'+side,at(x,112,scale(.62)));
        tr('brow-'+side,move(0,2*p.worry)+' '+turn((i?1:-1)*p.worry*23,x,100));
        alpha('brow-'+side,(1-closed)*(1-p.joy));
      }
      alpha('lids',clamp((closed-.62)/.38));
      const openMouth=clamp((p.joy-.25)*2.3);
      alpha('grin',openMouth); alpha('smile',1-openMouth);
      tr('grin',at(127,132,scale(1,.25+.75*p.joy)));
      alpha('drop',p.worry);
      tr('drop',move(0,-3*(1-p.worry)));
      for (const [i,side] of ['left','right'].entries()) {
        const sign=i?1:-1, raise=p[side], anchorX=(i?149:106)-6*s, anchorY=166+20*s;
        const x=(i?149:106)+sign*(18*raise+2*Math.sin(raise*Math.PI))-(i?12:28)*s;
        const y=191-49*raise+12*s;
        // A curved upper limb stays attached as the paw follows an outward arc.
        const midX=(x+anchorX)/2+sign*(4+7*raise), midY=(y+anchorY)/2+4*raise;
        const d=`M${fmt(anchorX-7)} ${fmt(anchorY)} Q${fmt(midX-9)} ${fmt(midY)} ${fmt(x-6)} ${fmt(y)} Q${fmt(x)} ${fmt(y+10)} ${fmt(x+7)} ${fmt(y)} Q${fmt(midX+9)} ${fmt(midY)} ${fmt(anchorX+7)} ${fmt(anchorY)}`;
        set('arm-'+side,'d',d);
        tr('paw-'+side,move(x,y)+' '+turn(sign*(9+13*raise))+' '+scale(.60+.34*raise,.58+.36*raise-.10*s));
        alpha('pads-'+side,clamp((raise-.30)/.55));
      }
      if(cat) {
        alpha('curl',clamp((s-.20)/.80));
        tr('curl',move(10*(1-s),0)+' '+at(184,181,scale(.20+.80*s,1)));
      }
      for (let i=0;i<3;i++) {
        const phase=(t/3.6+(2-i)/3)%1;
        const zAlpha=this.motion.matches || this.hasAttribute('still') ? (i===0?1:0) : Math.sin(Math.PI*phase);
        alpha('z'+i,clamp((s-.6)*2.5)*zAlpha);
        tr('z'+i,move(70+18*phase,124-33*phase)+' '+turn(-9)+' '+scale(.65+.35*phase));
        const sign=i===1?1:-1;
        alpha('glint'+i,p.sparkle);
        tr('glint'+i,move([58,194,71][i]+sign*p.sparkle*4,[115,87,132][i]-air*.4-p.sparkle*3)+' '+scale((.28+.72*p.sparkle)*(i===2?.5:1)));
      }
    }
  }
  if (!customElements.get('study-companion')) customElements.define('study-companion',StudyCompanion);
})();

