import { Component, input } from '@angular/core';
import type { ProjectId } from '../board/stops';

/**
 * Dibujo 2D de cada tarjeta. Los trazos con clase `flow` llevan corriente y los
 * demás se mueven según lo que hace el proyecto. Todo es SVG y CSS.
 */
@Component({
  selector: 'app-signal-art',
  template: `
    <svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      @switch (id()) {
        @case ('roaster') {
          <g class="grid">
            <path d="M24 30H226M24 58H226M24 86H226" />
          </g>
          <path d="M24 14V104H226" />
          <path class="draw alt" pathLength="100" d="M26 26C40 92 52 88 70 80S130 46 224 36" />
          <path class="draw" pathLength="100" d="M26 38C40 102 54 98 74 90S140 60 224 52" />
        }
        @case ('pid') {
          <path class="target" d="M16 42H226" />
          <path
            class="draw"
            pathLength="100"
            d="M16 100H40C58 100 60 22 82 22S104 56 122 56S142 38 158 38S178 42 226 42"
          />
          <circle class="ride" r="7" />
        }
        @case ('robot') {
          <path d="M-200 98H440" />
          <g class="drive">
            <path class="solid" d="M34 60H92L104 76V88H26V72Z" />
            <circle class="wheel" cx="46" cy="89" r="11" />
            <circle class="wheel" cx="88" cy="89" r="11" />
          </g>
          <path class="wave w1" d="M124 62Q134 74 124 86" />
          <path class="wave w2" d="M138 54Q152 74 138 94" />
          <path class="wave w3" d="M152 46Q170 74 152 102" />
          <path class="solid" d="M196 40H222V98H196Z" />
        }
        @case ('uart') {
          <path class="grid" d="M-240 36H480M-240 84H480" />
          <path
            class="shift"
            d="M-240 36H-240V36H-216V84H-192V36H-168V84H-120V36H-96V84H-72V36H-24V84H0V36H24V84H48V36H72V84H120V36H144V84H168V36H216V84H240V36H264V84H288V36H312V84H360V36H384V84H408V36H456V84H480V36H504V84H528V36H552V84H600V36H624V84H648V36H696V84"
          />
        }
        @case ('audio') {
          @for (bar of bars; track bar.x) {
            <rect
              class="bar"
              [attr.x]="bar.x"
              y="20"
              width="9"
              height="80"
              rx="4.5"
              [style.animation-delay.ms]="bar.delay"
            />
          }
        }
        @case ('atmos') {
          <path d="M120 108V58M102 108H138" />
          <circle class="solid" cx="120" cy="50" r="8" />
          <path class="wave w1" d="M102 36Q90 50 102 64M138 36Q150 50 138 64" />
          <path class="wave w2" d="M84 24Q62 50 84 76M156 24Q178 50 156 76" />
          <path class="wave w3" d="M66 12Q34 50 66 88M174 12Q206 50 174 88" />
        }
        @case ('electrolingo') {
          <path
            class="wire"
            d="M30 60V24H68L74 12L86 36L98 12L110 36L122 12L128 24H168M204 24H214V98H30V60"
          />
          <path
            class="flow"
            d="M30 60V24H68L74 12L86 36L98 12L110 36L122 12L128 24H168M204 24H214V98H30V60"
          />
          <path class="solid" d="M168 6L198 24L168 42Z" />
          <path d="M200 6V42" />
          <path class="wave w1" d="M190 54L202 68M206 50L218 64" />
          <path d="M18 54H42M23 66H37" />
        }
        @case ('plc') {
          <path d="M20 10V110M220 10V110" />
          <path
            class="wire"
            d="M20 38H72M88 38H122M138 38H172M204 38H220M20 86H72M88 86H172M204 86H220"
          />
          <path class="flow" d="M20 38H72M88 38H122M138 38H172M204 38H220" />
          <path d="M72 24V52M88 24V52M122 24V52M138 24V52M72 72V100M88 72V100" />
          <circle class="lamp" cx="188" cy="38" r="16" />
          <circle cx="188" cy="86" r="16" />
        }
        @case ('embedded') {
          @for (bit of bits; track bit) {
            <rect
              class="bit"
              [attr.x]="14 + bit * 27"
              y="46"
              width="22"
              height="30"
              rx="3"
              [style.animation-delay.ms]="bit * 220"
            />
          }
          <path d="M14 94H226M214 84L226 94L214 104" />
        }
        @case ('sobremesa') {
          <path class="solid" d="M70 52H160C160 88 144 100 115 100S70 88 70 52Z" />
          <path d="M160 60H172Q188 60 184 74T156 84M52 110H180" />
          <path class="steam s1" d="M94 42Q84 32 94 24T94 6" />
          <path class="steam s2" d="M115 42Q105 32 115 24T115 6" />
          <path class="steam s3" d="M136 42Q126 32 136 24T136 6" />
        }
        @case ('tx') {
          <path
            class="solid"
            d="M34 8H206Q214 8 214 16V104Q214 112 206 112H34Q26 112 26 104V16Q26 8 34 8Z"
          />
          <path class="cut" d="M70 14V106" />
          <path class="code" d="M40 28H56M40 46H52M40 64H58M40 82H50" />
          <path class="code type t1" pathLength="100" d="M86 30H138" />
          <path class="code type t2" pathLength="100" d="M98 50H184" />
          <path class="code type t3" pathLength="100" d="M98 70H156" />
          <path class="code type t4" pathLength="100" d="M86 90H112" />
          <rect class="cursor" x="122" y="80" width="11" height="20" />
        }
        @case ('solar') {
          <circle class="lamp" cx="42" cy="34" r="14" />
          <path
            class="rays"
            d="M42 6V12M42 56V62M14 34H20M64 34H70M22 14L27 19M57 49L62 54M62 14L57 19M27 49L22 54"
          />
          <path class="solid" d="M96 36H206L226 98H76Z" />
          <path class="cut" d="M89 57H213M83 78H220M133 36L126 98M170 36L176 98" />
          <path class="glint" d="M100 36H118L100 98H80Z" />
        }
      }
    </svg>
  `,
  styleUrl: './signal-art.css',
})
export class SignalArt {
  readonly id = input.required<ProjectId>();
  protected readonly bits = [0, 1, 2, 3, 4, 5, 6, 7];
  protected readonly bars = Array.from({ length: 12 }, (_, i) => ({
    x: 22 + i * 17,
    delay: -((i * 367) % 1100),
  }));
}
