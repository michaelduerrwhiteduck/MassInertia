#!/bin/bash

# Kill any existing dotnet processes
pkill -f "dotnet run" || true

# Clear port conflicts
echo "Checking for existing processes on port 5000..."
lsof -i :5000 | grep LISTEN
if [ $? -eq 0 ]; then
    echo "Killing processes on port 5000..."
    lsof -ti :5000 | xargs kill -9
fi

# Build the project
echo "Building the project..."
dotnet build

# Run on a specific port
echo "Starting the application on http://localhost:5000..."
dotnet run --urls http://localhost:5000
