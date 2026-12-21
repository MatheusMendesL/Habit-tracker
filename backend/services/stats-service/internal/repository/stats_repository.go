package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"math"
	"stats-service/db"
	AppErr "stats-service/internal/errors"
	"time"

	"github.com/google/uuid"
)

type StatsRepository struct {
	q *db.Queries
}

func NewStatsRepository(q *db.Queries) *StatsRepository {
	return &StatsRepository{q: q}
}

func (r *StatsRepository) CreateUserStats(ctx context.Context, userID uuid.UUID) (db.UserStats, error) {
	userStats, err := r.q.EnsureUserStats(ctx, userID)

	if err != nil {
		return db.UserStats{}, err
	}

	return userStats, nil
}

func (r *StatsRepository) GetUserStats(ctx context.Context, userID uuid.UUID) (db.UserStats, error) {
	userStats, err := r.q.GetUserStats(ctx, userID)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return db.UserStats{}, AppErr.ErrUserStatsNotFound
		}
		return db.UserStats{}, err
	}

	return userStats, nil
}

func (r *StatsRepository) RefreshUserStats(ctx context.Context, userID uuid.UUID) error {
	completedHabits, err := r.q.CountCompletedHabitsByUser(ctx, userID)
	if err != nil {
		return err
	}
	completedRoutines, err := r.q.CountCompletedRoutinesByUser(ctx, userID)
	if err != nil {
		return err
	}
	if completedHabits > math.MaxInt32 || completedRoutines > math.MaxInt32 {
		return fmt.Errorf("completion count exceeds stats storage capacity")
	}

	habitDays, err := r.q.ListHabitCompletionDaysByUser(ctx, userID)
	if err != nil {
		return err
	}
	routineDays, err := r.q.ListRoutineCompletionDaysByUser(ctx, userID)
	if err != nil {
		return err
	}
	now := time.Now().UTC()
	currentHabitStreak, longestHabitStreak := calculateStreak(habitDays, now)
	currentRoutineStreak, longestRoutineStreak := calculateStreak(routineDays, now)

	return r.q.RefreshUserStats(ctx, db.RefreshUserStatsParams{
		UserID:               userID,
		CompletedHabits:      int32(completedHabits),
		CompletedRoutines:    int32(completedRoutines),
		CurrentHabitStreak:   currentHabitStreak,
		LongestHabitStreak:   longestHabitStreak,
		CurrentRoutineStreak: currentRoutineStreak,
		LongestRoutineStreak: longestRoutineStreak,
	})
}

func (r *StatsRepository) DeleteUserStats(ctx context.Context, userID uuid.UUID) error {
	return r.q.DeleteUserStats(ctx, userID)
}

func (r *StatsRepository) RegisterHabitCompletion(ctx context.Context, userID uuid.UUID, completedAt time.Time) error {
	_, err := r.q.GetUserStats(ctx, userID)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AppErr.ErrUserStatsNotFound
		}
		return err
	}

	return r.q.IncrementCompletedHabits(ctx, userID)
}

func (r *StatsRepository) UndoHabitCompletion(ctx context.Context, userID uuid.UUID, completedAt time.Time) error {
	_, err := r.q.GetUserStats(ctx, userID)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AppErr.ErrUserStatsNotFound
		}
		return err
	}

	return r.q.DecrementCompletedHabits(ctx, userID)
}

func (r *StatsRepository) RegisterRoutineCompletion(ctx context.Context, userID uuid.UUID, completedAt time.Time) error {
	_, err := r.q.GetUserStats(ctx, userID)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AppErr.ErrUserStatsNotFound
		}
		return err
	}

	return r.q.IncrementCompletedRoutines(ctx, userID)
}

func (r *StatsRepository) UndoRoutineCompletion(ctx context.Context, userID uuid.UUID, completedAt time.Time) error {
	_, err := r.q.GetUserStats(ctx, userID)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AppErr.ErrUserStatsNotFound
		}
		return err
	}

	return r.q.DecrementCompletedRoutines(ctx, userID)
}
