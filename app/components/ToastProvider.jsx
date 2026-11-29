'use client';

import { Toaster } from 'react-hot-toast';
import { Toaster as SonnerToaster } from 'sonner';

export default function ToastProvider() {
  return (
    <>
    <SonnerToaster position="top-right" richColors closeButton />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#363636',
          color: '#fff',
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#22c55e',
            secondary: '#fff',
          },
        },
        error: {
          duration: 4000,
          iconTheme: {
            primary: '#dc2626',
            secondary: '#fff',
          },
        },
      }}
    />
    </>
  );
}