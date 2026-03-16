FROM python:3.11-slim-bookworm

WORKDIR /app

# Install system dependencies for psycopg2
RUN apt-get update && apt-get install -y \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Chatbot service might run on a specific port if it has a health check or internal API
EXPOSE 8001

CMD ["python", "main.py"]
