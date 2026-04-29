import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import Button from '../Button'
import styles from './Modal.module.css'

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',  // sm | md | lg | xl
  closeOnOverlay = true,
}) => {
  const overlayRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      const handler = (e) => e.key === 'Escape' && onClose?.()
      document.addEventListener('keydown', handler)
      return () => {
        document.body.style.overflow = ''
        document.removeEventListener('keydown', handler)
      }
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      onClick={(e) => closeOnOverlay && e.target === overlayRef.current && onClose?.()}
      role="dialog"
      aria-modal
      aria-label={title}
    >
      <div className={`${styles.modal} ${styles[size]}`}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>,
    document.body
  )
}

export default Modal
