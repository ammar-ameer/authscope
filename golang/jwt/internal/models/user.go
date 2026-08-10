package models

import (
	"context"
	"github.com/ammar-ameer/authscope/golang/jwt/internal/config"
	"github.com/ammar-ameer/authscope/golang/jwt/internal/types"
	"github.com/jackc/pgx/v5"
	"time"
)

func dbCtx() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), 5*time.Second)
}

func CreateUser(email, hashedPassword string) (*types.User, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	var user types.User
	err := config.DB.QueryRow(ctx,
		"INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, is_active, created_at, updated_at",
		email, hashedPassword,
	).Scan(&user.ID, &user.Email, &user.IsActive, &user.CreatedAt, &user.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func FindUserByEmail(email string) (*types.User, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	var user types.User
	err := config.DB.QueryRow(ctx,
		"SELECT id, email, password, is_active, created_at, updated_at FROM users WHERE email=$1",
		email,
	).Scan(&user.ID, &user.Email, &user.Password, &user.IsActive, &user.CreatedAt, &user.UpdatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

func FindUserByID(userID string) (*types.User, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	var user types.User
	err := config.DB.QueryRow(ctx,
		"SELECT id, email, is_active, created_at, updated_at FROM users WHERE id=$1",
		userID,
	).Scan(&user.ID, &user.Email, &user.IsActive, &user.CreatedAt, &user.UpdatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

func IsActiveUser(userID string) (bool, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	var isActive bool
	err := config.DB.QueryRow(ctx,
		"SELECT is_active FROM users WHERE id=$1",
		userID,
	).Scan(&isActive)
	if err != nil {
		if err == pgx.ErrNoRows {
			return false, nil
		}
		return false, err
	}
	return isActive, nil
}
