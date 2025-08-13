"use client";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning'
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      minHeight: '100vh'
    }}>
      <div style={{
        backgroundColor: '#1f2937',
        borderRadius: '16px',
        padding: '32px',
        maxWidth: '400px',
        width: '90%',
        border: '1px solid #374151',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
                 {/* Icon */}
         <div style={{ textAlign: 'center', marginBottom: '24px' }}>
           <div style={{
             width: '48px',
             height: '48px',
             margin: '0 auto 16px',
             borderRadius: '50%',
             backgroundColor: '#10b981',
             display: 'flex',
             alignItems: 'center',
             justifyContent: 'center'
           }}>
             <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: 'black' }}>
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
             </svg>
           </div>
         </div>

        {/* Title */}
        <h3 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: 'white',
          textAlign: 'center',
          marginBottom: '8px'
        }}>
          {title}
        </h3>

        {/* Message */}
        <p style={{
          color: '#9ca3af',
          fontSize: '16px',
          textAlign: 'center',
          marginBottom: '32px',
          lineHeight: '1.5'
        }}>
          {message}
        </p>

        {/* Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px'
        }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '12px 24px',
              backgroundColor: '#4b5563',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
          >
            {cancelText}
          </button>
                     <button
             onClick={() => {
               onConfirm();
               onClose();
             }}
             style={{
               flex: 1,
               padding: '12px 24px',
               backgroundColor: '#10b981',
               color: 'black',
               border: 'none',
               borderRadius: '12px',
               fontSize: '14px',
               fontWeight: '500',
               cursor: 'pointer',
               transition: 'background-color 0.2s'
             }}
             onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#059669'}
             onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#10b981'}
           >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
