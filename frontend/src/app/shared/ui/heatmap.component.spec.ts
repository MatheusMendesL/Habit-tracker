import { TestBed } from '@angular/core/testing';
import { HeatmapComponent } from './heatmap.component';
import { addDays, dayKey, startOfDay } from '../utils/date';

describe('HeatmapComponent', () => {
  function create(counts: Record<string, number>, weeks = 4) {
    const fixture = TestBed.createComponent(HeatmapComponent);
    fixture.componentRef.setInput('counts', counts);
    fixture.componentRef.setInput('weeks', weeks);
    fixture.detectChanges();
    return fixture;
  }

  it('renders one column per week with 7 days each', () => {
    const grid = create({}).componentInstance.grid();
    expect(grid).toHaveLength(4);
    grid.forEach((week) => expect(week).toHaveLength(7));
  });

  it('scales levels against the busiest day', () => {
    const today = dayKey(startOfDay());
    const yesterday = dayKey(addDays(startOfDay(), -1));
    const cells = create({ [today]: 4, [yesterday]: 1 })
      .componentInstance.grid()
      .flat();
    expect(cells.find((c) => c.key === today)?.level).toBe(4);
    expect(cells.find((c) => c.key === yesterday)?.level).toBe(1);
  });

  it('hides days after today', () => {
    const cells = create({}).componentInstance.grid().flat();
    const today = dayKey(startOfDay());
    const future = cells.filter((c) => c.key > today);
    expect(future.every((c) => c.future)).toBe(true);
  });
});
