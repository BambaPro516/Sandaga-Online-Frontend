import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Truck,
  Store,
  Banknote,
  AlertCircle,
  Plus,
  Check,
  ArrowLeft,
  Loader2,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import bankCardIcon from '../assets/carte bancaire.jpg'
import orangeMoneyIcon from '../assets/orange money.png'
import waveIcon from '../assets/wave.png'
import { useLang } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { cartService } from '../services/cartService'
import { pickupPointService } from '../services/pickupPointService'
import { addressService } from '../services/addressService'
import { orderService } from '../services/orderService'

const DELIVERY_METHODS = {
  HOME_DELIVERY: 'HOME_DELIVERY',
  PICKUP_POINT: 'PICKUP_POINT',
}

const PAYMENT_METHODS = ['WAVE', 'ORANGE_MONEY', 'BANK_CARD', 'CASH']
const PAYMENT_TIMINGS = ['PREPAID', 'ON_DELIVERY']

const todayISO = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

export default function CheckoutPage() {
  const { t } = useLang()
  const { user, refreshProfile } = useAuth()
  const { items: cartItems } = useCart()
  const navigate = useNavigate()

  const [summary, setSummary] = useState(null)
  const [loadingSummary, setLoadingSummary] = useState(true)
  const [pickupPoints, setPickupPoints] = useState([])

  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_METHODS.HOME_DELIVERY)
  const [shippingAddressId, setShippingAddressId] = useState('')
  const [pickupPointId, setPickupPointId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('WAVE')
  const [paymentTiming, setPaymentTiming] = useState('PREPAID')
  const [deliveryDate, setDeliveryDate] = useState(todayISO())
  const [notes, setNotes] = useState('')

  const [showAddressForm, setShowAddressForm] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  const addresses = user?.addresses ?? []

  // Initial load: fetch summary + pickup points + refresh profile (for addresses).
  useEffect(() => {
    let cancelled = false
    setLoadingSummary(true)
    Promise.allSettled([
      cartService.getSummary(),
      pickupPointService.getAll(),
      refreshProfile().catch(() => null),
    ]).then(([sumRes, ppRes]) => {
      if (cancelled) return
      if (sumRes.status === 'fulfilled') setSummary(sumRes.value)
      if (ppRes.status === 'fulfilled') {
        const list = (ppRes.value || []).filter((p) => p.isActive !== false)
        setPickupPoints(list)
      }
      setLoadingSummary(false)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Pre-select default address once profile is loaded.
  useEffect(() => {
    if (!shippingAddressId && addresses.length > 0) {
      const def = addresses.find((a) => a.isDefault) || addresses[0]
      setShippingAddressId(def.id)
    }
  }, [addresses, shippingAddressId])

  // Pre-select first active pickup point.
  useEffect(() => {
    if (!pickupPointId && pickupPoints.length > 0) {
      setPickupPointId(pickupPoints[0].id)
    }
  }, [pickupPoints, pickupPointId])

  // CASH must be ON_DELIVERY (backend constraint).
  useEffect(() => {
    if (paymentMethod === 'CASH' && paymentTiming !== 'ON_DELIVERY') {
      setPaymentTiming('ON_DELIVERY')
    }
  }, [paymentMethod, paymentTiming])

  const shippingCost = useMemo(
    () => (deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY ? 2000 : 0),
    [deliveryMethod],
  )

  const subtotal = summary?.subtotal ?? 0
  const totalAmount = subtotal + shippingCost

  if (!loadingSummary && (!summary || summary.itemsCount === 0) && cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">{t('cartEmpty')}</h1>
        <p className="text-gray-500 mb-6">{t('cartEmptyDesc')}</p>
        <Link to="/shop">
          <Button size="lg">{t('continueShopping')}</Button>
        </Link>
      </div>
    )
  }

  const validate = () => {
    if (deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY && !shippingAddressId) {
      return t('chooseAddressFirst')
    }
    if (deliveryMethod === DELIVERY_METHODS.PICKUP_POINT && !pickupPointId) {
      return t('choosePickupFirst')
    }
    if (!deliveryDate) return t('chooseDeliveryDate')
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg(null)
    const v = validate()
    if (v) {
      setErrorMsg(v)
      return
    }
    const payload = {
      deliveryMethod,
      paymentMethod,
      paymentTiming,
      deliveryDate: new Date(deliveryDate).toISOString(),
    }
    if (deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY) {
      payload.shippingAddressId = shippingAddressId
    } else {
      payload.pickupPointId = pickupPointId
    }
    if (notes.trim()) payload.notes = notes.trim()

    setSubmitting(true)
    try {
      const order = await orderService.checkout(payload)
      navigate(`/my-orders/${order.id}?placed=1`, { replace: true })
    } catch (err) {
      setErrorMsg(err.message || t('genericError'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreateAddress = async (form) => {
    if (!user?.id) return
    setSavingAddress(true)
    try {
      const created = await addressService.create({ ...form, userId: user.id })
      await refreshProfile()
      setShippingAddressId(created.id)
      setShowAddressForm(false)
    } catch (err) {
      setErrorMsg(err.message || t('genericError'))
    } finally {
      setSavingAddress(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary mb-4"
      >
        <ArrowLeft size={16} /> {t('backToCart')}
      </Link>
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">
        {t('checkoutTitle')}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Delivery method */}
          <Section title={t('deliveryMethod')}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <OptionCard
                selected={deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY}
                onClick={() => setDeliveryMethod(DELIVERY_METHODS.HOME_DELIVERY)}
                icon={<Truck size={20} />}
                title={t('homeDelivery')}
                subtitle={`2 000 FCFA`}
              />
              <OptionCard
                selected={deliveryMethod === DELIVERY_METHODS.PICKUP_POINT}
                onClick={() => setDeliveryMethod(DELIVERY_METHODS.PICKUP_POINT)}
                icon={<Store size={20} />}
                title={t('pickupPoint')}
                subtitle={t('free')}
              />
            </div>
          </Section>

          {/* Address selector OR Pickup point selector */}
          {deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY ? (
            <Section
              title={t('shippingAddress')}
              action={
                !showAddressForm && (
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="text-sm font-medium text-primary hover:text-primary-dark inline-flex items-center gap-1"
                  >
                    <Plus size={14} /> {t('newAddress')}
                  </button>
                )
              }
            >
              {addresses.length === 0 && !showAddressForm && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t('noAddressesYet')}{' '}
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="font-semibold text-primary hover:text-primary-dark"
                  >
                    {t('addOneNow')}
                  </button>
                </p>
              )}

              {addresses.length > 0 && (
                <div className="space-y-2">
                  {addresses.map((a) => (
                    <AddressCard
                      key={a.id}
                      address={a}
                      selected={shippingAddressId === a.id}
                      onSelect={() => setShippingAddressId(a.id)}
                    />
                  ))}
                </div>
              )}

              {showAddressForm && (
                <div className="mt-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <AddressForm
                    initial={{
                      firstName: user?.firstName || '',
                      lastName: user?.lastName || '',
                      phone: user?.phone || '',
                    }}
                    onCancel={() => setShowAddressForm(false)}
                    onSave={handleCreateAddress}
                    saving={savingAddress}
                  />
                </div>
              )}
            </Section>
          ) : (
            <Section title={t('chooseAPickup')}>
              {pickupPoints.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t('noPickupAvailable')}
                </p>
              ) : (
                <div className="space-y-2">
                  {pickupPoints.map((p) => (
                    <PickupCard
                      key={p.id}
                      pickup={p}
                      selected={pickupPointId === p.id}
                      onSelect={() => setPickupPointId(p.id)}
                    />
                  ))}
                </div>
              )}
            </Section>
          )}

          {/* Payment */}
          <Section title={t('paymentMethod')}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PAYMENT_METHODS.map((m) => (
                <OptionCard
                  key={m}
                  compact
                  selected={paymentMethod === m}
                  onClick={() => setPaymentMethod(m)}
                  icon={paymentIcon(m)}
                  title={t(`payment_${m}`)}
                />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_TIMINGS.map((tt) => {
                const disabled = paymentMethod === 'CASH' && tt === 'PREPAID'
                return (
                  <OptionCard
                    key={tt}
                    compact
                    selected={paymentTiming === tt}
                    disabled={disabled}
                    onClick={() => !disabled && setPaymentTiming(tt)}
                    title={t(`timing_${tt}`)}
                  />
                )
              })}
            </div>
            {paymentMethod === 'CASH' && (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {t('cashOnlyOnDelivery')}
              </p>
            )}
          </Section>

          {/* Delivery date */}
          <Section title={t('deliveryDate')}>
            <Input
              type="date"
              min={todayISO()}
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              required
            />
          </Section>

          {/* Notes */}
          <Section title={t('orderNotes')}>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder={t('orderNotesPlaceholder')}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </Section>
        </div>

        {/* Summary side */}
        <aside className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              {t('orderSummary')}
            </h3>

            {loadingSummary ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('loading')}…</p>
            ) : (
              <>
                <ul className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                  {summary?.items?.map((it) => (
                    <li key={it.productId} className="flex gap-2 text-sm">
                      <span className="text-gray-500 shrink-0">×{it.quantity}</span>
                      <span className="flex-1 line-clamp-1">{it.productName}</span>
                      <span className="font-medium">{it.subtotal} FCFA</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 text-sm border-t border-gray-200 dark:border-gray-700 pt-3">
                  <Row label={t('subtotal')} value={`${subtotal} FCFA`} />
                  <Row
                    label={t('shipping')}
                    value={
                      shippingCost === 0 ? t('free') : `${shippingCost} FCFA`
                    }
                  />
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between text-base">
                    <span className="font-bold text-gray-900 dark:text-white">
                      {t('total')}
                    </span>
                    <span className="font-bold text-primary">{totalAmount} FCFA</span>
                  </div>
                </div>
              </>
            )}

            <Button
              size="lg"
              className="w-full mt-6"
              type="submit"
              disabled={submitting || loadingSummary}
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {submitting ? t('placingOrder') : t('placeOrder')}
            </Button>
          </div>
        </aside>
      </form>
    </div>
  )
}

function Section({ title, action, children }) {
  return (
    <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function OptionCard({ icon, title, subtitle, selected, onClick, disabled, compact }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`text-left rounded-lg border-2 transition-all ${
        compact ? 'p-3' : 'p-4'
      } ${
        selected
          ? 'border-primary bg-primary/5'
          : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <span className={`shrink-0 ${selected ? 'text-primary' : 'text-gray-500'}`}>
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <div className="font-medium text-sm text-gray-900 dark:text-white">{title}</div>
          {subtitle && (
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</div>
          )}
        </div>
      </div>
    </button>
  )
}

function AddressCard({ address, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
        selected
          ? 'border-primary bg-primary/5'
          : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-medium text-sm text-gray-900 dark:text-white">
            {address.firstName} {address.lastName}
            {address.label && (
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                {address.label}
              </span>
            )}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {address.street}
            {address.state && `, ${address.state}`}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {address.zipCode} {address.city}, {address.country}
          </div>
          {address.phone && (
            <div className="text-xs text-gray-500 mt-1">{address.phone}</div>
          )}
        </div>
        {selected && <Check size={18} className="text-primary shrink-0" />}
      </div>
    </button>
  )
}

function PickupCard({ pickup, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
        selected
          ? 'border-primary bg-primary/5'
          : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-medium text-sm text-gray-900 dark:text-white">
            {pickup.name}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {pickup.address}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">{pickup.city}</div>
          {pickup.phone && (
            <div className="text-xs text-gray-500 mt-1">{pickup.phone}</div>
          )}
        </div>
        {selected && <Check size={18} className="text-primary shrink-0" />}
      </div>
    </button>
  )
}

function AddressForm({ initial, onSave, onCancel, saving }) {
  const { t } = useLang()
  const [form, setForm] = useState({
    label: '',
    firstName: initial?.firstName || '',
    lastName: initial?.lastName || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Sénégal',
    phone: initial?.phone || '',
    isDefault: false,
  })

  const handle = (e) => {
    const { name, value, type, checked } = e.target
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onSave(form)
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input name="label" placeholder={t('addressLabelPh')} value={form.label} onChange={handle} />
        <Input name="phone" placeholder={t('phonePlaceholder')} value={form.phone} onChange={handle} required />
        <Input name="firstName" placeholder={t('firstName')} value={form.firstName} onChange={handle} required />
        <Input name="lastName" placeholder={t('lastName')} value={form.lastName} onChange={handle} required />
        <Input name="street" placeholder={t('streetPh')} value={form.street} onChange={handle} required className="sm:col-span-2" />
        <Input name="city" placeholder={t('cityPh')} value={form.city} onChange={handle} required />
        <Input name="state" placeholder={t('statePh')} value={form.state} onChange={handle} />
        <Input name="zipCode" placeholder={t('zipCodePh')} value={form.zipCode} onChange={handle} required />
        <Input name="country" placeholder={t('countryPh')} value={form.country} onChange={handle} required />
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
        <input
          type="checkbox"
          name="isDefault"
          checked={form.isDefault}
          onChange={handle}
          className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        {t('makeDefaultAddress')}
      </label>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={saving}>
          {t('cancel')}
        </Button>
        <Button type="button" size="sm" onClick={submit} disabled={saving}>
          {saving ? t('saving') : t('saveAddress')}
        </Button>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-600 dark:text-gray-400">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

const PAYMENT_ICON_SRC = {
  WAVE: waveIcon,
  ORANGE_MONEY: orangeMoneyIcon,
  BANK_CARD: bankCardIcon,
}

function paymentIcon(m) {
  const src = PAYMENT_ICON_SRC[m]
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="h-7 w-10 object-contain rounded-sm"
        loading="lazy"
      />
    )
  }
  if (m === 'CASH') return <Banknote size={20} />
  return null
}
