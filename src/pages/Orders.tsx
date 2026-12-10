import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageTitle, TableSkeleton } from '../components/ui'
import { errorText } from '../lib/text'
import { fetchOrders, type AdminOrder } from '../services/orders'
import { OrderTable } from './Dashboard'

export default function Orders() {
  const location = useLocation()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<AdminOrder[] | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function load() {
    return fetchOrders()
      .then(setOrders)
      .catch((cause: unknown) => setError(errorText(cause)))
  }

  useEffect(() => {
    void load()
  }, [])

  useEffect(() => {
    const state = location.state as { deleted?: boolean } | null
    if (!state?.deleted) return
    setNotice('تم حذف الطلب بنجاح.')
    navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  return (
    <div>
      <PageTitle title="الطلبات" detail="تغيير الحالة يتم عبر الدالة المحفوظة في قاعدة البيانات، وليس بتعديل الصف مباشرة." />
      {notice ? <p className="mb-4 text-sm text-[#0f766e]">{notice}</p> : null}
      {error ? <p className="text-sm text-[#b42318]">{error}</p> : null}
      {orders ? (
        <OrderTable orders={orders} onDeleted={() => void load()} />
      ) : error ? null : (
        <section className="overflow-hidden rounded-2xl border border-[#e7ebf0] bg-white shadow-sm">
          <TableSkeleton />
        </section>
      )}
    </div>
  )
}
