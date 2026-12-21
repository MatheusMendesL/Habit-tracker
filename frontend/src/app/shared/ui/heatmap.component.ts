import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { addDays, dayKey, startOfDay } from '../utils/date';

interface Cell {
  key: string;
  count: number;
  level: number;
  future: boolean;
  label: string;
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });

/** Contribution-style calendar: one column per week, Sunday on top. */
@Component({
  selector: 'app-heatmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="heatmap" #scroller [style.--weeks]="weeks()">
      <div class="months" aria-hidden="true">
        @for (month of monthLabels(); track $index) {
          <span [style.grid-column]="month.column">{{ month.label }}</span>
        }
      </div>
      <div class="days" aria-hidden="true">
        <span></span><span>seg</span><span></span><span>qua</span><span></span><span>sex</span
        ><span></span>
      </div>
      <div class="grid" role="img" [attr.aria-label]="summary()">
        @for (week of grid(); track $index) {
          <div class="week">
            @for (cell of week; track cell.key) {
              <span
                class="cell"
                [class.future]="cell.future"
                [attr.data-level]="cell.level"
                [title]="cell.label"
              ></span>
            }
          </div>
        }
      </div>
    </div>
    <div class="legend" aria-hidden="true">
      <span>menos</span>
      @for (level of [0, 1, 2, 3, 4]; track level) {
        <span class="cell" [attr.data-level]="level"></span>
      }
      <span>mais</span>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
      container-type: inline-size;
      --gap: 4px;
    }
    .heatmap {
      /* Grow cells to fill the card, between 11px and 22px. */
      --cell: clamp(11px, calc((100cqi - 40px) / var(--weeks) - var(--gap)), 22px);
      display: grid;
      grid-template-columns: auto 1fr;
      grid-template-rows: auto 1fr;
      column-gap: 8px;
      row-gap: 6px;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: thin;
    }
    .months {
      grid-column: 2;
      display: grid;
      grid-template-columns: repeat(var(--weeks), var(--cell));
      column-gap: var(--gap);
      color: var(--text-3);
      font-size: 11px;
      white-space: nowrap;
    }
    .days {
      grid-row: 2;
      display: grid;
      grid-template-rows: repeat(7, var(--cell));
      row-gap: var(--gap);
      color: var(--text-3);
      font-size: 10px;
      line-height: var(--cell);
    }
    .days span {
      height: var(--cell);
    }
    .grid {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: var(--cell);
      column-gap: var(--gap);
    }
    .week {
      display: grid;
      grid-template-rows: repeat(7, var(--cell));
      row-gap: var(--gap);
    }
    .cell {
      display: block;
      width: var(--cell);
      height: var(--cell);
      border-radius: calc(var(--cell) / 4);
      background: var(--heat-0);
      transition: transform 0.15s var(--ease);
    }
    .grid .cell:hover {
      transform: scale(1.35);
      outline: 1.5px solid var(--text);
      outline-offset: 0;
    }
    .cell[data-level='1'] {
      background: var(--heat-1);
    }
    .cell[data-level='2'] {
      background: var(--heat-2);
    }
    .cell[data-level='3'] {
      background: var(--heat-3);
    }
    .cell[data-level='4'] {
      background: var(--heat-4);
    }
    .cell.future {
      visibility: hidden;
    }
    .legend {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      color: var(--text-3);
      font-size: 11px;
    }
    .legend .cell {
      width: 11px;
      height: 11px;
      border-radius: 3px;
    }
    .legend span:first-child {
      margin-right: 4px;
    }
    .legend span:last-child {
      margin-left: 4px;
    }
    @media (max-width: 640px) {
      :host {
        --gap: 3px;
      }
    }
  `,
})
export class HeatmapComponent {
  /** day key (YYYY-MM-DD) → number of check-ins */
  readonly counts = input<Record<string, number>>({});
  readonly weeks = input(20);

  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  constructor() {
    // Keep the most recent weeks in view when the grid is wider than its box.
    afterRenderEffect(() => {
      this.grid();
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollLeft = el.scrollWidth;
    });
  }

  readonly grid = computed<Cell[][]>(() => {
    const counts = this.counts();
    const max = Math.max(1, ...Object.values(counts));
    const today = startOfDay();
    const start = addDays(today, -(this.weeks() - 1) * 7 - today.getDay());
    const weeks: Cell[][] = [];
    for (let w = 0; w < this.weeks(); w++) {
      const week: Cell[] = [];
      for (let d = 0; d < 7; d++) {
        const date = addDays(start, w * 7 + d);
        const key = dayKey(date);
        const count = counts[key] ?? 0;
        const level = count === 0 ? 0 : Math.min(4, Math.ceil((count / max) * 4));
        week.push({
          key,
          count,
          level,
          future: date > today,
          label: `${count} ${count === 1 ? 'conclusão' : 'conclusões'} · ${fmt.format(date)}`,
        });
      }
      weeks.push(week);
    }
    return weeks;
  });

  readonly monthLabels = computed(() => {
    const labels: { label: string; column: number }[] = [];
    let last = -1;
    this.grid().forEach((week, index) => {
      const month = Number(week[0].key.slice(5, 7)) - 1;
      if (month !== last) {
        const prev = labels[labels.length - 1];
        const label = { label: MONTHS[month], column: index + 1 };
        // A partial month squeezed against the next one: keep only the newer label.
        if (prev && index + 1 - prev.column < 3) labels[labels.length - 1] = label;
        else if (index < this.weeks() - 2) labels.push(label);
        last = month;
      }
    });
    return labels;
  });

  readonly summary = computed(() => {
    const total = Object.values(this.counts()).reduce((sum, n) => sum + n, 0);
    return `${total} conclusões nas últimas ${this.weeks()} semanas`;
  });
}
