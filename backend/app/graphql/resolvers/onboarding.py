"""GraphQL resolvers for onboarding."""
from ariadne import MutationType
from app.graphql.context import GraphQLContext
from app.services.onboarding_service import OnboardingService
from typing import Any, Dict

mutation = MutationType()


@mutation.field("completeOnboarding")
async def resolve_complete_onboarding(obj: Any, info: Any, input: Dict[str, Any]) -> Dict[str, Any]:
    """
    Complete onboarding for a new user.
    
    Creates a tenant, first location, and associates the user as owner.
    """
    context: GraphQLContext = info.context
    
    # Must be authenticated to complete onboarding
    if not context.user:
        return {
            "success": False,
            "tenant": None,
            "user": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    user_id = context.user["_id"]
    
    # Complete onboarding
    onboarding_service = OnboardingService(context.db)
    tenant, user, error = await onboarding_service.complete_onboarding(user_id, input)
    
    if error:
        return {
            "success": False,
            "tenant": None,
            "user": None,
            "errors": [{"code": "ONBOARDING_FAILED", "message": error}]
        }
    
    return {
        "success": True,
        "tenant": tenant,
        "user": user,
        "errors": []
    }
