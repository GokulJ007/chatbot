from enum import Enum


class Role(str, Enum):
    ADMIN = "admin"
    USER = "user"
    GUEST = "guest"


ROLE_HIERARCHY = {
    Role.ADMIN: 3,
    Role.USER: 2,
    Role.GUEST: 1,
}
