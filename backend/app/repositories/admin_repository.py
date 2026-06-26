from typing import Optional

from app.dynamo_client import decimal_to_native, get_admin_table


class AdminRepository:
    def __init__(self):
        self.table = get_admin_table()

    def get_by_username(self, username: str) -> Optional[dict]:
        response = self.table.get_item(Key={"username": username})
        item = response.get("Item")
        return decimal_to_native(item) if item else None

    def create(self, admin: dict) -> dict:
        self.table.put_item(Item=admin)
        return admin


admin_repository = AdminRepository()
