self.addEventListener("push", (event) => {
  const data = event.data?.json?.() ?? { title: "DOSA", body: "Você tem uma atualização na sua rotina." }
  event.waitUntil(self.registration.showNotification(data.title ?? "DOSA", {
    body: data.body,
    icon: "/favicon.svg",
    tag: data.tag ?? "dosa-reminder",
    data: data.url ?? "/",
  }))
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow(event.notification.data || "/"))
})
