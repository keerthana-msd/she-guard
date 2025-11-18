from threading import Thread
import time

def send_periodic_reminders():
    """
    Example background job to send periodic reminders or cleanup tasks.
    Runs in a separate thread.
    """
    while True:
        print("Running periodic reminder task...")
        # Add your reminder sending logic here, e.g., check users to notify
        time.sleep(3600)  # wait 1 hour before repeating

def start_background_jobs():
    """
    Start all background jobs in separate threads.
    Call this from your Flask app startup if you want to run background tasks.
    """
    reminder_thread = Thread(target=send_periodic_reminders)
    reminder_thread.daemon = True  # dies when main thread exits
    reminder_thread.start()
