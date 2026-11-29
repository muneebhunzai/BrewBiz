import { useState, useEffect, useRef, useCallback } from 'react';
import { float32ToPcm16Base64, LiveAudioPlayer } from '../utils/audioUtils';

export interface UseLiveVoiceOptions {
  onOrderCreated?: (orderData: { customerName: string; items: string[]; notes?: string }) => void;
  shopContext?: any;
}

export function useLiveVoice(options: UseLiveVoiceOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<
    { sender: 'user' | 'assistant'; text: string; timestamp: string }[]
  >([]);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const audioPlayerRef = useRef<LiveAudioPlayer | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const speakingTimeoutRef = useRef<any>(null);

  // Initialize audio player
  useEffect(() => {
    audioPlayerRef.current = new LiveAudioPlayer();
    return () => {
      audioPlayerRef.current?.stopAll();
    };
  }, []);

  const cleanupAudio = useCallback(() => {
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch (e) {}
      processorRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (inputAudioCtxRef.current && inputAudioCtxRef.current.state !== 'closed') {
      try {
        inputAudioCtxRef.current.close();
      } catch (e) {}
      inputAudioCtxRef.current = null;
    }
    setIsListening(false);
    setVolumeLevel(0);
  }, []);

  const disconnect = useCallback(() => {
    cleanupAudio();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    audioPlayerRef.current?.stopAll();
  }, [cleanupAudio]);

  const startMicCapture = useCallback(async () => {
    try {
      cleanupAudio();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      micStreamRef.current = stream;
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioCtxClass({ sampleRate: 16000 });
      inputAudioCtxRef.current = inputCtx;

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

        const channelData = e.inputBuffer.getChannelData(0);

        // Calculate simple RMS for volume visualizer
        let sum = 0;
        for (let i = 0; i < channelData.length; i++) {
          sum += channelData[i] * channelData[i];
        }
        const rms = Math.sqrt(sum / channelData.length);
        const normalizedVol = Math.min(100, Math.round(rms * 400));
        setVolumeLevel(normalizedVol);

        // Convert to 16kHz PCM base64 and send
        const base64Audio = float32ToPcm16Base64(channelData);
        wsRef.current.send(JSON.stringify({ audio: base64Audio }));
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);
      setIsListening(true);
      setError(null);
    } catch (err: any) {
      console.error('Error accessing microphone:', err);
      setError('Microphone access denied or unavailable. You can still type prompts.');
      setIsListening(false);
    }
  }, [cleanupAudio]);

  const connect = useCallback(async () => {
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/live`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        // Start microphone right after connect
        startMicCapture();
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'audio' && msg.audio) {
            setIsSpeaking(true);
            audioPlayerRef.current?.playChunk(msg.audio);

            if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
            speakingTimeoutRef.current = setTimeout(() => {
              setIsSpeaking(false);
            }, 1200);
          }

          if (msg.type === 'text' && msg.text) {
            setTranscript((prev) => [
              ...prev.slice(-15),
              {
                sender: 'assistant',
                text: msg.text,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              },
            ]);
          }

          if (msg.type === 'interrupted') {
            audioPlayerRef.current?.stopAll();
            setIsSpeaking(false);
          }

          if (msg.type === 'function_call') {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (msg.name === 'create_order') {
              setLastAction(`Voice created order for ${msg.args?.customerName}`);
              if (options.onOrderCreated) {
                options.onOrderCreated({
                  customerName: msg.args?.customerName || 'Voice Customer',
                  items: msg.args?.items || ['Oat Flat White'],
                  notes: msg.args?.notes || 'Spoken via Live API',
                });
              }
              setTranscript((prev) => [
                ...prev,
                {
                  sender: 'assistant',
                  text: `Order punched into queue for ${msg.args?.customerName} (${(msg.args?.items || []).join(', ')})`,
                  timestamp: timeStr,
                },
              ]);
            } else if (msg.name === 'check_inventory') {
              setLastAction('Checked inventory stock status');
            } else if (msg.name === 'get_dial_in_recipe') {
              setLastAction(`Fetched dial-in recipe for ${msg.args?.coffeeType}`);
            } else if (msg.name === 'get_sales_insight') {
              setLastAction('Reviewed daily sales metrics');
            }
          }

          if (msg.type === 'error') {
            console.warn('Live API warning/error:', msg.error);
          }
        } catch (err) {
          console.error('Error handling WebSocket message:', err);
        }
      };

      ws.onerror = (e) => {
        console.error('Live WebSocket error:', e);
        setError('Voice connection encountered an error. Click to retry.');
        setIsConnecting(false);
        setIsConnected(false);
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        cleanupAudio();
      };
    } catch (err: any) {
      console.error('Failed to initiate WebSocket connection:', err);
      setError(err.message || 'Connection failed');
      setIsConnecting(false);
    }
  }, [startMicCapture, cleanupAudio, options]);

  const sendTextMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTranscript((prev) => [
        ...prev,
        { sender: 'user', text, timestamp: timeStr },
      ]);

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ text }));
      } else {
        // Fallback to REST /api/chat
        fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, context: options.shopContext }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.text) {
              setTranscript((prev) => [
                ...prev,
                { sender: 'assistant', text: data.text, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
              ]);
            }
          })
          .catch((err) => {
            console.error('Error in REST chat fallback:', err);
          });
      }
    },
    [options.shopContext]
  );

  const toggleVoiceSession = useCallback(() => {
    if (isConnected) {
      disconnect();
    } else {
      connect();
    }
  }, [isConnected, connect, disconnect]);

  const toggleMicMute = useCallback(() => {
    if (isListening) {
      cleanupAudio();
    } else if (isConnected) {
      startMicCapture();
    }
  }, [isListening, isConnected, cleanupAudio, startMicCapture]);

  return {
    isConnected,
    isConnecting,
    isListening,
    isSpeaking,
    volumeLevel,
    transcript,
    lastAction,
    error,
    connect,
    disconnect,
    toggleVoiceSession,
    toggleMicMute,
    sendTextMessage,
  };
}
