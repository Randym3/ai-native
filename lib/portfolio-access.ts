import { getChatGPTUser } from '@/app/chatgpt-auth';

export const portfolioOrigin = 'https://randy-meneses.menesesrandy.chatgpt.site';

export async function portfolioEditorAccess() {
  const user = await getChatGPTUser();
  if (!user) return 'anonymous';
  // The hosting gateway supplies the signed-in ChatGPT identity. Do not accept identity in the form payload.
  return user.email.trim().toLowerCase() === 'menesesrandy@gmail.com' ? 'owner' : 'forbidden';
}
