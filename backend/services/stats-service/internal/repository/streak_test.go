package repository

import (
	"testing"
	"time"
)

func TestCalculateStreak(t *testing.T) {
	now := time.Date(2026, time.January, 10, 12, 0, 0, 0, time.UTC)
	day := func(offset int) time.Time {
		return now.AddDate(0, 0, offset).Truncate(24 * time.Hour)
	}

	tests := []struct {
		name        string
		days        []time.Time
		wantCurrent int32
		wantLongest int32
	}{
		{name: "consecutive through today", days: []time.Time{day(-2), day(-1), day(0)}, wantCurrent: 3, wantLongest: 3},
		{name: "consecutive through yesterday", days: []time.Time{day(-2), day(-1)}, wantCurrent: 2, wantLongest: 2},
		{name: "old streak is no longer current", days: []time.Time{day(-6), day(-5), day(-4)}, wantCurrent: 0, wantLongest: 3},
		{name: "new current streak preserves longest", days: []time.Time{day(-6), day(-5), day(-4), day(-1), day(0)}, wantCurrent: 2, wantLongest: 3},
		{name: "no completions", days: nil, wantCurrent: 0, wantLongest: 0},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			current, longest := calculateStreak(test.days, now)
			if current != test.wantCurrent || longest != test.wantLongest {
				t.Fatalf("calculateStreak() = (%d, %d), want (%d, %d)", current, longest, test.wantCurrent, test.wantLongest)
			}
		})
	}
}
