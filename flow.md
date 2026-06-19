notification_queue = Queue()
👉 Create an empty queue.

notification_queue.put("Order Delivered")
notification_queue.put("Payment Successful")
👉 Add notifications into queue.

[
  "Order Delivered",
  "Payment Successful"
]
def send_notification(notification):
👉 Create function to send notification.

print(f"Sending: {notification}")
return True
👉 Prints notification and returns success.
eg: Sending: Order Delivered

while not notification_queue.empty():
👉 Run loop until queue becomes empty.

[
  "Order Delivered",
  "Payment Successful"
]
Queue is NOT empty ✅

notification = notification_queue.get()
👉 Remove first notification from queue.
Queue follows FIFO
(FIFO = First In First Out)