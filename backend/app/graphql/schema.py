from ariadne import make_executable_schema, load_schema_from_path, snake_case_fallback_resolvers
from pathlib import Path
from app.graphql.resolvers.query import query, user_type
from app.graphql.resolvers.mutation import mutation as main_mutation
from app.graphql.resolvers.onboarding import mutation as onboarding_mutation
from app.graphql.resolvers.billing import mutation as billing_mutation, query as billing_query
from app.graphql.resolvers.device import device_type
from app.graphql.types import date_time_scalar

# Load schema
type_defs = load_schema_from_path(str(Path(__file__).parent / "schema.graphql"))

# Create executable schema
schema = make_executable_schema(
    type_defs,
    query,
    billing_query,
    main_mutation,
    onboarding_mutation,
    billing_mutation,
    device_type,
    user_type,
    date_time_scalar,
    snake_case_fallback_resolvers
)
