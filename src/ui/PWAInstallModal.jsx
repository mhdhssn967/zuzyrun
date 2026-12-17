import React, { useState, useEffect } from 'react';
import './PWAInstallModal.css';

const Download = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;
const X = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
const Share = ({ size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', margin: '0 3px' }}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>;
const PlusSquare = ({ size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', margin: '0 3px' }}><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>;

const PWAInstallModal = () => {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // 1. Check if already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) return;

    // 2. Detection for iOS
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(ios);

    // 3. Listen for the native install prompt (Chrome/Android)
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Only show if not installed and we have the prompt (or it's iOS)
      checkAndShow();
    };

    window.addEventListener('beforeinstallprompt', handler);

    // 4. Show if iOS (since they don't have beforeinstallprompt)
    if (ios) {
      checkAndShow();
    }

    // 5. Listen for game ended event to re-evaluate showing the modal
    const handleGameEnded = () => {
      checkAndShow();
    };
    window.addEventListener('game_ended', handleGameEnded);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('game_ended', handleGameEnded);
    };
  }, []);

  const checkAndShow = () => {
    // Ensure we don't show if already standalone
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) return;

    // Only show after 3 games played
    const gamesPlayed = parseInt(localStorage.getItem('games_played') || '0', 10);
    if (gamesPlayed < 3) {
      return;
    }

    const lastDismissed = localStorage.getItem('pwa_prompt_dismissed');
    const now = Date.now();
    
    // Don't show if dismissed in the last 24 hours
    if (lastDismissed && now - parseInt(lastDismissed) < 24 * 60 * 60 * 1000) {
      return;
    }
    
    // Delay slightly to not overwhelm on load
    setTimeout(() => setShow(true), 3000);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShow(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem('pwa_prompt_dismissed', Date.now().toString());
  };

  if (!show) return null;

  return (
    <div className="pwa-overlay">
      <div className="pwa-modal">
        <button className="pwa-close" onClick={handleDismiss}>
          <X size={20} />
        </button>

        <div className="pwa-header">
          <div className="pwa-icon-box">
            <img src="/icons/icon-192x192.webp" alt="Zuzy Run" className="pwa-app-icon" />
          </div>
          <div className="pwa-title-wrap">
            <h3>INSTALL ZUZY RUN</h3>
            <p>Get instant access & rewards!</p>
          </div>
        </div>

        <div className="pwa-body">
          <p className="pwa-benefit">
            Install the game to receive real-time updates for rewards, leaderboard ranks, and new challenges.
          </p>
          
          <div className="pwa-storage-info">
            <Download size={14} />
            <span>Lightweight: Doesn't take up device storage or space.</span>
          </div>

          {isIOS ? (
            <div className="pwa-ios-instructions">
              <p>To install on iPhone:</p>
              <ol>
                <li>Tap the <strong>Share</strong> button <Share size={16} className="inline-icon" /> at the bottom.</li>
                <li>Scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare size={16} className="inline-icon" />.</li>
              </ol>
            </div>
          ) : (
            <button className="pwa-install-btn" onClick={handleInstall}>
              INSTALL NOW
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PWAInstallModal;
