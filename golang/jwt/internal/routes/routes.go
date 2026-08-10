package routes

import (
	"github.com/ammar-ameer/authscope/golang/jwt/internal/controllers"
	"github.com/ammar-ameer/authscope/golang/jwt/internal/middleware"
	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	auth := r.Group("/auth")
	{
		auth.POST("/register", controllers.RegisterUser)
		auth.POST("/login", controllers.LoginUser)
		auth.POST("/refresh", controllers.RefreshToken)
		auth.POST("/logout", controllers.LogoutUser)
		auth.GET("/me", middleware.AuthMiddleware(), controllers.Me)
	}
}
