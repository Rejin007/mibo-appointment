import { Toaster } from 'react-hot-toast'
import AdminAppointments from './pages/AdminAppointments'

export default function App() {
  return (
    <>
      <AdminAppointments />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#141e2f',
            color: '#e2e8f0',
            border: '1px solid rgba(255,255,255,0.08)',
            fontSize: '13px',
            borderRadius: '12px',
          },
        }}
      />
    </>
  )
}
