import { useEffect, useRef, useState } from 'react'

// Voice in and out using the browser's built-in Web Speech API.
// No server and no API key: Chrome, Edge and Safari support speech
// recognition; Firefox does not, so the mic button is hidden there.
const Recognition =
  typeof window !== 'undefined' &&
  (window.SpeechRecognition || window.webkitSpeechRecognition)

export const canListen = Boolean(Recognition)
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

const errorText = {
  'not-allowed': 'Microphone access was blocked. Allow it in the browser to use voice.',
  'service-not-allowed': 'Microphone access was blocked. Allow it in the browser to use voice.',
  'no-speech': "I didn't hear anything. Press the mic and try again.",
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection.',
}

// onFinal(text) runs once with what the user said, when they stop speaking.
export function useVoice({ onFinal, lang = 'en-IN' }) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState('')
  const recognitionRef = useRef(null)
  const onFinalRef = useRef(onFinal)

  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  // Stop the mic and any speech if the page goes away.
  useEffect(
    () => () => {
      recognitionRef.current?.abort()
      if (canSpeak) window.speechSynthesis.cancel()
    },
    [],
  )

  function start() {
    if (!canListen || listening) return
    if (canSpeak) window.speechSynthesis.cancel()

    const recognition = new Recognition()
    recognition.lang = lang
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    let finalText = ''
    recognition.onresult = (event) => {
      let partial = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        if (result.isFinal) finalText += result[0].transcript
        else partial += result[0].transcript
      }
      setInterim(finalText + partial)
    }
    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        setError(errorText[event.error] ?? 'Voice input stopped. Please try again.')
      }
    }
    recognition.onend = () => {
      setListening(false)
      setInterim('')
      recognitionRef.current = null
      if (finalText.trim()) onFinalRef.current(finalText.trim())
    }

    recognitionRef.current = recognition
    setError('')
    setInterim('')
    setListening(true)
    recognition.start()
  }

  // Stopping keeps what was heard so far and sends it.
  function stop() {
    recognitionRef.current?.stop()
  }

  function speak(text) {
    if (!canSpeak || !text) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    window.speechSynthesis.speak(utterance)
  }

  return { listening, interim, error, start, stop, speak }
}
