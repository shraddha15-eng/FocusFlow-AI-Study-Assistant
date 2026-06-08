// src/hooks/useEyeTracking.js
import { useRef, useCallback } from 'react';

const EYE_L = [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246];
const EYE_R = [362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398];
const IRIS_L = [468,469,470,471,472];
const IRIS_R = [473,474,475,476,477];

function dist(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function eyeAspectRatio(lm, pts) {
  const p = pts.map(i => lm[i]);
  const v1 = dist(p[1], p[5]);
  const v2 = dist(p[2], p[4]);
  const h = dist(p[0], p[3]);
  return (v1 + v2) / (2 * h + 1e-6);
}

function irisOffset(lm, ipts, epts) {
  const iris = ipts.map(i => lm[i]);
  const irisCenter = {
    x: iris.reduce((s, p) => s + p.x, 0) / iris.length,
    y: iris.reduce((s, p) => s + p.y, 0) / iris.length,
  };
  const eyeCenter = {
    x: (lm[epts[0]].x + lm[epts[8]].x) / 2,
    y: (lm[epts[0]].y + lm[epts[8]].y) / 2,
  };
  return Math.sqrt((irisCenter.x - eyeCenter.x) ** 2 + (irisCenter.y - eyeCenter.y) ** 2);
}

export function useEyeTracking() {
  const faceMeshRef = useRef(null);
  const cameraRef = useRef(null);
  const eyeScoreRef = useRef(1);
  const loadedRef = useRef(false);
  const distractionFrames = useRef(0);

  const init = useCallback(async (videoEl, onResults) => {
    if (!window.FaceMesh) {
      console.warn('MediaPipe not loaded – eye tracking unavailable');
      return false;
    }
    try {
      const faceMesh = new window.FaceMesh({
        locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
      });
      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      faceMesh.onResults(results => processResults(results, onResults));
      faceMeshRef.current = faceMesh;

      if (window.Camera) {
        const cam = new window.Camera(videoEl, {
          onFrame: async () => {
            await faceMesh.send({ image: videoEl });
          },
          width: 640,
          height: 480,
        });
        cameraRef.current = cam;
        cam.start();
      }

      loadedRef.current = true;
      return true;
    } catch (e) {
      console.error('Eye tracking init failed:', e);
      return false;
    }
  }, []);

  function processResults(results, onResults) {
    const lm = results?.multiFaceLandmarks?.[0];

    if (!lm) {
      distractionFrames.current++;
      eyeScoreRef.current = Math.max(0, eyeScoreRef.current - 0.02);
      if (distractionFrames.current > 20) {
        onResults({ state: 'away', eyeScore: eyeScoreRef.current });
      }
      return;
    }

    distractionFrames.current = 0;

    const earL = eyeAspectRatio(lm, [33,160,158,133,153,144]);
    const earR = eyeAspectRatio(lm, [362,385,387,263,373,380]);
    const ear = (earL + earR) / 2;
    const blink = ear < 0.2;

    const offL = irisOffset(lm, IRIS_L, EYE_L);
    const offR = irisOffset(lm, IRIS_R, EYE_R);
    const avgOff = (offL + offR) / 2;
    const lookingAway = avgOff > 0.025;

    let state = 'focused';
    if (lookingAway) {
      eyeScoreRef.current = Math.max(0, eyeScoreRef.current - 0.015);
      if (eyeScoreRef.current < 0.4) state = 'distracted';
    } else if (!blink) {
      eyeScoreRef.current = Math.min(1, eyeScoreRef.current + 0.008);
    }

    onResults({
      state,
      eyeScore: eyeScoreRef.current,
      landmarks: lm,
    });
  }

  const stop = useCallback(() => {
    try { cameraRef.current?.stop(); } catch (e) {}
    faceMeshRef.current = null;
    cameraRef.current = null;
    loadedRef.current = false;
    eyeScoreRef.current = 1;
    distractionFrames.current = 0;
  }, []);

  const getEyeScore = () => eyeScoreRef.current;
  const resetScore = () => { eyeScoreRef.current = 1; };

  return { init, stop, getEyeScore, resetScore, isLoaded: () => loadedRef.current };
}
