import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CreditCard,
  Lock,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  ClickEventRecord,
  FeedbackPin,
  FidelityMode,
  HotspotConnection,
  ScreenNode,
} from '../types/prototype';
import { PRODUCT_IMAGES } from '../data/prototypeProjects';

interface ScreenRendererProps {
  screen: ScreenNode;
  fidelity: FidelityMode;
  connections: HotspotConnection[];
  interactive?: boolean;
  showHotspots?: boolean;
  selectedConnectionId?: string | null;
  flashHotspots?: boolean;
  feedbackPins?: FeedbackPin[];
  selectedPinId?: string | null;
  clickMarkers?: ClickEventRecord[];
  allowPlacePin?: boolean;
  onHotspotTrigger?: (connection: HotspotConnection, clickPos: { xPercent: number; yPercent: number }) => void;
  onMissClick?: (clickPos: { xPercent: number; yPercent: number }) => void;
  onSelectHotspot?: (connectionId: string) => void;
  onPlacePin?: (xPercent: number, yPercent: number) => void;
  onSelectPin?: (pinId: string) => void;
}

export const ScreenRenderer: React.FC<ScreenRendererProps> = ({
  screen,
  fidelity,
  connections,
  interactive = false,
  showHotspots = false,
  selectedConnectionId = null,
  flashHotspots = false,
  feedbackPins = [],
  selectedPinId = null,
  clickMarkers = [],
  allowPlacePin = false,
  onHotspotTrigger,
  onMissClick,
  onSelectHotspot,
  onPlacePin,
  onSelectPin,
}) => {
  const [finish, setFinish] = useState<'Matte Black' | 'Warm Stone'>('Matte Black');
  const [quantity, setQuantity] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<'apple' | 'card'>('apple');
  const [transferAmount, setTransferAmount] = useState<string>('$240');
  const [cardFrozen, setCardFrozen] = useState<boolean>(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const isWire = fidelity === 'wireframe';

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPercent = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    if (allowPlacePin && onPlacePin) {
      onPlacePin(xPercent, yPercent);
      return;
    }

    if (interactive && onMissClick) {
      onMissClick({ xPercent, yPercent });
    }
  };

  const renderProductImage = (key: string, src: string, alt: string, heightClass: string) => {
    if (isWire) {
      return (
        <div
          className={`${heightClass} w-full rounded-lg border border-dashed border-slate-400 wireframe-hatch flex flex-col items-center justify-center text-slate-500`}
        >
          <span className="text-[10px] font-mono tracking-tight uppercase">Media Frame</span>
          <span className="text-[9px] text-slate-400">{alt}</span>
        </div>
      );
    }

    if (imgErrors[key]) {
      return (
        <div
          className={`${heightClass} w-full rounded-lg bg-slate-100 border border-slate-200 flex flex-col items-center justify-center p-2 text-center`}
        >
          <ShoppingBag className="w-5 h-5 text-slate-400 mb-1" />
          <span className="text-[10px] font-medium text-slate-600">{alt}</span>
        </div>
      );
    }

    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgErrors((prev) => ({ ...prev, [key]: true }))}
        className={`${heightClass} w-full object-cover rounded-lg border border-slate-200/70`}
      />
    );
  };

  const renderContent = () => {
    switch (screen.templateType) {
      case 'store-catalog':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className={`text-[12px] font-display font-bold ${isWire ? 'text-slate-700' : 'text-slate-900'}`}>
                    {isWire ? 'STORE_LOGO' : 'Vesper Goods'}
                  </div>
                  <div className="text-[9px] text-slate-400">Objects for daily ritual</div>
                </div>
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[10px] font-medium ${
                    isWire
                      ? 'border-slate-400 bg-slate-100 text-slate-700'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span className="font-mono">1</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 mb-2.5 text-[10px]">
                <span className={`px-2 py-0.5 rounded font-medium ${isWire ? 'bg-slate-300 text-slate-800' : 'bg-slate-900 text-white'}`}>
                  Featured
                </span>
                <span className="px-2 py-0.5 text-slate-500">Brewing</span>
                <span className="px-2 py-0.5 text-slate-500">Audio</span>
              </div>

              <div
                className={`p-2 rounded-xl border mb-2.5 ${
                  isWire ? 'border-slate-400 bg-slate-50' : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                {renderProductImage('espresso', PRODUCT_IMAGES.espresso, 'Gooseneck Kettle', 'h-24')}
                <div className="mt-2 flex items-start justify-between gap-2">
                  <div>
                    <div className={`text-[11px] font-semibold leading-tight ${isWire ? 'text-slate-700' : 'text-slate-900'}`}>
                      {isWire ? 'Primary Product Title' : 'Stagg Pour-Over Kettle'}
                    </div>
                    <div className="text-[9px] text-slate-500 mt-0.5">
                      {screen.refinedApplied ? 'In stock · Tap for specs' : 'Matte steel · 0.9L'}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono font-semibold text-slate-900">$165</div>
                </div>
              </div>

              <div
                className={`p-2 rounded-xl border ${
                  isWire ? 'border-slate-300 bg-slate-50/60' : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-14 shrink-0">
                    {renderProductImage('speaker', PRODUCT_IMAGES.speaker, 'Desk Speaker', 'h-12')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-semibold text-slate-800 truncate">
                      {isWire ? 'Secondary Item Card' : 'Beoplay Desk Speaker'}
                    </div>
                    <div className="text-[9px] text-slate-500">Anodized aluminum</div>
                  </div>
                  <div className="text-[10px] font-mono font-semibold text-slate-800">$290</div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-400">
              <span className="font-medium text-slate-700">Shop</span>
              <span>Saved</span>
              <span>Orders</span>
            </div>
          </div>
        );

      case 'store-detail':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-700 px-1.5 py-1 rounded border border-slate-200 bg-white">
                  <ArrowLeft className="w-3 h-3" />
                  <span>Catalog</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">SKU-884</span>
              </div>

              {renderProductImage('espresso-lg', PRODUCT_IMAGES.espresso, 'Gooseneck Kettle', 'h-28')}

              <div className="mt-2.5 flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-[12px] font-display font-bold text-slate-900 leading-tight">
                    {isWire ? 'Product Heading' : 'Stagg Pour-Over Kettle'}
                  </h4>
                  <p className="text-[9px] text-slate-500 mt-0.5">
                    Precision spout · Counterbalanced handle
                  </p>
                </div>
                <span className="text-[12px] font-mono font-bold text-slate-900">$165</span>
              </div>

              {screen.refinedApplied && (
                <div className="mt-2 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[9px] font-medium text-emerald-800 flex items-center justify-between">
                  <span>In Stock · Ships in 24h</span>
                  <span className="font-mono">Free Shipping</span>
                </div>
              )}

              <div className="mt-2.5">
                <div className="text-[9px] font-medium text-slate-500 mb-1">Finish</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Matte Black', 'Warm Stone'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFinish(opt);
                      }}
                      className={`py-1 px-2 rounded-md border text-[9px] font-medium transition-colors ${
                        finish === opt
                          ? isWire
                            ? 'border-slate-700 bg-slate-200 text-slate-900'
                            : 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`w-full rounded-lg flex items-center justify-center font-semibold text-[11px] transition-all ${
                screen.refinedApplied ? 'py-2.5 shadow-sm' : 'py-2'
              } ${
                isWire
                  ? 'bg-slate-700 text-white border border-slate-800'
                  : 'bg-blue-600 text-white'
              }`}
            >
              {isWire ? '[ PRIMARY CTA: ADD TO BAG ]' : `Add to Bag · $165`}
            </div>
          </div>
        );

      case 'store-cart':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-[12px] font-display font-bold text-slate-900">
                  {isWire ? 'DRAWER: BAG (1)' : 'Your Bag'}
                </h4>
                <div className="p-1 rounded-md border border-slate-200 text-slate-600 bg-white">
                  <X className="w-3 h-3" />
                </div>
              </div>

              <div
                className={`p-2 rounded-lg border mb-2.5 ${
                  isWire ? 'border-slate-400 bg-slate-50' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-12 shrink-0">
                    {renderProductImage('cart-kettle', PRODUCT_IMAGES.espresso, 'Kettle', 'h-12')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-semibold text-slate-900 truncate">
                      {isWire ? 'Line Item 01' : 'Stagg Pour-Over Kettle'}
                    </div>
                    <div className="text-[9px] text-slate-500">{finish}</div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuantity((q) => Math.max(1, q - 1));
                        }}
                        className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center text-slate-700 bg-white"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="text-[10px] font-mono font-semibold text-slate-800">{quantity}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuantity((q) => q + 1);
                        }}
                        className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center text-slate-700 bg-white"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono font-bold text-slate-900">${165 * quantity}</div>
                </div>
              </div>

              {screen.refinedApplied && (
                <div className="mb-2.5 p-2 rounded-lg bg-slate-50 border border-slate-200 text-[9px] text-slate-600">
                  <div className="flex justify-between mb-1">
                    <span>Complimentary Express Unlocked</span>
                    <span className="font-mono text-emerald-700 font-semibold">100%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-full bg-emerald-600 rounded-full" />
                  </div>
                </div>
              )}

              <div className="space-y-1.5 pt-2 border-t border-slate-200 text-[10px]">
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span className="font-mono">$0.00</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>Total</span>
                  <span className="font-mono">${165 * quantity}.00</span>
                </div>
              </div>
            </div>

            <div
              className={`w-full py-2.5 rounded-lg flex items-center justify-center font-semibold text-[11px] ${
                isWire ? 'bg-slate-800 text-white' : 'bg-slate-900 text-white'
              }`}
            >
              {isWire ? '[ CTA: EXPRESS CHECKOUT ]' : 'Proceed to Checkout'}
            </div>
          </div>
        );

      case 'store-checkout':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-700 px-1.5 py-1 rounded border border-slate-200 bg-white">
                  <ArrowLeft className="w-3 h-3" />
                  <span>Bag</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-800">Express Checkout</span>
              </div>

              <div className="p-2 rounded-lg border border-slate-200 bg-white mb-2">
                <div className="text-[9px] text-slate-400 uppercase tracking-wide mb-0.5">Ship To</div>
                <div className="text-[10px] font-semibold text-slate-900">
                  {isWire ? 'User Street Address Line' : '410 Townsend St, San Francisco'}
                </div>
                <div className="text-[9px] text-slate-500">Arrives Thu, Dec 3 · Free</div>
              </div>

              <div className="p-2 rounded-lg border border-slate-200 bg-white mb-2">
                <div className="text-[9px] text-slate-400 uppercase tracking-wide mb-1.5">Payment Method</div>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPaymentMethod('apple');
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded border text-[10px] font-medium ${
                      paymentMethod === 'apple'
                        ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Apple Pay</span>
                    <span className="font-mono text-[9px]">Instant</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPaymentMethod('card');
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded border text-[10px] font-medium ${
                      paymentMethod === 'card'
                        ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Visa •••• 4242</span>
                    <span className="font-mono text-[9px]">Saved</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] font-semibold text-slate-900 px-1">
                <span>Order Total</span>
                <span className="font-mono">${165 * quantity}.00</span>
              </div>
            </div>

            <div
              className={`w-full rounded-lg flex items-center justify-center gap-1.5 font-semibold text-[11px] ${
                screen.refinedApplied ? 'py-2.5' : 'py-2'
              } ${isWire ? 'bg-slate-800 text-white' : 'bg-blue-600 text-white'}`}
            >
              <Lock className="w-3 h-3" />
              <span>{isWire ? '[ PLACE ORDER ]' : `Place Order · $${165 * quantity}.00`}</span>
            </div>
          </div>
        );

      case 'store-confirmed':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-8 pb-3.5 text-center">
            <div className="mt-4">
              <div
                className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center mb-3 ${
                  isWire ? 'bg-slate-200 border border-slate-500 text-slate-700' : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                <Check className="w-5 h-5" />
              </div>
              <h4 className="text-[13px] font-display font-bold text-slate-900">
                {isWire ? 'CONFIRMATION STATE' : 'Order Confirmed'}
              </h4>
              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                Order <span className="font-mono text-slate-800 font-medium">#VP-4829</span> is scheduled for dispatch.
              </p>

              <div className="mt-4 p-2.5 rounded-lg border border-slate-200 bg-white text-left space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">Item</span>
                  <span className="font-medium text-slate-900">Pour-Over Kettle ({quantity}×)</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">Delivery</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <Truck className="w-3 h-3" /> Thu, Dec 3
                  </span>
                </div>
              </div>
            </div>

            <div
              className={`w-full py-2.5 rounded-lg flex items-center justify-center font-semibold text-[11px] border ${
                isWire
                  ? 'border-slate-600 bg-slate-100 text-slate-800'
                  : 'border-slate-300 bg-white text-slate-900'
              }`}
            >
              Back to Storefront
            </div>
          </div>
        );

      case 'bank-overview':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="text-[12px] font-display font-bold text-slate-900">
                  {isWire ? 'WALLET_HOME' : 'Ledger Checking'}
                </div>
                <span className="text-[9px] font-mono text-slate-500">•• 4812</span>
              </div>

              <div
                className={`p-2.5 rounded-xl border mb-3 ${
                  isWire ? 'border-slate-400 bg-slate-100' : 'border-slate-800 bg-slate-900 text-white'
                }`}
              >
                <div className={`text-[9px] ${isWire ? 'text-slate-500' : 'text-slate-400'}`}>Available Balance</div>
                <div className={`text-[18px] font-mono font-bold mt-0.5 ${isWire ? 'text-slate-800' : 'text-white'}`}>
                  $12,480.50
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="p-2 rounded-lg border border-slate-200 bg-white flex flex-col items-center gap-1">
                  <Send className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-[10px] font-semibold text-slate-800">Send Money</span>
                </div>
                <div className="p-2 rounded-lg border border-slate-200 bg-white flex flex-col items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-slate-700" />
                  <span className="text-[10px] font-semibold text-slate-800 text-center leading-tight">
                    {screen.refinedApplied ? 'Freeze & Cards' : 'Controls'}
                  </span>
                </div>
              </div>

              <div className="text-[9px] font-medium text-slate-400 mb-1.5">Recent Activity</div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] py-1 border-b border-slate-100">
                  <span className="text-slate-700">Blue Bottle Roasters</span>
                  <span className="font-mono text-slate-900">-$6.50</span>
                </div>
                <div className="flex items-center justify-between text-[10px] py-1">
                  <span className="text-slate-700">Payroll Direct Deposit</span>
                  <span className="font-mono text-emerald-700">+$3,200.00</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex justify-between text-[9px] text-slate-400">
              <span className="font-semibold text-slate-800">Home</span>
              <span>Activity</span>
              <span>Settings</span>
            </div>
          </div>
        );

      case 'bank-send':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-700 px-1.5 py-1 rounded border border-slate-200 bg-white">
                  <ArrowLeft className="w-3 h-3" />
                  <span>Back</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-800">Send Money</span>
              </div>

              <div className="p-2 rounded-lg border border-slate-200 bg-white mb-3">
                <div className="text-[9px] text-slate-400">Recipient</div>
                <div className="text-[11px] font-semibold text-slate-900 mt-0.5">Elena Rostova · @elena</div>
              </div>

              <div className="text-center py-2">
                <div className="text-[22px] font-mono font-bold text-slate-900">{transferAmount}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Instant transfer · $0.00 fee</div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 mt-2">
                {['$120', '$240', '$500'].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTransferAmount(amt);
                    }}
                    className={`py-1 rounded border text-[10px] font-mono font-medium ${
                      transferAmount === amt
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`w-full py-2.5 rounded-lg flex items-center justify-center font-semibold text-[11px] ${
                isWire ? 'bg-slate-800 text-white' : 'bg-blue-600 text-white'
              }`}
            >
              Review Transfer
            </div>
          </div>
        );

      case 'bank-confirm':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <h4 className="text-[12px] font-display font-bold text-slate-900 mb-3">Confirm Transfer</h4>
              <div className="p-2.5 rounded-xl border border-slate-200 bg-white space-y-2 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">To</span>
                  <span className="font-semibold text-slate-900">Elena Rostova</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount</span>
                  <span className="font-mono font-bold text-slate-900">{transferAmount}.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery</span>
                  <span className="text-emerald-700 font-medium">Instant · Free</span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[9px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Protected by biometric verification</span>
              </div>
            </div>

            <div
              className={`w-full py-2.5 rounded-lg flex items-center justify-center font-semibold text-[11px] ${
                isWire ? 'bg-slate-800 text-white' : 'bg-slate-900 text-white'
              }`}
            >
              Confirm & Send {transferAmount}
            </div>
          </div>
        );

      case 'bank-sent':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-10 pb-3.5 text-center">
            <div>
              <div className="w-10 h-10 rounded-full mx-auto bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                <Check className="w-5 h-5" />
              </div>
              <h4 className="text-[13px] font-display font-bold text-slate-900">Transfer Sent</h4>
              <p className="text-[10px] text-slate-500 mt-1">
                {transferAmount}.00 sent instantly to Elena Rostova.
              </p>
            </div>

            <div className="w-full py-2.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-900">
              Done
            </div>
          </div>
        );

      case 'bank-cards':
        return (
          <div className="flex flex-col h-full justify-between px-3.5 pt-7 pb-3.5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-700 px-1.5 py-1 rounded border border-slate-200 bg-white">
                  <ArrowLeft className="w-3 h-3" />
                  <span>Overview</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-800">Card Controls</span>
              </div>

              <div
                className={`p-3 rounded-xl border mb-3 transition-colors ${
                  cardFrozen
                    ? 'border-amber-300 bg-amber-50 text-amber-950'
                    : isWire
                    ? 'border-slate-400 bg-slate-100 text-slate-800'
                    : 'border-slate-800 bg-slate-900 text-white'
                }`}
              >
                <div className="flex justify-between items-center text-[9px] opacity-80">
                  <span>Virtual Debit</span>
                  <span className="font-mono">{cardFrozen ? 'FROZEN' : 'ACTIVE'}</span>
                </div>
                <div className="text-[13px] font-mono font-bold mt-3">•••• •••• •••• 4812</div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCardFrozen((f) => !f);
                }}
                className="w-full p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-[10px] font-semibold text-slate-900">Freeze Card</div>
                  <div className="text-[9px] text-slate-500">Temporarily lock new charges</div>
                </div>
                <div
                  className={`w-8 h-4.5 rounded-full p-0.5 transition-colors ${
                    cardFrozen ? 'bg-amber-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                      cardFrozen ? 'translate-x-3.5' : 'translate-x-0'
                    }`}
                  />
                </div>
              </button>
            </div>

            <div className="text-[9px] text-center text-slate-400">Monthly spend limit: $3,500</div>
          </div>
        );
    }
  };

  return (
    <div
      onClick={handleContainerClick}
      className={`relative w-full h-full overflow-hidden select-none rounded-[20px] ${
        isWire ? 'bg-[#F8FAFC] font-mono' : 'bg-[#F8F9FB]'
      } ${allowPlacePin ? 'cursor-crosshair' : ''}`}
    >
      {/* Simulated iOS status notch bar */}
      <div className="absolute top-1.5 inset-x-0 px-4 flex items-center justify-between text-[9px] font-mono text-slate-500 pointer-events-none z-10">
        <span>9:41</span>
        <div className="w-12 h-2.5 rounded-full bg-slate-900/90" />
        <span>5G</span>
      </div>

      {renderContent()}

      {/* Interactive Hotspot Layer */}
      {connections.map((conn) => {
        const isSelected = selectedConnectionId === conn.id;
        return (
          <button
            key={conn.id}
            type="button"
            aria-label={`Trigger ${conn.elementLabel}`}
            onClick={(e) => {
              e.stopPropagation();
              if (allowPlacePin && onPlacePin) {
                const parentRect = e.currentTarget.offsetParent?.getBoundingClientRect();
                if (parentRect) {
                  const xPercent = Math.round(((e.clientX - parentRect.left) / parentRect.width) * 100);
                  const yPercent = Math.round(((e.clientY - parentRect.top) / parentRect.height) * 100);
                  onPlacePin(xPercent, yPercent);
                }
                return;
              }
              if (interactive && onHotspotTrigger) {
                const parentRect = e.currentTarget.offsetParent?.getBoundingClientRect();
                const xPercent = parentRect
                  ? Math.round(((e.clientX - parentRect.left) / parentRect.width) * 100)
                  : Math.round(conn.rect.x + conn.rect.w / 2);
                const yPercent = parentRect
                  ? Math.round(((e.clientY - parentRect.top) / parentRect.height) * 100)
                  : Math.round(conn.rect.y + conn.rect.h / 2);
                onHotspotTrigger(conn, { xPercent, yPercent });
              } else if (onSelectHotspot) {
                onSelectHotspot(conn.id);
              }
            }}
            style={{
              left: `${conn.rect.x}%`,
              top: `${conn.rect.y}%`,
              width: `${conn.rect.w}%`,
              height: `${conn.rect.h}%`,
            }}
            className={`absolute rounded-md transition-all z-20 ${
              showHotspots || flashHotspots
                ? isSelected
                  ? 'border-2 border-blue-600 bg-blue-500/20 shadow-xs'
                  : flashHotspots
                  ? 'border-2 border-blue-500 bg-blue-500/25 animate-pulse'
                  : 'border border-blue-500/75 bg-blue-500/12 hover:bg-blue-500/20'
                : interactive
                ? 'bg-transparent hover:bg-blue-500/5 cursor-pointer'
                : 'border border-transparent hover:border-blue-400/70'
            }`}
          />
        );
      })}

      {/* Usability Click Heatmap Dots */}
      {clickMarkers.map((click) => (
        <div
          key={click.id}
          title={`${click.hitHotspot ? 'Hit: ' + (click.hotspotLabel || 'Hotspot') : 'Misclick'} at ${Math.round(
            click.elapsedMs / 100
          ) / 10}s`}
          style={{ left: `${click.xPercent}%`, top: `${click.yPercent}%` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm z-30 pointer-events-none ${
            click.hitHotspot ? 'bg-emerald-600/85' : 'bg-rose-600/90'
          }`}
        />
      ))}

      {/* Stakeholder Feedback Pins */}
      {feedbackPins.map((pin, idx) => {
        const isSelected = selectedPinId === pin.id;
        return (
          <button
            key={pin.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPin?.(pin.id);
            }}
            style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full rounded-bl-none flex items-center justify-center text-[10px] font-mono font-bold shadow-md border-2 transition-transform z-30 ${
              pin.status === 'resolved'
                ? 'bg-emerald-600 border-white text-white'
                : pin.severity === 'blocker'
                ? 'bg-rose-600 border-white text-white'
                : pin.severity === 'friction'
                ? 'bg-amber-600 border-white text-white'
                : 'bg-blue-600 border-white text-white'
            } ${isSelected ? 'scale-125 ring-2 ring-blue-500/50' : 'hover:scale-110'}`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );
};
