import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Activity, ActivityService, CheckIn } from '../../core/services/activity.service';
import { HeatmapComponent } from '../../shared/ui/heatmap.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { addDays, dayKey, dayLabel, startOfDay } from '../../shared/utils/date';

type Filter = 'all' | 'habit' | 'routine';

interface DayGroup {
  key: string;
  label: string;
  items: CheckIn[];
}

const PAGE = 10;

@Component({
  selector: 'app-history',
  imports: [DatePipe, RouterLink, IconComponent, HeatmapComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class HistoryComponent implements OnInit {
  private readonly activityService = inject(ActivityService);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly activity = signal<Activity | null>(null);
  readonly filter = signal<Filter>('all');
  readonly visibleDays = signal(PAGE);

  readonly filtered = computed(() => {
    const items = this.activity()?.checkIns ?? [];
    const filter = this.filter();
    return filter === 'all' ? items : items.filter((item) => item.kind === filter);
  });

  readonly counts = computed(() => {
    const all = this.activity()?.checkIns ?? [];
    return {
      all: all.length,
      habit: all.filter((i) => i.kind === 'habit').length,
      routine: all.filter((i) => i.kind === 'routine').length,
    };
  });

  readonly heat = computed(() => ActivityService.countByDay(this.filtered()));

  readonly groups = computed<DayGroup[]>(() => {
    const map = new Map<string, CheckIn[]>();
    for (const item of this.filtered()) {
      const key = dayKey(item.date);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return [...map.entries()].map(([key, items]) => ({ key, label: dayLabel(key), items }));
  });

  readonly shownGroups = computed(() => this.groups().slice(0, this.visibleDays()));

  readonly summary = computed(() => {
    const heat = this.heat();
    const keys = Object.keys(heat).sort();
    let best = 0;
    let run = 0;
    let previous: string | null = null;
    for (const key of keys) {
      const [y, m, d] = key.split('-').map(Number);
      const expected = previous ? dayKey(addDays(new Date(y, m - 1, d), -1)) : null;
      run = previous && expected === previous ? run + 1 : 1;
      best = Math.max(best, run);
      previous = key;
    }
    const monthStart = dayKey(new Date(startOfDay().getFullYear(), startOfDay().getMonth(), 1));
    const thisMonth = keys
      .filter((key) => key >= monthStart)
      .reduce((sum, key) => sum + heat[key], 0);
    const busiest = keys.reduce((top, key) => (heat[key] > (heat[top] ?? 0) ? key : top), '');
    return {
      total: this.filtered().length,
      activeDays: keys.length,
      bestRun: best,
      thisMonth,
      busiest: busiest ? { label: dayLabel(busiest), count: heat[busiest] } : null,
    };
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    this.activityService.load().subscribe({
      next: (activity) => {
        this.activity.set(activity);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar seu histórico.');
        this.loading.set(false);
      },
    });
  }

  setFilter(filter: Filter): void {
    this.filter.set(filter);
    this.visibleDays.set(PAGE);
  }

  showMore(): void {
    this.visibleDays.update((n) => n + PAGE);
  }
}
