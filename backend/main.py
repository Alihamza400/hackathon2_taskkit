from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from typing import List

from database import create_db_and_tables, get_session
from models import User, Todo, TodoCreate, TodoRead, TodoUpdate
from auth_utils import get_current_user

app = FastAPI(title="Hackathon II - Todo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

@app.get("/")
async def root():
    return {"message": "Welcome to Hackathon II Todo API"}

# Protected Todo endpoints
@app.post("/todos/", response_model=TodoRead)
def create_todo(
    todo: TodoCreate, 
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_todo = Todo.from_orm(todo)
    db_todo.user_id = current_user.id
    session.add(db_todo)
    session.commit()
    session.refresh(db_todo)
    return db_todo

@app.get("/todos/", response_model=List[TodoRead])
def read_todos(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    todos = session.exec(select(Todo).where(Todo.user_id == current_user.id)).all()
    return todos

@app.patch("/todos/{todo_id}", response_model=TodoRead)
def update_todo(
    todo_id: int,
    todo: TodoUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_todo = session.exec(select(Todo).where(Todo.id == todo_id, Todo.user_id == current_user.id)).first()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    todo_data = todo.dict(exclude_unset=True)
    for key, value in todo_data.items():
        setattr(db_todo, key, value)
    
    session.add(db_todo)
    session.commit()
    session.refresh(db_todo)
    return db_todo

@app.delete("/todos/{todo_id}")
def delete_todo(
    todo_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_todo = session.exec(select(Todo).where(Todo.id == todo_id, Todo.user_id == current_user.id)).first()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    session.delete(db_todo)
    session.commit()
    return {"ok": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
