// Phones lose a lot of height to the browser's bars, so the game asks for full
// screen there. Computers and tablets have enough room without it.
const isPhone = () => window.matchMedia('(pointer: coarse)').matches
  && Math.min(window.screen.width, window.screen.height) < 600;

// Browsers only allow this just after a tap. iPhones don't support it and
// anyone may refuse, and the game then carries on as normal. Resolves once the
// browser has answered, or after a second if it never does.
export async function enterFullscreen() {
  const page = document.documentElement;
  if (!isPhone() || document.fullscreenElement || !page.requestFullscreen) return;
  const answered = page.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  await Promise.race([answered, new Promise((resolve) => { setTimeout(resolve, 1000); })]);
}
