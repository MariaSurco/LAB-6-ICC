import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

import boto3
from botocore.exceptions import ClientError

from app.config import settings

client = boto3.client("dynamodb", region_name=settings.aws_region)


def table_exists(table_name: str) -> bool:
    try:
        client.describe_table(TableName=table_name)
        return True
    except ClientError as exc:
        if exc.response["Error"]["Code"] == "ResourceNotFoundException":
            return False
        raise


def create_admin_table():
    if table_exists(settings.dynamodb_admin_table):
        print(f"Tabla '{settings.dynamodb_admin_table}' ya existe.")
        return

    client.create_table(
        TableName=settings.dynamodb_admin_table,
        KeySchema=[{"AttributeName": "username", "KeyType": "HASH"}],
        AttributeDefinitions=[{"AttributeName": "username", "AttributeType": "S"}],
        BillingMode="PAY_PER_REQUEST",
    )
    client.get_waiter("table_exists").wait(TableName=settings.dynamodb_admin_table)
    print(f"Tabla '{settings.dynamodb_admin_table}' creada.")


def create_users_table():
    if table_exists(settings.dynamodb_users_table):
        print(f"Tabla '{settings.dynamodb_users_table}' ya existe.")
        return

    client.create_table(
        TableName=settings.dynamodb_users_table,
        KeySchema=[{"AttributeName": "id", "KeyType": "HASH"}],
        AttributeDefinitions=[
            {"AttributeName": "id", "AttributeType": "S"},
            {"AttributeName": "email", "AttributeType": "S"},
        ],
        GlobalSecondaryIndexes=[
            {
                "IndexName": "email-index",
                "KeySchema": [{"AttributeName": "email", "KeyType": "HASH"}],
                "Projection": {"ProjectionType": "ALL"},
            }
        ],
        BillingMode="PAY_PER_REQUEST",
    )
    client.get_waiter("table_exists").wait(TableName=settings.dynamodb_users_table)
    print(f"Tabla '{settings.dynamodb_users_table}' creada.")


if __name__ == "__main__":
    create_admin_table()
    create_users_table()
    print("Listo: tablas DynamoDB verificadas/creadas.")
