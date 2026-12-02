async function enablePush() 
{
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) 
  {
    alert('Push notifications are not supported in this browser');
    return;
  }

  try 
  {
    // Register the service worker
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;

    // Ask the user for permission
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') 
    {
      alert('Notifications were not allowed');
      return;
    }

    // Get the public key from the server
    const { key } = await (await fetch('/api/push/key')).json();

    // Create the subscription
    const subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key),
    });

    // Send it to the server to save
    const res = await fetch('/api/push/subscribe', 
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription),
    });

    if (res.ok) 
    {
      alert('Notifications enabled!');
    } else 
    {
      alert('Could not save subscription. Are you logged in?');
    }
  } catch (err) 
  {
    console.error(err);
    alert('Something went wrong: ' + err.message);
  }
}

// Converts the public key into the format the browser needs
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}
