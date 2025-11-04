#!/bin/bash
set -m # Enable job control

# Global flag to track if we initiated the exit
EXITING=false

# Function to handle termination signals and clean up
cleanup() {
    if [ "$EXITING" = true ]; then
        return
    fi
    EXITING=true

    echo "Termination signal received or a child process died. Shutting down all applications..."

    # Use 'kill 0' to send signal to all processes in the same process group (jobs -p is more explicit)
    kill $(jobs -p) 2>/dev/null
    
    # Wait for background processes to exit
    wait $(jobs -p) 2>/dev/null
    
    echo "All applications stopped."
    exit 0
}

# Trap SIGINT and SIGTERM
trap 'cleanup' SIGINT SIGTERM

echo "Starting Icecast2 server..."
icecast2 -c /etc/icecast2/icecast.xml &
PID1=$!

echo "Starting Node client..."
node /app/index.bells.js &
PID2=$!

echo "All applications are running. Monitoring for failures..."

# Wait loop to monitor child processes
while true; do
    # Check if PID1 is still running
    if ! kill -0 $PID1 2>/dev/null; then
        echo "Error: Icecast2 server (PID $PID1) died unexpectedly. Initiating shutdown."
        break
    fi

    # Check if PID2 is still running
    if ! kill -0 $PID2 2>/dev/null; then
        echo "Error: Node client (PID $PID2) died unexpectedly. Initiating shutdown."
        break
    fi

    # Sleep for a short duration before checking again
    sleep 1
done

# If the loop breaks (because a process died), run cleanup
cleanup