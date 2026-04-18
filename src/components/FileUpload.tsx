import { useCallback, useState, useRef } from 'react'
import type { DragEvent, ChangeEvent } from 'react'

interface FileUploadProps {
  onFile: (file: File) => void
  loading: boolean
}

export function FileUpload({ onFile, loading }: FileUploadProps) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.match(/\.xlsx?$/i)) {
        alert('Por favor, selecione um arquivo Excel (.xlsx)')
        return
      }
      onFile(file)
    },
    [onFile]
  )

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(true)
  }
  const onDragLeave = () => setDragging(false)

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="upload-wrapper">
      <div className="upload-hero">
        <div className="upload-logo">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="24" fill="url(#logoGrad)" />
            <path d="M16 28L24 18L32 28H27V34H21V28H16Z" fill="white" fillOpacity="0.9" />
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2563eb" />
                <stop offset="1" stopColor="#0ea5e9" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h1 className="upload-title">Catálogo Swift</h1>
        <p className="upload-subtitle">
          Importe sua planilha Excel para buscar produtos no swift.com.br
        </p>
      </div>

      <div
        className={`upload-zone ${dragging ? 'dragging' : ''} ${loading ? 'loading' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => !loading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && !loading && inputRef.current?.click()}
        aria-label="Área de upload de arquivo Excel"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={onChange}
          style={{ display: 'none' }}
        />

        {loading ? (
          <div className="upload-loading">
            <div className="spinner" />
            <span>Lendo validação da célula C26...</span>
          </div>
        ) : (
          <>
            <div className="upload-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect x="8" y="4" width="24" height="32" rx="3" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                <path d="M14 13H26M14 18H26M14 23H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="28" cy="28" r="8" fill="url(#uploadGrad)" />
                <path d="M28 24V32M25 27L28 24L31 27" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                  <linearGradient id="uploadGrad" x1="20" y1="20" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#2563eb" />
                    <stop offset="1" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <p className="upload-cta">
              <strong>Clique para selecionar</strong> ou arraste o arquivo aqui
            </p>
            <p className="upload-hint">Planilha Excel com validação de dados na célula C26 · .xlsx</p>
          </>
        )}
      </div>

      <p className="upload-note">
        A lista de produtos é lida automaticamente da validação de dados da célula C26
      </p>
    </div>
  )
}
