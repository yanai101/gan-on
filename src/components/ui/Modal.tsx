import React from 'react';
import { Card } from './Card';
import { Icon } from './Icon';
import { useIsMobile } from '~/utils/hooks';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  const isMobile = useIsMobile();
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(61, 53, 44, 0.4)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: isMobile ? 'stretch' : 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: isMobile ? 0 : 20,
      animation: 'fadeIn 200ms ease-out',
    }}>
      <Card style={{
        width: '100%',
        maxWidth: isMobile ? '100%' : 560,
        height: isMobile ? '100%' : 'auto',
        maxHeight: isMobile ? '100%' : '92vh',
        padding: 0,
        overflow: 'hidden',
        borderRadius: isMobile ? 0 : 24,
        boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
        animation: isMobile ? 'slideInBottom 280ms ease-out' : 'slideUp 300ms ease-out',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <div style={{
          padding: isMobile ? '14px 16px' : '20px 24px',
          borderBottom: '1px solid #EFE7DA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#FAF6EF',
          flexShrink: 0,
        }}>
          <h3 style={{ margin: 0, fontSize: isMobile ? 16 : 18, fontWeight: 800, color: '#3D352C' }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              color: '#9B8E7E',
              transition: 'background 0.2s'
            }}
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        <div style={{
          padding: isMobile ? 14 : 20,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          flex: 1,
          minHeight: 0,
        }}>
          {children}
        </div>

        {footer && (
          <div style={{
            padding: isMobile ? '12px 16px' : '16px 24px',
            borderTop: '1px solid #EFE7DA',
            background: '#FAF6EF',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 12,
            flexShrink: 0,
          }}>
            {footer}
          </div>
        )}
      </Card>
    </div>
  );
};
