import { useState, useEffect } from 'react';
import { FaDownload, FaTimes, FaHeart } from 'react-icons/fa';
import './InstallPrompt.css';

const InstallPrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    // Check if user already dismissed
    const dismissed = localStorage.getItem('installPromptDismissed');
    if (dismissed) return;

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return;
    }

    // Check if on mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (!isMobile) return;

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Auto-show after 5 seconds on mobile
    const timer = setTimeout(() => {
      if (!deferredPrompt) {
        setShowPrompt(true);
      }
    }, 5000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      clearTimeout(timer);
    };
  }, [deferredPrompt]);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      // iOS Safari - show instructions
      setShowPrompt(false);
      localStorage.setItem('installPromptDismissed', 'true');
      alert('To install this app:\n\n1. Tap the Share button\n2. Scroll down and tap "Add to Home Screen"\n3. Tap "Add"');
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowPrompt(false);
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('installPromptDismissed', 'true');
  };

  if (!showPrompt) return null;

  return (
    <div className="install-prompt">
      <div className="install-prompt-content">
        <button className="install-dismiss" onClick={handleDismiss}>
          <FaTimes />
        </button>
        <div className="install-icon">
          <FaHeart />
        </div>
        <h3>Install Our App</h3>
        <p>Get quick access to Jehovah Jireh Ministry on your device</p>
        <button className="install-btn" onClick={handleInstall}>
          <FaDownload /> Install Now
        </button>
        <p className="install-note">Free • Takes seconds</p>
      </div>
    </div>
  );
};

export default InstallPrompt;
