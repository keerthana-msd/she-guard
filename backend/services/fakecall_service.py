def trigger_fake_call(user_id: int) -> bool:
    """
    Business logic to trigger a fake call UI on the frontend.
    This would interact with frontend WebSocket or push notification.
    """
    print(f"Fake call triggered for User {user_id}")
    return True
