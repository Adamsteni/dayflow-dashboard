let alarmAudioContext

const ALARM_PATTERNS = {
  chime: [
    { frequency: 880, duration: 0.3, type: 'square' },
    { frequency: 660, duration: 0.3, type: 'square' },
    { frequency: 880, duration: 0.3, type: 'square' },
  ],
  bell: [
    { frequency: 740, duration: 0.24, type: 'triangle' },
    { frequency: 988, duration: 0.24, type: 'triangle' },
    { frequency: 740, duration: 0.24, type: 'triangle' },
    { frequency: 988, duration: 0.4, type: 'triangle' },
  ],
  digital: [
    { frequency: 1047, duration: 0.14, type: 'square' },
    { frequency: 784, duration: 0.14, type: 'square' },
    { frequency: 1047, duration: 0.14, type: 'square' },
    { frequency: 784, duration: 0.14, type: 'square' },
    { frequency: 1047, duration: 0.35, type: 'square' },
  ],
}

export async function prepareAlarmAudio() {
  if (!('AudioContext' in window) && !('webkitAudioContext' in window)) return false
  try {
    const Context = window.AudioContext || window.webkitAudioContext
    alarmAudioContext ||= new Context()
    if (alarmAudioContext.state === 'suspended') await alarmAudioContext.resume()
    return alarmAudioContext.state === 'running'
  } catch {
    return false
  }
}

export async function playAlarmSound(choice = 'chime', { repeats = 1 } = {}) {
  const pattern = ALARM_PATTERNS[choice]
  if (!pattern || !(await prepareAlarmAudio())) return false

  let startAt = alarmAudioContext.currentTime + 0.02
  for (let repeat = 0; repeat < Math.max(1, Math.min(8, repeats)); repeat += 1) {
    for (const note of pattern) {
      const oscillator = alarmAudioContext.createOscillator()
      const volume = alarmAudioContext.createGain()
      oscillator.type = note.type
      oscillator.frequency.value = note.frequency
      volume.gain.setValueAtTime(0.0001, startAt)
      volume.gain.exponentialRampToValueAtTime(0.52, startAt + 0.02)
      volume.gain.exponentialRampToValueAtTime(0.0001, startAt + note.duration)
      oscillator.connect(volume)
      volume.connect(alarmAudioContext.destination)
      oscillator.start(startAt)
      oscillator.stop(startAt + note.duration + 0.02)
      startAt += note.duration + 0.07
    }
    startAt += 0.32
  }
  return true
}

export async function showAppNotification(title, options = {}) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration?.showNotification) {
        await registration.showNotification(title, options)
        return true
      }
    }

    // Desktop fallback for hosts where a service worker cannot be registered.
    new Notification(title, options)
    return true
  } catch {
    return false
  }
}
