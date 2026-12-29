import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useEmailLead(source: 'brochure' | 'newsletter') {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) return;

    setStatus('submitting');

    try {
      const response = await fetch('/api/email-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, source }),
      });
      if (!response.ok) throw new Error(`Failed to save email: ${response.status}`);
      setStatus('success');
      setEmail('');
    } catch (error) {
      console.error('Form submission error:', error);
      setStatus('error');
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setEmail('');
  };

  return { email, setEmail, status, handleSubmit, resetForm };
}
