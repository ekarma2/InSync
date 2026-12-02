// Runs when the server sends a push message
self.addEventListener('push', event => 
{
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'Reminder', 
    {
      body: data.body,
      icon: '/icons/icon-192.png',
      data: { url: data.url || '/' },
    })
  );
});

// Runs when the user clicks the notification
self.addEventListener('notificationclick', event => 
{
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});
