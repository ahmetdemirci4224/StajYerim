// AI asistanını herhangi bir yerden açmak için (ör. ilan arama çubuğu). ChatAssistant bu olayı dinler.
export const CHAT_OPEN_EVENT = 'chat:open';

export function openChat(message?: string) {
  window.dispatchEvent(new CustomEvent<{ message?: string }>(CHAT_OPEN_EVENT, { detail: { message } }));
}
