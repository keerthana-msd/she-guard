// Utility to generate simple ringtone sounds using Web Audio API
// This creates fallback ringtones if custom files are not available

export const generateRingtone = (type = 'default') => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const duration = 2; // seconds
  const sampleRate = audioContext.sampleRate;
  const numChannels = 1;
  const frameCount = sampleRate * duration;
  
  const audioBuffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);
  const channelData = audioBuffer.getChannelData(0);
  
  // Generate different ringtone patterns
  switch(type) {
    case 'default':
      // Classic double ring pattern
      for (let i = 0; i < frameCount; i++) {
        const time = i / sampleRate;
        const freq = 800;
        const ringPattern = Math.floor(time * 2) % 2;
        channelData[i] = ringPattern * Math.sin(2 * Math.PI * freq * time) * 
                        Math.exp(-time * 2) * 0.3;
      }
      break;
      
    case 'classic':
      // Single tone ring
      for (let i = 0; i < frameCount; i++) {
        const time = i / sampleRate;
        const freq = 440;
        channelData[i] = Math.sin(2 * Math.PI * freq * time) * 
                        Math.sin(Math.PI * time / duration) * 0.3;
      }
      break;
      
    case 'melody':
      // Melodic pattern with multiple frequencies
      for (let i = 0; i < frameCount; i++) {
        const time = i / sampleRate;
        const freqs = [523, 659, 784]; // C5, E5, G5
        const noteIndex = Math.floor(time * 3) % 3;
        const freq = freqs[noteIndex];
        channelData[i] = Math.sin(2 * Math.PI * freq * time) * 
                        Math.sin(Math.PI * time / duration) * 0.3;
      }
      break;
      
    case 'modern':
      // Modern beep pattern
      for (let i = 0; i < frameCount; i++) {
        const time = i / sampleRate;
        const freq = 1000;
        const beepPattern = Math.floor(time * 4) % 2;
        channelData[i] = beepPattern * Math.sin(2 * Math.PI * freq * time) * 0.3;
      }
      break;
      
    default:
      // Fallback to default
      for (let i = 0; i < frameCount; i++) {
        const time = i / sampleRate;
        channelData[i] = Math.sin(2 * Math.PI * 440 * time) * 0.3;
      }
  }
  
  return audioBuffer;
};

// Convert AudioBuffer to Blob URL for use in audio element
export const createRingtoneUrl = (type) => {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const buffer = generateRingtone(type);
    
    // Convert buffer to WAV blob
    const wav = audioBufferToWav(buffer);
    const blob = new Blob([wav], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error generating ringtone:', error);
    return null;
  }
};

// Helper function to convert AudioBuffer to WAV format
function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  
  const data = new Float32Array(buffer.length * numChannels);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < buffer.length; i++) {
      data[i * numChannels + channel] = channelData[i];
    }
  }
  
  const dataLength = data.length * bytesPerSample;
  const bufferLength = 44 + dataLength;
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);
  
  // WAV header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);
  
  // Write PCM samples
  floatTo16BitPCM(view, 44, data);
  
  return arrayBuffer;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function floatTo16BitPCM(view, offset, input) {
  for (let i = 0; i < input.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
}
