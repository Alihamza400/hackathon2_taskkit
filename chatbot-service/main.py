import os
import google.generativeai as genai
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, create_engine, select
from mcp.server.fastmcp import FastMCP
from dotenv import load_dotenv
from models import Todo, User # Referenced from local copy

load_dotenv()

# Setup Database
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

# Setup MCP
mcp = FastMCP("Neural Assistant Protocol")

# MCP Tools
@mcp.tool()
def list_tasks(user_id: str) -> str:
    """Lists all tasks for a specific user."""
    with Session(engine) as session:
        statement = select(Todo).where(Todo.user_id == user_id)
        results = session.exec(statement).all()
        if not results:
            return "No tasks found in the protocol."
        
        task_list = []
        for task in results:
            status = "Synchronized" if task.completed else "Pending"
            task_list.append(f"- [{status}] {task.title} (ID: {task.id}): {task.description or 'No description'}")
        
        return "\n".join(task_list)

@mcp.tool()
def create_task(user_id: str, title: str, description: str = None) -> str:
    """Creates a new task in the protocol."""
    with Session(engine) as session:
        new_todo = Todo(title=title, description=description, user_id=user_id)
        session.add(new_todo)
        session.commit()
        session.refresh(new_todo)
        return f"Successfully injected task: {new_todo.title} (ID: {new_todo.id})"

@mcp.tool()
def update_task(task_id: int, title: str = None, description: str = None, completed: bool = None) -> str:
    """Updates an existing task."""
    with Session(engine) as session:
        task = session.get(Todo, task_id)
        if not task:
            return f"Error: Task {task_id} not found."
        
        if title is not None: task.title = title
        if description is not None: task.description = description
        if completed is not None: task.completed = completed
        
        session.add(task)
        session.commit()
        session.refresh(task)
        return f"Updated task {task_id}."

@mcp.tool()
def delete_task(task_id: int) -> str:
    """Deletes a task from the protocol."""
    with Session(engine) as session:
        task = session.get(Todo, task_id)
        if not task:
            return f"Error: Task {task_id} not found."
        
        session.delete(task)
        session.commit()
        return f"Successfully purged task {task_id}."

# Setup Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Define tools for Gemini
gemini_tools = [list_tasks, create_task, update_task, delete_task]
model = genai.GenerativeModel(
    model_name='gemini-flash-latest', # Alias to help with quota/availability
    tools=gemini_tools
)

# FastAPI for Frontend Chat
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/chat")
async def chat_endpoint(request: Request):
    try:
        data = await request.json()
        message = data.get("message")
        user_id = data.get("user_id")
        
        # We include user_id in the prompt context
        prompt = f"Context: User ID is {user_id}. {message}"
        
        chat = model.start_chat(enable_automatic_function_calling=True)
        response = chat.send_message(prompt)
        
        return {"response": response.text}
    except Exception as e:
        print(f"Chat Error: {str(e)}")
        return {"response": f"Neural Protocol Error: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
