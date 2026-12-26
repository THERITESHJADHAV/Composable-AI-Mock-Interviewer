import { useState, useCallback, useRef } from 'react';

export const useSpeech = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);

    const speak = useCallback((text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.1;
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
        }
    }, []);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch {
                // ignore if already stopped
            }
        }
    }, []);

    const listen = useCallback((options = {}) => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech recognition is not supported in this browser.');
            return;
        }

        if (recognitionRef.current) {
            try {
                recognitionRef.current.abort();
            } catch {
                // ignore
            }
        }

        const isContinuous = Boolean(options.continuous);
        const recognition = new SpeechRecognition();
        recognition.continuous = isContinuous;
        recognition.interimResults = isContinuous;
        recognition.lang = 'en-US';
        recognitionRef.current = recognition;

        let finalBuffer = '';

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
            if (isContinuous) {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const chunk = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalBuffer += (finalBuffer ? ' ' : '') + chunk.trim();
                    } else {
                        interim += chunk;
                    }
                }
                const combined = [finalBuffer, interim.trim()].filter(Boolean).join(' ');
                setTranscript(combined);
            } else {
                const current = event.resultIndex;
                const resultTranscript = event.results[current][0].transcript;
                setTranscript(resultTranscript);
            }
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => {
            recognitionRef.current = null;
            setIsListening(false);
        };

        recognition.start();
    }, []);

    return { speak, listen, stopListening, isListening, transcript, setTranscript };
};
