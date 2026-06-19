from queue import Queue

notification_queue = Queue()

notification_queue.put("Order Delivered")
notification_queue.put("Payment Successful")

def send_notification(notification):
    print("Sending: {notification}")
    return True

while not notification_queue.empty():

    notification = notification_queue.get()

    for attempt in range(3):

        if send_notification(notification):
            print("Delivered Successfully\n")
            break


        