from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )
    
    # MongoDB Configuration
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "smart_mirror"
    
    # Redis Configuration
    redis_url: str = "redis://localhost:6379/0"
    
    # OIDC Configuration
    oidc_issuer: str
    oidc_audience: str
    oidc_jwks_uri: str
    
    # Stripe Configuration
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    stripe_price_id_starter: str = ""
    stripe_price_id_pro: str = ""
    stripe_price_id_enterprise: str = ""
    
    # Email Configuration
    sendgrid_api_key: str = ""
    from_email: str = "noreply@smartmirror.com"
    sendgrid_template_welcome: str = ""
    sendgrid_template_invitation: str = ""
    sendgrid_template_payment_failed: str = ""
    sendgrid_template_device_offline: str = ""
    sendgrid_template_trial_ending: str = ""
    web_url: str = "http://localhost:3000"
    
    # App Configuration
    app_env: str = "development"
    api_host: str = "0.0.0.0"
    api_port: int = 4000
    cors_origins: str = "http://localhost:5173,http://localhost:3000"
    
    # JWT Configuration
    jwt_algorithm: str = "RS256"
    access_token_expire_minutes: int = 60
    
    # Device Configuration
    device_provisioning_token_expire_minutes: int = 15
    device_qr_refresh_minutes: int = 15
    
    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS origins from comma-separated string."""
        return [origin.strip() for origin in self.cors_origins.split(",")]


settings = Settings()
