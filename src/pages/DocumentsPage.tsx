import { useEffect, useState } from 'react'
import { Download, FileText, X } from 'lucide-react'
import { MobilePageHeader } from '../components/layout/MobilePageHeader'

const documents = [
  {
    title: 'Autorização para atendimento',
    category: 'FORMULÁRIO',
    description: 'Modelo de autorização para acompanhamento e realização de atividades.',
    fileName: 'autorizacao-para-atendimento.txt',
    content: 'ZURA — AUTORIZAÇÃO PARA ATENDIMENTO\n\nNome do paciente: __________________________________\nResponsável: _______________________________________\nProfissional responsável: __________________________\n\nAutorizo o acompanhamento e a realização das atividades propostas pelo profissional responsável.\n\nData: ____/____/________\nAssinatura: ________________________________________',
  },
  {
    title: 'Orientações para a família',
    category: 'ORIENTAÇÕES',
    description: 'Exemplo de documento com recomendações e cuidados para a rotina.',
    fileName: 'orientacoes-para-a-familia.txt',
    content: 'ZURA — ORIENTAÇÕES PARA A FAMÍLIA\n\n• Reserve um ambiente tranquilo para as atividades.\n• Siga as orientações fornecidas pelo profissional.\n• Respeite o ritmo e os limites do paciente.\n• Em caso de dúvidas, entre em contato com o profissional responsável.\n',
  },
  {
    title: 'Registro de acompanhamento',
    category: 'ACOMPANHAMENTO',
    description: 'Modelo simples para registrar observações e evolução.',
    fileName: 'registro-de-acompanhamento.txt',
    content: 'ZURA — REGISTRO DE ACOMPANHAMENTO\n\nPaciente: _________________________________________\nData: ____/____/________\n\nAtividades realizadas:\n____________________________________________________\n\nObservações:\n____________________________________________________\n\nPróximas orientações:\n____________________________________________________',
  },
]

type DocumentItem = (typeof documents)[number]

export function DocumentsPage() {
  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(null)

  useEffect(() => {
    // Account destinations opened as overlays must not reset the preserved page behind them.
    if (window.matchMedia('(min-width: 561px)').matches) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [])

  useEffect(() => {
    if (!selectedDocument) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedDocument(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [selectedDocument])

  return (
    <div className="documents-page">
      <MobilePageHeader title="Documentos" />
      <header className="documents-page__heading">
        <span className="section-kicker">SEU ESPAÇO DE CUIDADO</span>
        <h1>Meus Documentos</h1>
        <p>Documentos e formulários disponibilizados pelo seu profissional.</p>
      </header>

      <div className="documents-grid">
        {documents.map((document) => (
          <article className="document-card" key={document.title}>
            <div className="document-card__icon"><FileText size={23} /></div>
            <div className="document-card__body">
              <span className="document-card__category">{document.category}</span>
              <h2>{document.title}</h2>
              <p>{document.description}</p>
            </div>
            <div className="document-card__actions">
              <button className="document-card__preview" type="button" onClick={() => setSelectedDocument(document)}>
                Visualizar
              </button>
              <a
                className="document-card__download"
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(document.content)}`}
                download={document.fileName}
              >
                <Download size={16} /> Baixar exemplo
              </a>
            </div>
          </article>
        ))}
      </div>

      {selectedDocument && (
        <div className="documents-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedDocument(null)
        }}>
          <section className="documents-modal" role="dialog" aria-modal="true" aria-labelledby="documents-modal-title">
            <header className="documents-modal__header">
              <div>
                <span className="section-kicker">MODELO DE DOCUMENTO</span>
                <h2 id="documents-modal-title">{selectedDocument.title}</h2>
              </div>
              <button className="documents-modal__close" type="button" aria-label="Fechar documento" onClick={() => setSelectedDocument(null)}>
                <X size={20} />
              </button>
            </header>
            <pre className="documents-modal__preview">{selectedDocument.content}</pre>
            <a
              className="documents-modal__download"
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(selectedDocument.content)}`}
              download={selectedDocument.fileName}
            >
              <Download size={17} /> Baixar exemplo
            </a>
          </section>
        </div>
      )}
    </div>
  )
}
