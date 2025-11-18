import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Video, Mic, Square, Play, Pause, Download, Upload, Camera, MicIcon, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';

const IncidentRecordingPage = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingType, setRecordingType] = useState('video'); // 'video' or 'audio'
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [recordings, setRecordings] = useState([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const playbackRef = useRef(null);

  useEffect(() => {
    loadRecordings();
  }, []);

  const loadRecordings = async () => {
    try {
      const response = await api.get('/evidence/list');
      setRecordings(response.data?.recordings || []);
    } catch (e) {
      console.error('Failed to load recordings:', e);
    }
  };

  const startRecording = async () => {
    try {
      const constraints = recordingType === 'video' 
        ? { video: true, audio: true }
        : { audio: true };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (recordingType === 'video' && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { 
          type: recordingType === 'video' ? 'video/webm' : 'audio/webm' 
        });
        
        const url = URL.createObjectURL(blob);
        const newRecording = {
          id: Date.now(),
          type: recordingType,
          url,
          blob,
          timestamp: new Date().toISOString(),
          duration: currentTime,
          size: blob.size
        };
        
        setRecordings(prev => [newRecording, ...prev]);
        uploadRecording(newRecording);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setRecordedChunks(chunks);
      setIsRecording(true);
      setCurrentTime(0);

      // Start timer
      const timer = setInterval(() => {
        setCurrentTime(prev => prev + 1);
      }, 1000);

      recorder.timer = timer;

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to start recording. Please check camera/microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      clearInterval(mediaRecorder.timer);
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const uploadRecording = async (recording) => {
    try {
      const formData = new FormData();
      formData.append('file', recording.blob, `incident_${recording.id}.${recordingType === 'video' ? 'webm' : 'webm'}`);
      formData.append('type', recording.type);
      formData.append('timestamp', recording.timestamp);
      formData.append('duration', recording.duration);

      await api.post('/evidence/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Recording uploaded successfully');
    } catch (error) {
      console.error('Failed to upload recording:', error);
    }
  };

  const downloadRecording = (recording) => {
    const a = document.createElement('a');
    a.href = recording.url;
    a.download = `incident_${recording.id}_${new Date(recording.timestamp).toLocaleDateString()}.${recording.type === 'video' ? 'webm' : 'webm'}`;
    a.click();
  };

  const playRecording = (recording) => {
    if (playbackRef.current) {
      playbackRef.current.src = recording.url;
      playbackRef.current.play();
      setIsPlaying(true);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} p-4 sm:p-6`}>
      <div className="max-w-4xl mx-auto">
        {/* Back Arrow */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-12 h-12 mx-auto rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-3">
            <Video className="w-6 h-6" />
          </div>
          <h1 className={`text-3xl font-extrabold ${themeClasses.text}`}>Incident Recording</h1>
          <p className={themeClasses.textSecondary}>Record audio or video evidence for safety incidents</p>
        </motion.div>

        {/* Recording Controls */}
        <motion.div
          className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border mb-6`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Recording Type Selection */}
          <div className="flex justify-center mb-6">
            <div className="bg-gray-100 p-1 rounded-lg flex">
              <button
                onClick={() => setRecordingType('video')}
                className={`px-4 py-2 rounded-md font-medium transition-all ${
                  recordingType === 'video'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Video className="w-4 h-4 inline mr-2" />
                Video
              </button>
              <button
                onClick={() => setRecordingType('audio')}
                className={`px-4 py-2 rounded-md font-medium transition-all ${
                  recordingType === 'audio'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Mic className="w-4 h-4 inline mr-2" />
                Audio
              </button>
            </div>
          </div>

          {/* Video Preview */}
          {recordingType === 'video' && (
            <div className="mb-6">
              <video
                ref={videoRef}
                className="w-full max-w-md mx-auto rounded-lg bg-gray-900"
                muted
                playsInline
              />
            </div>
          )}

          {/* Recording Status */}
          {isRecording && (
            <div className="text-center mb-6">
              <div className="inline-flex items-center space-x-2 bg-red-100 text-red-700 px-4 py-2 rounded-full">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Recording: {formatTime(currentTime)}</span>
              </div>
            </div>
          )}

          {/* Recording Button */}
          <div className="text-center">
            {!isRecording ? (
              <motion.button
                onClick={startRecording}
                className="bg-red-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-red-700 transition-colors flex items-center space-x-2 mx-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {recordingType === 'video' ? <Camera className="w-5 h-5" /> : <MicIcon className="w-5 h-5" />}
                <span>Start {recordingType === 'video' ? 'Video' : 'Audio'} Recording</span>
              </motion.button>
            ) : (
              <motion.button
                onClick={stopRecording}
                className="bg-gray-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-700 transition-colors flex items-center space-x-2 mx-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Square className="w-5 h-5" />
                <span>Stop Recording</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Recordings List */}
        <motion.div
          className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className={`text-xl font-bold ${themeClasses.text} mb-4`}>Recorded Evidence</h3>
          
          {recordings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Video className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No recordings yet. Start recording to capture evidence.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recordings.map((recording) => (
                <motion.div
                  key={recording.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${
                      recording.type === 'video' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {recording.type === 'video' ? <Video className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className={`font-medium ${themeClasses.text}`}>
                        {recording.type === 'video' ? 'Video' : 'Audio'} Recording
                      </p>
                      <p className={`text-sm ${themeClasses.textSecondary}`}>
                        {new Date(recording.timestamp).toLocaleString()} • {formatTime(recording.duration)} • {formatFileSize(recording.size)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => playRecording(recording)}
                      className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                      title="Play"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => downloadRecording(recording)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Playback Element */}
          <audio ref={playbackRef} className="hidden" onEnded={() => setIsPlaying(false)} />
          <video ref={playbackRef} className="hidden" onEnded={() => setIsPlaying(false)} />
        </motion.div>

        {/* Safety Notice */}
        <motion.div
          className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-start space-x-2">
            <div className="w-5 h-5 text-yellow-600 mt-0.5">⚠️</div>
            <div className="text-sm text-yellow-800">
              <p className="font-medium mb-1">Important Safety Notes:</p>
              <ul className="space-y-1">
                <li>• Only record when it's safe to do so</li>
                <li>• Recordings are stored locally and can be shared with authorities</li>
                <li>• In immediate danger, prioritize your safety over recording</li>
                <li>• Use SOS button for emergency situations</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default IncidentRecordingPage;