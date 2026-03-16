# Functional Specification: Core Todo Features

## Overview
The Hackathon II Todo application provides a web-based interface for managing tasks. It supports basic CRUD operations and is designed for future multi-user integration.

## Tasks Management

### 1. Add Task
- **Description**: Users can create new tasks.
- **Data**: Title (string), Description (string, optional), Completed (boolean, default: false).
- **Validation**: Title cannot be empty.

### 2. View Tasks
- **Description**: Users can see a list of all tasks.
- **Filter**: Ability to filter by "All", "Active", and "Completed".

### 3. Update Task
- **Description**: Users can edit the title and description of an existing task.

### 4. Toggle Completion
- **Description**: Users can mark a task as completed or incomplete.

### 5. Delete Task
- **Description**: Users can permanently remove a task.

## Multi-User Concept (Future)
- Users will authenticate using JWT.
- Tasks will be associated with a `user_id`.
- Users can only view and manage their own tasks.
