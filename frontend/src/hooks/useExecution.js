import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSocket } from '../lib/socket.js';
import { executeCode } from '../lib/api.js';

const initialRunState = {
  executionId: null,
  status: 'idle',
  runtimeMs: null,
  exitCode: null,
  error: null
};

export const useExecution = () => {
  const [socketState, setSocketState] = useState({ connected: false, id: null });
  const [runState, setRunState] = useState(initialRunState);
  const [entries, setEntries] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on('connect', () => setSocketState({ connected: true, id: socket.id }));
    socket.on('disconnect', () => setSocketState({ connected: false, id: null }));

    socket.on('execution:status', (payload) => {
      setRunState((current) => ({ ...current, ...payload }));
    });

    socket.on('execution:output', (payload) => {
      setEntries((current) => [...current, payload]);
    });

    socket.on('execution:complete', (payload) => {
      setRunState((current) => ({ ...current, ...payload }));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const clear = useCallback(() => {
    setEntries([]);
    setRunState(initialRunState);
  }, []);

  const run = useCallback(
    async ({ language, code, stdin }) => {
      setEntries([]);
      setRunState({ ...initialRunState, status: 'queued' });

      try {
        const response = await executeCode({
          language,
          code,
          stdin,
          socketId: socketRef.current?.id
        });

        socketRef.current?.emit('execution:join', response.executionId);
        setRunState((current) => ({
          ...current,
          executionId: response.executionId,
          status: response.status
        }));
      } catch (error) {
        const message = error.response?.data?.error?.message || error.message;
        setRunState({ ...initialRunState, status: 'failed', error: message });
        setEntries([
          {
            executionId: null,
            stream: 'system',
            data: `${message}\n`,
            at: new Date().toISOString()
          }
        ]);
      }
    },
    []
  );

  return useMemo(
    () => ({
      entries,
      runState,
      socketState,
      run,
      clear
    }),
    [entries, runState, socketState, run, clear]
  );
};
