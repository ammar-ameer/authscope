package models

import (
	"github.com/ammar-ameer/authscope/golang/jwt/internal/config"
	"github.com/ammar-ameer/authscope/golang/jwt/internal/types"
	"github.com/jackc/pgx/v5"
	"time"
)

func StoreRefreshToken(userID, refreshToken string, expiresAt time.Time) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := config.DB.Exec(ctx,
		"INSERT INTO refresh_tokens (user_id, refresh_token, expires_at) VALUES ($1, $2, $3)",
		userID, refreshToken, expiresAt,
	)
	if err != nil {
		return err
	}
	return nil
}

func FindRefreshToken(token string) (*types.RefreshToken, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	var refreshToken types.RefreshToken
	err := config.DB.QueryRow(ctx,
		"SELECT id, user_id, refresh_token, is_revoked, expires_at, created_at FROM refresh_tokens WHERE refresh_token=$1",
		token,
	).Scan(&refreshToken.ID, &refreshToken.UserID, &refreshToken.RefreshToken, &refreshToken.IsRevoked, &refreshToken.ExpiresAt, &refreshToken.CreatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &refreshToken, nil
}

func RevokeRefreshToken(token string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := config.DB.Exec(ctx,
		"UPDATE refresh_tokens SET is_revoked=true WHERE refresh_token=$1",
		token,
	)
	if err != nil {
		return err
	}
	return nil
}

func RevokeAllRefreshTokens(userID string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := config.DB.Exec(ctx,
		"UPDATE refresh_tokens SET is_revoked=true WHERE user_id=$1",
		userID,
	)
	if err != nil {
		return err
	}
	return nil
}
