from ariadne import ScalarType
from datetime import datetime

# DateTime scalar
date_time_scalar = ScalarType("DateTime")


@date_time_scalar.serializer
def serialize_datetime(value):
    """Serialize datetime to ISO format string."""
    if isinstance(value, datetime):
        return value.isoformat()
    return value


@date_time_scalar.value_parser
def parse_datetime_value(value):
    """Parse datetime from string."""
    if isinstance(value, str):
        return datetime.fromisoformat(value.replace('Z', '+00:00'))
    return value


@date_time_scalar.literal_parser
def parse_datetime_literal(ast, variable_values=None):
    """Parse datetime from GraphQL literal."""
    value = str(ast.value)
    return parse_datetime_value(value)
