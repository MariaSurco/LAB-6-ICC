from decimal import Decimal

import boto3

from app.config import settings

_dynamodb_resource = boto3.resource("dynamodb", region_name=settings.aws_region)


def get_users_table():
    return _dynamodb_resource.Table(settings.dynamodb_users_table)


def get_admin_table():
    return _dynamodb_resource.Table(settings.dynamodb_admin_table)


def decimal_to_native(value):
    """Convierte recursivamente objetos Decimal de DynamoDB a int/float nativos."""
    if isinstance(value, list):
        return [decimal_to_native(v) for v in value]
    if isinstance(value, dict):
        return {k: decimal_to_native(v) for k, v in value.items()}
    if isinstance(value, Decimal):
        if value % 1 == 0:
            return int(value)
        return float(value)
    return value
