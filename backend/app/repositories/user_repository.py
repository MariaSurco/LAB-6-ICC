import base64
import json
from typing import Optional

from boto3.dynamodb.conditions import Attr, Key

from app.dynamo_client import decimal_to_native, get_users_table


class UserRepository:
    def __init__(self):
        self.table = get_users_table()

    def get_by_id(self, user_id: str) -> Optional[dict]:
        response = self.table.get_item(Key={"id": user_id})
        item = response.get("Item")
        return decimal_to_native(item) if item else None

    def get_by_email(self, email: str) -> Optional[dict]:
        response = self.table.query(
            IndexName="email-index",
            KeyConditionExpression=Key("email").eq(email),
        )
        items = response.get("Items", [])
        return decimal_to_native(items[0]) if items else None

    def list_users(self, search: Optional[str], last_key: Optional[str], limit: int) -> tuple[list[dict], Optional[str]]:
        scan_kwargs: dict = {"Limit": limit}

        if search:
            search_lower = search.lower()
            filter_expression = (
                Attr("full_name").contains(search)
                | Attr("username").contains(search)
                | Attr("email").contains(search)
                | Attr("full_name").contains(search_lower)
                | Attr("username").contains(search_lower)
                | Attr("email").contains(search_lower)
            )
            scan_kwargs["FilterExpression"] = filter_expression

        if last_key:
            scan_kwargs["ExclusiveStartKey"] = json.loads(base64.b64decode(last_key).decode("utf-8"))

        response = self.table.scan(**scan_kwargs)
        items = decimal_to_native(response.get("Items", []))

        next_key = response.get("LastEvaluatedKey")
        encoded_next_key = None
        if next_key:
            encoded_next_key = base64.b64encode(json.dumps(next_key).encode("utf-8")).decode("utf-8")

        return items, encoded_next_key

    def create(self, user: dict) -> dict:
        self.table.put_item(Item=user)
        return user

    def update(self, user_id: str, updates: dict) -> dict:
        if not updates:
            return self.get_by_id(user_id)

        update_expression_parts = []
        expression_values = {}
        expression_names = {}

        for key, value in updates.items():
            placeholder = f":{key}"
            name_placeholder = f"#{key}"
            update_expression_parts.append(f"{name_placeholder} = {placeholder}")
            expression_values[placeholder] = value
            expression_names[name_placeholder] = key

        update_expression = "SET " + ", ".join(update_expression_parts)

        response = self.table.update_item(
            Key={"id": user_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values,
            ExpressionAttributeNames=expression_names,
            ReturnValues="ALL_NEW",
        )
        return decimal_to_native(response.get("Attributes"))

    def delete(self, user_id: str) -> None:
        self.table.delete_item(Key={"id": user_id})


user_repository = UserRepository()
