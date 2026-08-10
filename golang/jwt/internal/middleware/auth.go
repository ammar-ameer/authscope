package middleware

import (
	"github.com/ammar-ameer/authscope/golang/jwt/internal/models"
	"github.com/ammar-ameer/authscope/golang/jwt/internal/utils"
	"github.com/gin-gonic/gin"
	"strings"
)

func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(401, gin.H{"error": "Authorization header is missing"})
			return
		}

		if strings.HasPrefix(authHeader, "Bearer ") {
			token := authHeader[7:]
			if token == "" {
				c.AbortWithStatusJSON(401, gin.H{"error": "Token is missing"})
				return
			}
			claims, err := utils.VerifyAccessToken(token)
			if err != nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "Invalid or expired token"})
				return
			}
			user, err := models.FindUserByID(claims.Subject)
			if err != nil || user == nil {
				c.AbortWithStatusJSON(401, gin.H{"error": "User not found"})
				return
			}
			if !user.IsActive {
				c.AbortWithStatusJSON(403, gin.H{"error": "User account is inactive"})
				return
			}
			c.Set("user", user)
			c.Next()
		} else {
			c.AbortWithStatusJSON(401, gin.H{"error": "Invalid authorization header format"})
			return
		}
	}
}
