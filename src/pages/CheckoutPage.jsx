import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Truck,
  Store,
  Banknote,
  AlertCircle,
  Plus,
  Check,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Mail,
  User,
  Phone,
  MapPin,
  Navigation,
  X,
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
const SHIPPING_FEE = 2000

const todayISO = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

export default function CheckoutPage() {
  const { t, lang } = useLang()
  const { user, isAuthenticated, refreshProfile } = useAuth()
  const { items: cartItems, clearCart } = useCart()
  const navigate = useNavigate()
  const isGuest = !isAuthenticated

  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pickupPoints, setPickupPoints] = useState([])

  // Auth-only state
  const [shippingAddressId, setShippingAddressId] = useState('')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)

  // Guest-only state
  const [guestInfo, setGuestInfo] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
  })
  const [guestAddress, setGuestAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Sénégal',
  })

  // Shared form state
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_METHODS.HOME_DELIVERY)
  const [pickupPointId, setPickupPointId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('WAVE')
  const [paymentTiming, setPaymentTiming] = useState('PREPAID')
  const [deliveryDate, setDeliveryDate] = useState(todayISO())
  const [notes, setNotes] = useState('')

  // Current-location delivery (shared between guest & auth). When active, the
  // order ships to these GPS coordinates instead of a saved/typed address.
  const [useCurrentLocation, setUseCurrentLocation] = useState(false)
  const [coordinates, setCoordinates] = useState(null)
  const [resolvedAddress, setResolvedAddress] = useState(null)
  const [geoLoading, setGeoLoading] = useState(false)
  const [geoError, setGeoError] = useState(null)

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)
  const [placedOrder, setPlacedOrder] = useState(null)

  const addresses = user?.addresses ?? []

  // Initial load: always fetch pickup points; auth users also fetch summary + profile.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const tasks = [pickupPointService.getAll()]
    if (!isGuest) {
      tasks.push(cartService.getSummary())
      tasks.push(refreshProfile().catch(() => null))
    }
    Promise.allSettled(tasks).then((results) => {
      if (cancelled) return
      const ppRes = results[0]
      if (ppRes.status === 'fulfilled') {
        setPickupPoints((ppRes.value || []).filter((p) => p.isActive !== false))
      }
      if (!isGuest) {
        const sumRes = results[1]
        if (sumRes.status === 'fulfilled') setSummary(sumRes.value)
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest])

  // Auth: pre-select default address.
  useEffect(() => {
    if (!isGuest && !shippingAddressId && addresses.length > 0) {
      const def = addresses.find((a) => a.isDefault) || addresses[0]
      setShippingAddressId(def.id)
    }
  }, [isGuest, addresses, shippingAddressId])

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

  // Display items + totals (source differs between guest and auth).
  const displayItems = useMemo(() => {
    if (isGuest) {
      return cartItems.map((i) => ({
        productId: i.id,
        productName: i.name,
        quantity: i.quantity,
        subtotal: (Number(i.price) || 0) * i.quantity,
      }))
    }
    return summary?.items || []
  }, [isGuest, cartItems, summary])

  const subtotal = useMemo(() => {
    if (isGuest) return displayItems.reduce((s, i) => s + i.subtotal, 0)
    return summary?.subtotal ?? 0
  }, [isGuest, displayItems, summary])

  const shippingCost =
    deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY ? SHIPPING_FEE : 0
  const totalAmount = subtotal + shippingCost

  // Guest confirmation view.
  if (placedOrder) {
    return <GuestOrderConfirmation order={placedOrder} t={t} lang={lang} />
  }

  // Empty cart guard.
  const isCartEmpty = isGuest
    ? cartItems.length === 0
    : !loading && (!summary || summary.itemsCount === 0) && cartItems.length === 0
  if (!loading && isCartEmpty) {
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
    if (isGuest) {
      const g = guestInfo
      if (!g.email.trim() || !g.firstName.trim() || !g.lastName.trim() || !g.phone.trim()) {
        return t('fillGuestInfo')
      }
    }
    if (deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY) {
      if (useCurrentLocation) {
        if (!coordinates) return t('geoNeeded')
      } else if (isGuest) {
        const a = guestAddress
        if (!a.street.trim() || !a.city.trim() || !a.zipCode.trim() || !a.country.trim()) {
          return t('fillAddressFields')
        }
      } else if (!shippingAddressId) {
        return t('chooseAddressFirst')
      }
    } else if (!pickupPointId) {
      return t('choosePickupFirst')
    }
    if (!deliveryDate) return t('chooseDeliveryDate')
    return null
  }

  // Ask the browser for the user's GPS position; on success switch to
  // location-based delivery and preview the resolved address (same reverse
  // geocoding the backend applies at checkout).
  const requestCurrentLocation = () => {
    setGeoError(null)
    if (!('geolocation' in navigator)) {
      setGeoError(t('geoUnsupported'))
      return
    }
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }
        setCoordinates(coords)
        setUseCurrentLocation(true)
        try {
          const address = await orderService.reverseGeocode(coords)
          setResolvedAddress(address)
        } catch {
          // Coordinates are still valid for checkout; just skip the preview.
          setResolvedAddress(null)
        } finally {
          setGeoLoading(false)
        }
      },
      (err) => {
        setGeoLoading(false)
        setUseCurrentLocation(false)
        setCoordinates(null)
        setResolvedAddress(null)
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? t('geoDenied')
            : t('geoUnavailable'),
        )
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    )
  }

  // Go back to picking/typing an address.
  const clearCurrentLocation = () => {
    setUseCurrentLocation(false)
    setCoordinates(null)
    setResolvedAddress(null)
    setGeoError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg(null)
    const v = validate()
    if (v) {
      setErrorMsg(v)
      return
    }

    setSubmitting(true)
    try {
      if (isGuest) {
        const payload = {
          items: cartItems.map((i) => ({ productId: i.id, quantity: i.quantity })),
          guest: {
            email: guestInfo.email.trim(),
            firstName: guestInfo.firstName.trim(),
            lastName: guestInfo.lastName.trim(),
            phone: guestInfo.phone.trim(),
          },
          deliveryMethod,
          paymentMethod,
          paymentTiming,
          deliveryDate: new Date(deliveryDate).toISOString(),
        }
        if (deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY) {
          if (useCurrentLocation) {
            payload.coordinates = coordinates
          } else {
            const addr = {
              street: guestAddress.street.trim(),
              city: guestAddress.city.trim(),
              zipCode: guestAddress.zipCode.trim(),
              country: guestAddress.country.trim(),
            }
            const state = guestAddress.state.trim()
            if (state) addr.state = state
            payload.address = addr
          }
        } else {
          payload.pickupPointId = pickupPointId
        }
        if (notes.trim()) payload.notes = notes.trim()

        const order = await orderService.guestCheckout(payload)
        await clearCart()
        setPlacedOrder(order)
      } else {
        const payload = {
          deliveryMethod,
          paymentMethod,
          paymentTiming,
          deliveryDate: new Date(deliveryDate).toISOString(),
        }
        if (deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY) {
          if (useCurrentLocation) {
            payload.coordinates = coordinates
          } else {
            payload.shippingAddressId = shippingAddressId
          }
        } else {
          payload.pickupPointId = pickupPointId
        }
        if (notes.trim()) payload.notes = notes.trim()
        const order = await orderService.checkout(payload)
        navigate(`/my-orders/${order.id}?placed=1`, { replace: true })
      }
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

  const handleGuestInfoChange = (e) => {
    const { name, value } = e.target
    setGuestInfo((p) => ({ ...p, [name]: value }))
  }

  const handleGuestAddressChange = (e) => {
    const { name, value } = e.target
    setGuestAddress((p) => ({ ...p, [name]: value }))
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary mb-4"
      >
        <ArrowLeft size={16} /> {t('backToCart')}
      </Link>
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
        {t('checkoutTitle')}
      </h1>
      {isGuest && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          {t('guestCheckoutHint')}{' '}
          <Link to="/account" className="text-primary font-medium hover:underline">
            {t('signIn')}
          </Link>
        </p>
      )}
      {!isGuest && <div className="mb-8" />}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Guest contact info */}
          {isGuest && (
            <Section title={t('guestInfoTitle')} subtitle={t('guestInfoSubtitle')}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldWithIcon icon={Mail} className="sm:col-span-2">
                  <Input
                    type="email"
                    name="email"
                    placeholder={t('emailPlaceholder')}
                    value={guestInfo.email}
                    onChange={handleGuestInfoChange}
                    className="pl-11"
                    required
                  />
                </FieldWithIcon>
                <FieldWithIcon icon={User}>
                  <Input
                    name="firstName"
                    placeholder={t('firstName')}
                    value={guestInfo.firstName}
                    onChange={handleGuestInfoChange}
                    className="pl-11"
                    required
                  />
                </FieldWithIcon>
                <FieldWithIcon icon={User}>
                  <Input
                    name="lastName"
                    placeholder={t('lastName')}
                    value={guestInfo.lastName}
                    onChange={handleGuestInfoChange}
                    className="pl-11"
                    required
                  />
                </FieldWithIcon>
                <FieldWithIcon icon={Phone} className="sm:col-span-2">
                  <Input
                    type="tel"
                    name="phone"
                    placeholder={t('phonePlaceholder')}
                    value={guestInfo.phone}
                    onChange={handleGuestInfoChange}
                    className="pl-11"
                    required
                  />
                </FieldWithIcon>
              </div>
            </Section>
          )}

          {/* Delivery method */}
          <Section title={t('deliveryMethod')}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <OptionCard
                selected={deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY}
                onClick={() => setDeliveryMethod(DELIVERY_METHODS.HOME_DELIVERY)}
                icon={<Truck size={20} />}
                title={t('homeDelivery')}
                subtitle={`${SHIPPING_FEE.toLocaleString()} FCFA`}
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

          {/* Address (auth saved-addresses OR guest inline form) OR Pickup */}
          {deliveryMethod === DELIVERY_METHODS.HOME_DELIVERY ? (
            isGuest ? (
              <Section title={t('shippingAddress')}>
                <CurrentLocationCard
                  active={useCurrentLocation}
                  loading={geoLoading}
                  error={geoError}
                  coordinates={coordinates}
                  address={resolvedAddress}
                  onUse={requestCurrentLocation}
                  onClear={clearCurrentLocation}
                  t={t}
                />
                {!useCurrentLocation && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      name="street"
                      placeholder={t('streetPh')}
                      value={guestAddress.street}
                      onChange={handleGuestAddressChange}
                      required
                      className="sm:col-span-2"
                    />
                    <Input
                      name="city"
                      placeholder={t('cityPh')}
                      value={guestAddress.city}
                      onChange={handleGuestAddressChange}
                      required
                    />
                    <Input
                      name="state"
                      placeholder={t('statePh')}
                      value={guestAddress.state}
                      onChange={handleGuestAddressChange}
                    />
                    <Input
                      name="zipCode"
                      placeholder={t('zipCodePh')}
                      value={guestAddress.zipCode}
                      onChange={handleGuestAddressChange}
                      required
                    />
                    <Input
                      name="country"
                      placeholder={t('countryPh')}
                      value={guestAddress.country}
                      onChange={handleGuestAddressChange}
                      required
                    />
                  </div>
                )}
              </Section>
            ) : (
              <Section
                title={t('shippingAddress')}
                action={
                  !showAddressForm && !useCurrentLocation && (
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
                <CurrentLocationCard
                  active={useCurrentLocation}
                  loading={geoLoading}
                  error={geoError}
                  coordinates={coordinates}
                  address={resolvedAddress}
                  onUse={requestCurrentLocation}
                  onClear={clearCurrentLocation}
                  t={t}
                />

                {!useCurrentLocation && (
                  <div className="mt-3 space-y-2">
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
                  </div>
                )}
              </Section>
            )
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

            {loading ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('loading')}…</p>
            ) : (
              <>
                <ul className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                  {displayItems.map((it) => (
                    <li key={it.productId} className="flex gap-2 text-sm">
                      <span className="text-gray-500 shrink-0">×{it.quantity}</span>
                      <span className="flex-1 line-clamp-1">{it.productName}</span>
                      <span className="font-medium">
                        {Number(it.subtotal).toLocaleString()} FCFA
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 text-sm border-t border-gray-200 dark:border-gray-700 pt-3">
                  <Row
                    label={t('subtotal')}
                    value={`${Number(subtotal).toLocaleString()} FCFA`}
                  />
                  <Row
                    label={t('shipping')}
                    value={
                      shippingCost === 0
                        ? t('free')
                        : `${shippingCost.toLocaleString()} FCFA`
                    }
                  />
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between text-base">
                    <span className="font-bold text-gray-900 dark:text-white">
                      {t('total')}
                    </span>
                    <span className="font-bold text-primary">
                      {Number(totalAmount).toLocaleString()} FCFA
                    </span>
                  </div>
                </div>
              </>
            )}

            <Button
              size="lg"
              className="w-full mt-6"
              type="submit"
              disabled={submitting || loading}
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

function GuestOrderConfirmation({ order, t }) {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex w-20 h-20 items-center justify-center rounded-full bg-green-100 text-green-600 mb-4">
            <CheckCircle2 size={40} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {t('orderPlacedTitle')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">{t('orderPlacedMessage')}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <div className="text-xs uppercase tracking-wide text-gray-500">
                {t('orderNumber')}
              </div>
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {order.orderNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wide text-gray-500">{t('total')}</div>
              <div className="text-xl font-bold text-primary">
                {Number(order.totalAmount).toLocaleString()} FCFA
              </div>
            </div>
          </div>

          <ul className="divide-y divide-gray-100 dark:divide-gray-700 mb-4">
            {order.items?.map((it) => (
              <li key={it.id} className="flex justify-between py-2 text-sm">
                <span className="text-gray-700 dark:text-gray-300">
                  {it.quantity}× {it.productName}
                </span>
                <span className="font-medium">
                  {Number(it.totalPrice).toLocaleString()} FCFA
                </span>
              </li>
            ))}
          </ul>

          <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 pt-3">
            <Row
              label={t('subtotal')}
              value={`${Number(order.subtotal).toLocaleString()} FCFA`}
            />
            <Row
              label={t('shipping')}
              value={
                Number(order.shippingCost) === 0
                  ? t('free')
                  : `${Number(order.shippingCost).toLocaleString()} FCFA`
              }
            />
          </div>
        </div>

        <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-4">
          {t('guestOrderSavedHint')}
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/shop" className="flex-1">
            <Button variant="outline" className="w-full">
              {t('continueShopping')}
            </Button>
          </Link>
          <Link to="/account" className="flex-1">
            <Button className="w-full">{t('createMyAccount')}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

function Section({ title, subtitle, action, children }) {
  return (
    <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
          {subtitle && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function FieldWithIcon({ icon: Icon, children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Icon
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
      />
      {children}
    </div>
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

function CurrentLocationCard({ active, loading, error, coordinates, address, onUse, onClear, t }) {
  // Selected state: confirm the detected position with an option to switch back.
  if (active && coordinates) {
    // Human-readable address (reverse-geocoded), mirroring the confirmation
    // email: "street, city (zipCode)". Falls back to coordinates if unresolved.
    let addressLine = null
    if (address) {
      addressLine = [address.street, address.city].filter(Boolean).join(', ')
      if (address.zipCode) addressLine += ` (${address.zipCode})`
    }

    return (
      <div className="rounded-lg border-2 border-primary bg-primary/5 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3 min-w-0">
            <span className="shrink-0 text-primary mt-0.5">
              <MapPin size={20} />
            </span>
            <div className="min-w-0">
              <div className="font-medium text-sm text-gray-900 dark:text-white">
                {t('locationDetected')}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {t('locationDetectedHint')}
              </div>
              {loading ? (
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                  <Loader2 size={12} className="animate-spin" />
                  {t('resolvingAddress')}
                </div>
              ) : addressLine ? (
                <div className="mt-1.5 text-sm text-gray-700 dark:text-gray-200">
                  {addressLine}
                  {address.country && (
                    <span className="text-gray-500 dark:text-gray-400">
                      , {address.country}
                    </span>
                  )}
                </div>
              ) : (
                <div className="mt-1 text-xs text-gray-400 font-mono">
                  {coordinates.latitude.toFixed(5)}, {coordinates.longitude.toFixed(5)}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-primary"
          >
            <X size={14} /> {t('changeLocation')}
          </button>
        </div>
      </div>
    )
  }

  // Default state: button to request the browser geolocation.
  return (
    <div>
      <button
        type="button"
        onClick={onUse}
        disabled={loading}
        className={`w-full text-left rounded-lg border-2 p-4 transition-all ${
          loading
            ? 'border-gray-200 dark:border-gray-700 opacity-70 cursor-wait'
            : 'border-gray-200 dark:border-gray-700 hover:border-primary/50 cursor-pointer'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-primary">
            {loading ? <Loader2 size={20} className="animate-spin" /> : <Navigation size={20} />}
          </span>
          <div className="min-w-0">
            <div className="font-medium text-sm text-gray-900 dark:text-white">
              {loading ? t('locating') : t('useCurrentLocation')}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {t('useCurrentLocationHint')}
            </div>
          </div>
        </div>
      </button>
      {error && (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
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
