import pyautogui
import time

# Wait for 3 seconds before starting
time.sleep(3)

# Move the mouse to (100, 100) over 1 second
pyautogui.moveTo(100, 100, duration=1)

# Click at the current position
pyautogui.click()

# Move the mouse relative to its current position
pyautogui.moveRel(200, 0, duration=1)

# Double click
pyautogui.doubleClick()

# Right click
pyautogui.rightClick()

# Scroll up (positive number) or down (negative)
pyautogui.scroll(500)  # Scroll up