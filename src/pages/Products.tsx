import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ActionIcon, Button, ConfirmPopup, Notice, TableSkeleton } from '../components/ui'
import { errorText, money } from '../lib/text'
import {
  deleteProduct,
  fetchCategories,
  fetchProducts,
  updateProduct,
  type AdminCategory,
  type AdminProduct,
} from '../services/catalog'

export default function Products() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<AdminProduct[] | null>(null)
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(8)
  const sectionRef = useRef<HTMLElement>(null)

  async function load() {
    const [nextProducts, nextCategories] = await Promise.all([fetchProducts(), fetchCategories()])
    setProducts(nextProducts)
    setCategories(nextCategories)
  }

  useEffect(() => {
    void load().catch((cause: unknown) => setError(errorText(cause)))
  }, [])

  useEffect(() => {
    if (!products?.length) return
    const list = products
    function measure() {
      const section = sectionRef.current
      if (!section) return
      const naturalTop = section.getBoundingClientRect().top + window.scrollY
      const available = window.innerHeight - naturalTop - 24
      const rowHeight = section.querySelector('tbody tr')?.getBoundingClientRect().height || 56
      const headHeight = section.querySelector('thead')?.getBoundingClientRect().height || 44
      const fit = Math.max(5, Math.floor((available - headHeight) / rowHeight))
      const nextSize =
        list.length > fit ? Math.max(5, Math.floor((available - headHeight - 56) / rowHeight)) : list.length
      setPageSize((current) => (current === nextSize ? current : nextSize))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [products])

  const pageCount = products ? Math.max(1, Math.ceil(products.length / pageSize)) : 1
  const safePage = Math.min(page, pageCount - 1)
  const visible = products?.slice(safePage * pageSize, safePage * pageSize + pageSize) ?? []

  function goTo(next: number) {
    setPage(next)
    sectionRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }

  return (
    <div className="w-full">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#121826]">المنتجات</h1>
          <p className="mt-1 text-sm text-[#667085]">أضف الاسم والوصف والسعر والصور والمخزون من صفحة واحدة.</p>
        </div>
        <Button onClick={() => navigate('/products/new')} disabled={categories.length === 0}>
          إضافة منتج
        </Button>
      </header>
      {error ? <Notice error={error} /> : null}

      <section ref={sectionRef} className="overflow-hidden rounded-2xl border border-[#e7ebf0] bg-white shadow-sm">
        {products === null ? (
          <TableSkeleton />
        ) : products.length === 0 ? (
          <p className="px-4 py-6 text-sm text-[#667085]">لا توجد منتجات بعد.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr className="bg-[#f3f5f8] text-right text-xs text-[#667085]">
                    <th className="px-4 py-3 font-medium">المنتج</th>
                    <th className="px-4 py-3 font-medium">السعر</th>
                    <th className="px-4 py-3 font-medium">المتغيرات</th>
                    <th className="px-4 py-3 font-medium">الظهور</th>
                    <th className="px-4 py-3 font-medium">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((product, index) => (
                    <ProductRow
                      key={product.id}
                      product={product}
                      striped={index % 2 === 1}
                      onEdit={() => navigate(`/products/${product.id}`)}
                      onSaved={load}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {pageCount > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2f6] px-4 py-3">
                <p className="text-xs text-[#667085]">
                  {safePage * pageSize + 1}–{Math.min(products.length, (safePage + 1) * pageSize)} من {products.length}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    tone="ghost"
                    className="inline-flex items-center gap-1"
                    disabled={safePage === 0}
                    onClick={() => goTo(safePage - 1)}
                  >
                    <ChevronRight size={16} />
                    السابق
                  </Button>
                  {Array.from({ length: pageCount }, (_, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-current={index === safePage ? 'page' : undefined}
                      className={`grid size-8 place-items-center rounded-lg text-sm ${
                        index === safePage ? 'bg-[#0f766e] text-white' : 'text-[#344054] hover:bg-[#f3f5f8]'
                      }`}
                      onClick={() => goTo(index)}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <Button
                    tone="ghost"
                    className="inline-flex items-center gap-1"
                    disabled={safePage >= pageCount - 1}
                    onClick={() => goTo(safePage + 1)}
                  >
                    التالي
                    <ChevronLeft size={16} />
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}

function ProductRow({
  product,
  striped,
  onEdit,
  onSaved,
}: {
  product: AdminProduct
  striped: boolean
  onEdit: () => void
  onSaved: () => Promise<void>
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const rowTone = striped ? 'bg-[#f6f8fa]' : 'bg-white'

  async function toggleVisible() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await updateProduct(product.id, {
        categoryId: product.categoryId,
        slug: product.slug,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        descriptionAr: product.descriptionAr,
        descriptionEn: product.descriptionEn,
        price: product.price,
        compareAt: product.compareAt,
        visible: !product.visible,
        featured: product.featured,
        isNew: product.isNew,
        bestSeller: product.bestSeller,
      })
      await onSaved()
    } catch (cause) {
      setError(errorText(cause))
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await deleteProduct(product)
      setConfirmDelete(false)
      await onSaved()
    } catch (cause) {
      setError(errorText(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <tr className={`${rowTone} hover:bg-[#eef3f8]`}>
      <td className="px-4 py-3">
        <Link to={`/products/${product.id}`} className="font-medium text-[#121826] hover:text-[#0f766e]">
          {product.nameAr}
        </Link>
      </td>
      <td className="px-4 py-3">{money(product.price)}</td>
      <td className="px-4 py-3">{product.variants.length}</td>
      <td className="px-4 py-3">
        <button
          type="button"
          role="switch"
          aria-checked={product.visible}
          aria-label={product.visible ? 'ظاهر' : 'مخفي'}
          disabled={busy}
          onClick={() => void toggleVisible()}
          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-medium disabled:opacity-50"
        >
          <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${product.visible ? 'bg-[#0f766e]' : 'bg-[#d0d5dd]'}`}>
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${product.visible ? 'end-0.5' : 'start-0.5'}`}
            />
          </span>
          <span className={product.visible ? 'text-[#067647]' : 'text-[#667085]'}>{product.visible ? 'ظاهر' : 'مخفي'}</span>
        </button>
        {error && !confirmDelete ? <p className="mt-1 text-xs text-[#b42318]">{error}</p> : null}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          <ActionIcon label="تعديل" disabled={busy} onClick={onEdit}>
            <Pencil size={15} />
          </ActionIcon>
          <ActionIcon
            label="حذف"
            tone="danger"
            disabled={busy}
            onClick={() => {
              setError('')
              setConfirmDelete(true)
            }}
          >
            <Trash2 size={15} />
          </ActionIcon>
        </div>
        {confirmDelete ? (
          <ConfirmPopup
            title="حذف المنتج"
            message={`هل تريد حذف «${product.nameAr}»؟`}
            confirmLabel="تأكيد الحذف"
            tone="danger"
            busy={busy}
            error={error}
            onConfirm={() => void remove()}
            onCancel={() => {
              setConfirmDelete(false)
              setError('')
            }}
          />
        ) : null}
      </td>
    </tr>
  )
}
