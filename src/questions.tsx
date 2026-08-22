import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import QuestionsPage from './QuestionsPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QuestionsPage />
  </StrictMode>,
)
