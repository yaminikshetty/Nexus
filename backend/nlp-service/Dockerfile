FROM python:3.10-slim
WORKDIR /app
# We need to copy requirements or create it if missing. Let's create a minimal requirements file inside the Dockerfile via echo.
RUN pip install --no-cache-dir fastapi uvicorn pydantic textblob sentence-transformers pymongo
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
