package repository

import "time"

func calculateStreak(days []time.Time, now time.Time) (int32, int32) {
	if len(days) == 0 {
		return 0, 0
	}

	normalizedDays := make([]time.Time, len(days))
	for i, day := range days {
		year, month, date := day.Date()
		normalizedDays[i] = time.Date(year, month, date, 0, 0, 0, 0, time.UTC)
	}

	longest := int32(1)
	run := int32(1)
	for i := 1; i < len(normalizedDays); i++ {
		if normalizedDays[i].Sub(normalizedDays[i-1]) == 24*time.Hour {
			run++
		} else {
			run = 1
		}
		if run > longest {
			longest = run
		}
	}

	current := int32(0)
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	latest := normalizedDays[len(normalizedDays)-1]
	if latest.Equal(today) || latest.Equal(today.AddDate(0, 0, -1)) {
		current = 1
		for i := len(normalizedDays) - 1; i > 0; i-- {
			if normalizedDays[i].Sub(normalizedDays[i-1]) != 24*time.Hour {
				break
			}
			current++
		}
	}

	return current, longest
}
