export function connectCard({letter, music, sound, letterSound, read, close, gift, bears}, celebrate) {
  let firstOpen = true
  const sounds = [sound, letterSound]
  const updateSound = () => sounds.forEach(button => {
    button.setAttribute('aria-pressed', !music.paused)
    button.setAttribute('aria-label', music.paused ? 'Bật nhạc' : 'Tắt nhạc')
  })
  const play = () => music.play().catch(updateSound)
  music.volume = 0.45
  music.addEventListener('play', updateSound)
  music.addEventListener('pause', updateSound)
  sounds.forEach(button => button.addEventListener('click', () => {
    firstOpen = false
    if (music.paused) play()
    else music.pause()
  }))
  read.addEventListener('click', () => {
    letter.showModal()
    letter.scrollTop = 0
    if (firstOpen && music.paused) play()
    firstOpen = false
  })
  close.addEventListener('click', () => letter.close())
  letter.addEventListener('click', event => {
    if (event.target === letter) letter.close()
  })
  gift.addEventListener('click', () => {
    letter.close()
    celebrate('gift')
  })
  bears.addEventListener('click', () => celebrate('hearts'))
}
