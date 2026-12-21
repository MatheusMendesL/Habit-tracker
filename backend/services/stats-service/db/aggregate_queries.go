package db

import (
	"context"
	"time"

	"github.com/google/uuid"
)

func (q *Queries) EnsureUserStats(ctx context.Context, userID uuid.UUID) (UserStats, error) {
	const query = `INSERT INTO user_stats(user_id) VALUES ($1) ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id RETURNING user_id, completed_habits, completed_routines, current_habit_streak, longest_habit_streak, current_routine_streak, longest_routine_streak, created_at, updated_at`

	var stats UserStats
	err := q.db.QueryRowContext(ctx, query, userID).Scan(
		&stats.UserID,
		&stats.CompletedHabits,
		&stats.CompletedRoutines,
		&stats.CurrentHabitStreak,
		&stats.LongestHabitStreak,
		&stats.CurrentRoutineStreak,
		&stats.LongestRoutineStreak,
		&stats.CreatedAt,
		&stats.UpdatedAt,
	)
	return stats, err
}

func (q *Queries) CountCompletedHabitsByUser(ctx context.Context, userID uuid.UUID) (int64, error) {
	const query = `SELECT COUNT(*)
FROM habit_logs hl
JOIN habits h ON h.id = hl.habit_id
WHERE h.user_id = $1`

	var count int64
	err := q.db.QueryRowContext(ctx, query, userID).Scan(&count)
	return count, err
}

func (q *Queries) CountCompletedRoutinesByUser(ctx context.Context, userID uuid.UUID) (int64, error) {
	const query = `SELECT COUNT(*)
FROM routine_logs rl
JOIN routines r ON r.id = rl.routine_id
WHERE r.user_id = $1`

	var count int64
	err := q.db.QueryRowContext(ctx, query, userID).Scan(&count)
	return count, err
}

func (q *Queries) ListHabitCompletionDaysByUser(ctx context.Context, userID uuid.UUID) ([]time.Time, error) {
	const query = `SELECT DISTINCT hl.completed_at::date AS completion_day
FROM habit_logs hl
JOIN habits h ON h.id = hl.habit_id
WHERE h.user_id = $1
ORDER BY completion_day`

	return q.listCompletionDays(ctx, query, userID)
}

func (q *Queries) ListRoutineCompletionDaysByUser(ctx context.Context, userID uuid.UUID) ([]time.Time, error) {
	const query = `SELECT DISTINCT rl.completed_at::date AS completion_day
FROM routine_logs rl
JOIN routines r ON r.id = rl.routine_id
WHERE r.user_id = $1
ORDER BY completion_day`

	return q.listCompletionDays(ctx, query, userID)
}

func (q *Queries) listCompletionDays(ctx context.Context, query string, userID uuid.UUID) ([]time.Time, error) {
	rows, err := q.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var days []time.Time
	for rows.Next() {
		var day time.Time
		if err := rows.Scan(&day); err != nil {
			return nil, err
		}
		days = append(days, day)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return days, nil
}

func (q *Queries) RefreshUserStats(ctx context.Context, arg RefreshUserStatsParams) error {
	const query = `UPDATE user_stats
SET completed_habits = $1,
    completed_routines = $2,
    current_habit_streak = $3,
    longest_habit_streak = $4,
    current_routine_streak = $5,
    longest_routine_streak = $6,
    updated_at = NOW()
WHERE user_id = $7`

	_, err := q.db.ExecContext(ctx, query,
		arg.CompletedHabits,
		arg.CompletedRoutines,
		arg.CurrentHabitStreak,
		arg.LongestHabitStreak,
		arg.CurrentRoutineStreak,
		arg.LongestRoutineStreak,
		arg.UserID,
	)
	return err
}

type RefreshUserStatsParams struct {
	CompletedHabits      int32
	CompletedRoutines    int32
	CurrentHabitStreak   int32
	LongestHabitStreak   int32
	CurrentRoutineStreak int32
	LongestRoutineStreak int32
	UserID               uuid.UUID
}
