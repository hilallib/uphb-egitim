(() => {
  document.querySelectorAll('.guide blockquote button').forEach(button => {
    if (!navigator.clipboard) return
    button.hidden = false
    button.addEventListener('click', async () => {
      const paragraph = button.previousElementSibling
      try {
        await navigator.clipboard.writeText(paragraph.innerText)
        button.textContent = 'Kopyalandı ✓'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(paragraph)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        button.textContent = 'Metni seçtim, kopyalayabilirsin'
      }
    })
  })
  const lab = document.querySelector('.guide .lab')
  if (!lab) return
  function serve() {
    const [people,bowls] = Array.from(lab.querySelectorAll('input'), input => {
      input.previousElementSibling.textContent = input.value
      return Number(input.value)
    })
    const served = Math.min(people,bowls)
    const queue = lab.querySelector('.queue')
    queue.replaceChildren()
    for (let i=0; i<people; i++) {
      const dot = document.createElement('i')
      if (i>=served) dot.className='wait'
      queue.append(dot)
    }
    const reason = people === bowls ? 'Sıra ve kâseler bitti.' : people < bowls ? 'Sıra bitti.' : 'Kâseler bitti.'
    lab.querySelector('output').textContent = served+' kişi servis aldı. '+(people-served)+' kişi bekliyor. '+(bowls-served)+' kâse kaldı. '+reason
  }
  lab.addEventListener('input', serve)
  lab.hidden=false
  serve()
})()
