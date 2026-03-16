from datetime import datetime
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)

class User(UserBase, table=True):
    id: str = Field(primary_key=True)
    name: str
    emailVerified: bool = Field(default=False, sa_column_kwargs={"name": "emailVerified"})
    image: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow, sa_column_kwargs={"name": "createdAt"})
    updatedAt: datetime = Field(default_factory=datetime.utcnow, sa_column_kwargs={"name": "updatedAt"})
    
    todos: List["Todo"] = Relationship(back_populates="user")

class TodoBase(SQLModel):
    title: str
    description: Optional[str] = None
    completed: bool = Field(default=False)
    is_archived: bool = Field(default=False)

class Todo(TodoBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[str] = Field(default=None, foreign_key="user.id")
    
    user: Optional[User] = Relationship(back_populates="todos")

class TodoCreate(TodoBase):
    pass

class TodoRead(TodoBase):
    id: int
    user_id: str

class TodoUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
    is_archived: Optional[bool] = None

class Session(SQLModel, table=True):
    id: str = Field(primary_key=True)
    userId: str = Field(foreign_key="user.id", sa_column_kwargs={"name": "userId"})
    token: str
    expiresAt: datetime = Field(sa_column_kwargs={"name": "expiresAt"})
    createdAt: datetime = Field(sa_column_kwargs={"name": "createdAt"})
    updatedAt: datetime = Field(sa_column_kwargs={"name": "updatedAt"})
    ipAddress: Optional[str] = Field(default=None, sa_column_kwargs={"name": "ipAddress"})
    userAgent: Optional[str] = Field(default=None, sa_column_kwargs={"name": "userAgent"})
