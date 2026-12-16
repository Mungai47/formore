"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { brandSlug, categories, featuredBrands, products as initialProducts, type Category, type Product } from "./storefront-data";
import brandLogo from "../images/Logo.png";
import { toast } from "sonner";
import { Pause, Play } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";

type Panel = "cart" | "checkout" | "account" | "tracking" | null;
type SortOrder = "featured" | "price-low" | "price-high" | "rating";
const carouselOptions = { loop: true, align: "start" as const };
const brandCarouselOptions = { loop: true, align: "start" as const, slidesToScroll: 1 };
const homeShowcaseSections = [
  { category: "Phones", eyebrow: "Made to keep you connected", title: "Phones for every day", description: "Find the right fit for calls, photos, work, and everything in between.", slug: "phones" },
  { category: "Laptops", eyebrow: "Ready for every kind of day", title: "Laptops for work and play", description: "Meet your next everyday essential, from focused workdays to after-hours gaming.", slug: "laptops" },
  { category: "Accessories", eyebrow: "The finishing touches", title: "Accessories that make it yours", description: "Small upgrades, clever essentials, and everything that completes your setup.", slug: "accessories" },
];
const svgBrandLogoSlugs = new Set([
  "amd", "apple", "asus", "bose", "dell", "google", "hp", "intel", "jbl", "kyocera",
  "lenovo", "logitech", "nvidia", "oneplus", "oppo", "samsung", "sandisk", "sony",
  "toshiba", "vivo", "xiaomi",
]);
const pngBrandLogoSlugs = new Set([
  "anker", "beats-by-dre", "brother", "canon", "epson", "harman-kardon", "havit",
  "hisense", "infinix", "kingston", "nothing", "oraimo", "poco", "soundcore", "tecno", "tcl",
]);

function Icon({
  name,
  size = 20,
}: {
  name: "search" | "user" | "bag" | "heart" | "arrow" | "close" | "compare" | "filter" | "plus" | "minus" | "check" | "star" | "truck" | "shield" | "headphones" | "menu";
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    heart: <path d="M20.8 8.6c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z" />,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    compare: <><path d="M8 4H4v16h4" /><path d="M16 4h4v16h-4" /><path d="M9 8h6" /><path d="M9 12h6" /><path d="M9 16h6" /></>,
    filter: <><path d="M4 7h16" /><path d="M7 12h10" /><path d="M10 17h4" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
    truck: <><path d="M3 6h11v11H3z" /><path d="M14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    headphones: <><path d="M3 14v-3a9 9 0 0 1 18 0v3" /><path d="M5 14h2v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Zm14 0h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function formatPrice(price: number) {
  return `KSh ${price.toLocaleString("en-KE")}`;
}

function productImageUrl(image: string, options: string) {
  try {
    const url = /^https?:\/\//i.test(image)
      ? new URL(image)
      : new URL(encodeURIComponent(image), "https://images.unsplash.com/");
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.hostname === "images.unsplash.com") {
      new URLSearchParams(options).forEach((value, key) => url.searchParams.set(key, value));
    }
    return url.href;
  } catch {
    return "";
  }
}

function ProductCard({
  product,
  onAdd,
  onQuickView,
  compared,
  onCompare,
  saved,
  onSave,
}: {
  product: Product;
  onAdd: (product: Product) => void;
  onQuickView: (product: Product) => void;
  compared: boolean;
  onCompare: (id: number) => void;
  saved: boolean;
  onSave: (id: number) => void;
}) {
  return (
    <Card className="product-card gap-0 border-0 bg-transparent py-0 shadow-none ring-0">
      <div className="product-image-wrap">
        <Button type="button" variant="ghost" className="product-image" style={{ backgroundImage: `url("${productImageUrl(product.image, "auto=format&fit=crop&w=800&q=85")}")`, backgroundPosition: product.imagePosition ?? "center" }} onClick={() => onQuickView(product)} aria-label={`View ${product.name}`} />
        {(product.badge || product.inStock === false || product.stock === 0) && <Badge variant="outline" className="product-badge">{product.inStock === false || product.stock === 0 ? "Out of stock" : product.badge}</Badge>}
        <Tooltip>
          <TooltipTrigger render={<Button type="button" variant="ghost" size="icon" className={`save-button ${saved ? "is-saved" : ""}`} onClick={() => onSave(product.id)} aria-label={saved ? "Remove from saved items" : "Save item"} />}>
            <Icon name="heart" size={18} />
          </TooltipTrigger>
          <TooltipContent>{saved ? "Remove from saved items" : "Save for later"}</TooltipContent>
        </Tooltip>
        <Button type="button" variant="secondary" className="quick-view" onClick={() => onQuickView(product)}>Quick view</Button>
      </div>
      <CardContent className="product-card-content px-0">
        <div className="product-meta">
          <Badge variant="ghost" className="product-category">{product.category}</Badge>
          <span className="rating"><Icon name="star" size={13} /> {product.rating} <span>({product.reviewCount})</span></span>
        </div>
        <Button type="button" variant="link" className="product-title" onClick={() => onQuickView(product)}>{product.name}</Button>
        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="old-price">{formatPrice(product.oldPrice)}</span>}
        </div>
        <div className="product-actions">
          <Button type="button" variant="outline" className="add-button" onClick={() => onAdd(product)} disabled={product.inStock === false || product.stock === 0}>{product.inStock === false || product.stock === 0 ? "Out of stock" : "Add to bag"} {product.inStock === false || product.stock === 0 ? null : <Icon name="plus" size={15} />}</Button>
          <Checkbox className="compare-toggle" checked={compared} onCheckedChange={() => onCompare(product.id)} aria-label={`Compare ${product.name}`} />
        </div>
      </CardContent>
    </Card>
  );
}

function ProductDetails({
  product,
  catalog,
  onClose,
  onAdd,
  onQuickView,
}: {
  product: Product;
  catalog: Product[];
  onClose: () => void;
  onAdd: (product: Product) => void;
  onQuickView: (product: Product) => void;
}) {
  const related = catalog.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="detail-modal max-w-none gap-0 rounded-none p-0" showCloseButton={false}>
        <Button type="button" variant="ghost" size="icon" className="modal-close" onClick={onClose} aria-label="Close details"><Icon name="close" /></Button>
        <div className="detail-main">
          <div className="detail-image" style={{ backgroundImage: `url("${productImageUrl(product.image, "auto=format&fit=crop&w=1200&q=90")}")` }} />
          <div className="detail-copy">
            <span className="eyebrow">{product.category} / {product.brand}</span>
            <DialogTitle>{product.name}</DialogTitle>
            <div className="detail-rating"><span className="stars">★★★★★</span> {product.rating} <a href="#reviews">{product.reviewCount} reviews</a></div>
            <p className="detail-price">{formatPrice(product.price)} {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</p>
            <p className="detail-description">{product.description}</p>
            <ul className="spec-list">{product.specs.map((spec) => <li key={spec}><Icon name="check" size={16} />{spec}</li>)}</ul>
            <Button type="button" className="button button-primary detail-add" onClick={() => onAdd(product)} disabled={product.stock === 0}>{product.stock === 0 ? "Out of stock" : "Add to bag"} <Icon name="bag" size={18} /></Button>
            <p className="delivery-note"><Icon name="truck" size={17} /> Free delivery on orders over KSh 10,000</p>
          </div>
        </div>
        <div className="review-section" id="reviews">
          <div><span className="eyebrow">Real people, real opinions</span><h3>Loved by our customers</h3></div>
          <div className="review-quote"><span className="stars">★★★★★</span><p>“A great upgrade. Everything arrived quickly and the team helped me choose exactly what I needed.”</p><span>— Wanjiku M. · Verified buyer</span></div>
        </div>
        {related.length > 0 && <div className="related-row"><h3>You might also like</h3><div>{related.map((item) => <Button type="button" variant="ghost" key={item.id} className="related-product" onClick={() => onQuickView(item)}><span style={{ backgroundImage: `url("${productImageUrl(item.image, "auto=format&fit=crop&w=320&q=70")}")` }} /><b>{item.name}</b><small>{formatPrice(item.price)}</small></Button>)}</div></div>}
      </DialogContent>
    </Dialog>
  );
}

function ComparisonModal({ items, onClose, onRemove, onAdd }: { items: Product[]; onClose: () => void; onRemove: (id: number) => void; onAdd: (product: Product) => void }) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="compare-modal max-w-none gap-0 rounded-none" showCloseButton={false}>
        <Button type="button" variant="ghost" size="icon" className="modal-close" onClick={onClose} aria-label="Close comparison"><Icon name="close" /></Button>
        <span className="eyebrow">Side by side</span><DialogTitle>Compare products</DialogTitle>
        <div className="compare-table" style={{ gridTemplateColumns: `120px repeat(${items.length}, minmax(125px, 1fr))` }}>
          <div className="compare-label">Product</div>
          {items.map((item) => <div className="compare-product-head" key={item.id}><span className="compare-photo" style={{ backgroundImage: `url("${productImageUrl(item.image, "auto=format&fit=crop&w=500&q=75")}")` }} /><b>{item.name}</b><Button type="button" variant="link" size="sm" onClick={() => onRemove(item.id)}>Remove</Button></div>)}
          <div className="compare-label">Price</div>{items.map((item) => <div key={item.id} className="compare-value"><b>{formatPrice(item.price)}</b></div>)}
          <div className="compare-label">Rating</div>{items.map((item) => <div key={item.id} className="compare-value"><span className="stars">★★★★★</span> {item.rating} ({item.reviewCount})</div>)}
          <div className="compare-label">Category</div>{items.map((item) => <div key={item.id} className="compare-value">{item.category}</div>)}
          {Array.from({ length: Math.max(...items.map((item) => item.specs.length)) }, (_, index) => <Fragment key={index}><div className="compare-label">Feature {index + 1}</div>{items.map((item) => <div key={item.id} className="compare-value">{item.specs[index] ?? "—"}</div>)}</Fragment>)}
          <div className="compare-label" />
          {items.map((item) => <div key={item.id} className="compare-value"><Button type="button" className="button button-primary" onClick={() => onAdd(item)}>Add to bag</Button></div>)}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Drawer({
  panel,
  onClose,
  catalog,
  cart,
  onQuantity,
  onCheckout,
  onPlaceOrder,
  orderPlaced,
  onOpenTracking,
}: {
  panel: Panel;
  onClose: () => void;
  catalog: Product[];
  cart: Record<number, number>;
  onQuantity: (id: number, amount: number) => void;
  onCheckout: () => void;
  onPlaceOrder: (event: FormEvent<HTMLFormElement>) => void;
  orderPlaced: string;
  onOpenTracking: () => void;
}) {
  const [accountMessage, setAccountMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [trackingFound, setTrackingFound] = useState(false);
  const cartItems = catalog.filter((product) => cart[product.id]);
  const total = cartItems.reduce((sum, product) => sum + product.price * cart[product.id], 0);
  const titles = { cart: "Your bag", checkout: "Checkout", account: "Welcome back", tracking: "Track your order" };
  return (
    <Sheet open={panel !== null} onOpenChange={(open) => { if (!open) { setTrackingFound(false); onClose(); } }}>
      <SheetContent side="right" className="drawer gap-0" showCloseButton={false}>
        <SheetHeader className="drawer-heading">
          <div><span className="eyebrow">Foremore tech</span><SheetTitle>{panel ? titles[panel] : ""}</SheetTitle></div>
          <SheetClose render={<Button type="button" variant="ghost" size="icon" className="modal-close" aria-label="Close" />}><Icon name="close" /></SheetClose>
        </SheetHeader>
        {panel === "cart" && <div className="cart-content">
          {cartItems.length === 0 ? <div className="empty-cart"><span className="empty-cart-icon"><Icon name="bag" size={28} /></span><h3>Your bag is taking a breather</h3><p>Find something brilliant for your setup.</p><Button type="button" className="button button-primary" onClick={onClose}>Explore products</Button></div> : <>
            <div className="cart-items">{cartItems.map((item) => <div className="cart-item" key={item.id}><div className="cart-item-image" style={{ backgroundImage: `url("${productImageUrl(item.image, "auto=format&fit=crop&w=280&q=70")}")` }} /><div className="cart-item-info"><b>{item.name}</b><span>{formatPrice(item.price)}</span><div className="quantity"><Button type="button" variant="ghost" size="icon-xs" aria-label="Decrease quantity" onClick={() => onQuantity(item.id, -1)}><Icon name="minus" size={13} /></Button><span>{cart[item.id]}</span><Button type="button" variant="ghost" size="icon-xs" aria-label="Increase quantity" onClick={() => onQuantity(item.id, 1)}><Icon name="plus" size={13} /></Button></div></div><Button type="button" variant="ghost" size="icon-xs" className="remove-item" onClick={() => onQuantity(item.id, -cart[item.id])} aria-label={`Remove ${item.name}`}><Icon name="close" size={15} /></Button></div>)}</div>
            <div className="cart-summary"><Separator /><div><span>Subtotal</span><b>{formatPrice(total)}</b></div><p>Delivery and taxes calculated at checkout.</p><Button type="button" className="button button-primary full-button" onClick={onCheckout}>Continue to checkout <Icon name="arrow" size={17} /></Button><Button type="button" variant="link" className="text-button" onClick={onClose}>Keep browsing</Button></div>
          </>}
        </div>}
        {panel === "checkout" && <div className="checkout-content">
          {orderPlaced ? <div className="order-success"><span className="success-mark"><Icon name="check" size={26} /></span><Badge variant="secondary">Order confirmed</Badge><h3>Thank you for shopping with us.</h3><p>Your demo order <b>{orderPlaced}</b> is ready. We’ve sent the order summary to your email.</p><Button type="button" className="button button-primary" onClick={onOpenTracking}>Track this order <Icon name="arrow" size={17} /></Button></div> : <>
            {cartItems.map((item) => <div className="checkout-line" key={item.id}><span>{item.name} × {cart[item.id]}</span><b>{formatPrice(item.price * cart[item.id])}</b></div>)}
            <Separator />
            <div className="checkout-total"><span>Total</span><b>{formatPrice(total)}</b></div>
            <form className="drawer-form" onSubmit={onPlaceOrder}>
              <Label>Full name<Input required name="name" placeholder="Your name" autoComplete="name" /></Label>
              <Label>Email address<Input required type="email" name="email" placeholder="you@example.com" autoComplete="email" /></Label>
              <Label>Delivery address<Input required name="address" placeholder="Street address, city" autoComplete="street-address" /></Label>
              <Label>Payment method</Label>
              <RadioGroup className="payment-options" name="payment" value={paymentMethod} onValueChange={(value) => setPaymentMethod(value ?? "card")}>
                <div className="payment-option"><RadioGroupItem id="payment-card" value="card" /><Label htmlFor="payment-card">Credit / debit card (demo)</Label></div>
                <div className="payment-option"><RadioGroupItem id="payment-mobile" value="mobile" /><Label htmlFor="payment-mobile">Mobile money (demo)</Label></div>
                <div className="payment-option"><RadioGroupItem id="payment-pickup" value="pickup" /><Label htmlFor="payment-pickup">Pay on collection</Label></div>
              </RadioGroup>
              <Alert className="demo-note"><AlertDescription>Demo checkout — no payment will be collected.</AlertDescription></Alert>
              <Button type="submit" className="button button-primary full-button">Place demo order <Icon name="arrow" size={17} /></Button>
            </form>
          </>}
        </div>}
        {panel === "account" && <div className="drawer-form account-content"><p>Sign in to see your orders, save your favourites, and make checkout a little quicker.</p><form onSubmit={(event) => { event.preventDefault(); setAccountMessage("Customer sign-in isn’t connected in this preview yet."); }}><Label>Email address<Input required type="email" placeholder="you@example.com" autoComplete="email" /></Label><Label>Password<Input required type="password" placeholder="At least 8 characters" autoComplete="current-password" /></Label><Button type="submit" className="button button-primary full-button">Sign in</Button></form>{accountMessage && <Alert className="account-message"><AlertDescription>{accountMessage}</AlertDescription></Alert>}<Alert className="demo-note"><AlertDescription>Account sign-in is a preview and isn’t connected to a customer database yet.</AlertDescription></Alert><Button type="button" variant="link" className="text-button" onClick={onOpenTracking}>Looking for an order? Track it here</Button></div>}
        {panel === "tracking" && <div className="drawer-form account-content"><p>Enter the order number from your confirmation to view a sample order status.</p><form onSubmit={(event) => { event.preventDefault(); setTrackingFound(true); }}><Label>Order number<Input required placeholder="e.g. FM-24081" /></Label><Label>Email address<Input required type="email" placeholder="you@example.com" /></Label><Button type="submit" className="button button-primary full-button">Find my order <Icon name="search" size={17} /></Button>{trackingFound && <Alert className="tracking-result" role="status"><AlertDescription>Order found · Preparing for dispatch <span>Estimated delivery: 2–4 business days</span></AlertDescription></Alert>}</form><Alert className="demo-note"><AlertDescription>Order tracking is a preview. Live tracking will be available when connected to your store.</AlertDescription></Alert></div>}
      </SheetContent>
    </Sheet>
  );
}

function ProductCarousel({
  items,
  layout,
  label,
}: {
  items: Product[];
  layout: "home" | "category";
  label: string;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!api) return;
    const updateSlide = () => setCurrentSlide(api.selectedScrollSnap());
    updateSlide();
    api.on("select", updateSlide);
    api.on("reInit", updateSlide);
    return () => {
      api.off("select", updateSlide);
      api.off("reInit", updateSlide);
    };
  }, [api]);

  useEffect(() => {
    if (!api || items.length < 2 || paused || hovered || focused || prefersReducedMotion) return;
    const timer = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [api, items.length, paused, hovered, focused, prefersReducedMotion]);

  if (items.length === 0) return null;

  return (
    <Carousel
      aria-label={label}
      aria-live="off"
      className={`product-carousel product-carousel-${layout}`}
      opts={carouselOptions}
      setApi={setApi}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
    >
      <CarouselContent>
        {items.map((product, index) => (
          <CarouselItem
            key={product.id}
            className="product-carousel-item"
            aria-label={`Slide ${index + 1} of ${items.length}: ${product.name}`}
          >
            <div className="product-carousel-slide">
              <div
                className="product-carousel-image"
                role="img"
                aria-label={product.name}
                style={{
                  backgroundImage: `url("${productImageUrl(product.image, "auto=format&fit=crop&w=1400&q=85")}")`,
                  backgroundPosition: product.imagePosition ?? "center",
                }}
              />
              <div className="product-carousel-shade" />
              <Badge variant="secondary" className="product-carousel-badge">{product.category}</Badge>
              <div className="product-carousel-details">
                <span>{layout === "home" ? "Featured pick" : `${product.category} highlight`}</span>
                <strong>{product.name}</strong>
                <b>{formatPrice(product.price)}</b>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="product-carousel-control" aria-label="Previous product" />
      <CarouselNext className="product-carousel-control" aria-label="Next product" />
      <div className="product-carousel-indicators" role="group" aria-label="Choose a product slide">
        {items.map((product, index) => (
          <Button
            key={product.id}
            type="button"
            variant="ghost"
            size="icon-xs"
            className={`product-carousel-indicator ${currentSlide === index ? "is-current" : ""}`}
            aria-label={`Show ${product.name}`}
            aria-pressed={currentSlide === index}
            onClick={() => api?.scrollTo(index)}
          >
            <span />
          </Button>
        ))}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="product-carousel-autoplay"
        aria-label={prefersReducedMotion ? "Automatic slide rotation disabled by motion preference" : paused ? "Resume automatic slide rotation" : "Pause automatic slide rotation"}
        aria-pressed={paused}
        disabled={prefersReducedMotion}
        onClick={() => setPaused((value) => !value)}
      >
        {paused || prefersReducedMotion ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </Button>
    </Carousel>
  );
}

function FeaturedBrands() {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!api || paused || hovered || focused || prefersReducedMotion) return;
    const timer = window.setInterval(() => api.scrollNext(), 3000);
    return () => window.clearInterval(timer);
  }, [api, focused, hovered, paused, prefersReducedMotion]);

  return (
    <section className="featured-brands" aria-labelledby="featured-brands-title">
      <Carousel
        aria-label="Featured brand logos"
        aria-live="off"
        className="featured-brands-carousel"
        opts={brandCarouselOptions}
        setApi={setApi}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={() => setFocused(false)}
      >
        <div className="featured-brands-header">
          <div>
            <span className="eyebrow">Good tech, trusted names</span>
            <h2 className="featured-brands-title" id="featured-brands-title">Featured Brands</h2>
          </div>
          <div className="featured-brands-controls">
            <CarouselPrevious className="featured-brands-arrow" aria-label="Previous brands" />
            <CarouselNext className="featured-brands-arrow" aria-label="Next brands" />
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="featured-brands-pause"
              aria-label={prefersReducedMotion ? "Automatic brand rotation disabled by motion preference" : paused ? "Resume automatic brand rotation" : "Pause automatic brand rotation"}
              aria-pressed={paused}
              disabled={prefersReducedMotion}
              onClick={() => setPaused((value) => !value)}
            >
              {paused || prefersReducedMotion ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </Button>
          </div>
        </div>
        <CarouselContent className="featured-brands-track">
          {featuredBrands.map((brand) => (
            <CarouselItem key={brand} className="featured-brand-slide" aria-label={`${brand} logo`}>
              <Link href={`/brand/${brandSlug(brand)}`} className="featured-brand-card">
                <span className="featured-brand-logo-frame">
                  {svgBrandLogoSlugs.has(brandSlug(brand)) ? (
                    <Image src={`/images/brands/${brandSlug(brand)}.svg`} alt={`${brand} logo`} width={100} height={48} className="featured-brand-logo" />
                  ) : pngBrandLogoSlugs.has(brandSlug(brand)) ? (
                    <Image
                      src={`/images/brands/${brandSlug(brand).replace("beats-by-dre", "beats").replace("epson", "eps").replace("harman-kardon", "harman").replace("poco", "poco")}.png`}
                      alt={`${brand} logo`}
                      width={100}
                      height={48}
                      className="featured-brand-logo"
                    />
                  ) : (
                    <span className="featured-brand-monogram" aria-hidden="true">{brand.slice(0, 2).toUpperCase()}</span>
                  )}
                </span>
                <span className="featured-brand-name">{brand}</span>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}

export default function Storefront({ category, brand }: { category?: Category; brand?: string }) {
  const [catalog, setCatalog] = useState<Product[]>(initialProducts);
  const [catalogUnavailable, setCatalogUnavailable] = useState(false);
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [brandFilterState, setBrandFilterState] = useState({ pageBrand: brand, value: brand ?? "All brands" });
  const brandFilter = brandFilterState.pageBrand === brand ? brandFilterState.value : brand ?? "All brands";
  const [priceLimit, setPriceLimit] = useState(300000);
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [saved, setSaved] = useState<number[]>([]);
  const [compared, setCompared] = useState<number[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [orderPlaced, setOrderPlaced] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const listRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/products", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("The catalog response is invalid.");
        setCatalog(data as Product[]);
        setCatalogUnavailable(false);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Could not load the live product catalog.", error);
        setCatalogUnavailable(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (panel || selectedProduct || showCompare) toast.dismiss();
  }, [panel, selectedProduct, showCompare]);

  const updateBrandFilter = (value: string) => setBrandFilterState({ pageBrand: brand, value });

  const brandOptions = useMemo(() => Array.from(new Set(catalog.filter((item) => !category || item.category === category).map((item) => item.brand))).sort(), [catalog, category]);
  const heroProducts = useMemo(
    () => brand ? catalog.filter((item) => item.brand === brand) : category ? catalog.filter((item) => item.category === category) : catalog.filter((item) => item.featured).slice(0, 6),
    [brand, catalog, category],
  );
  const visibleProducts = useMemo(() => {
    const filtered = catalog.filter((item) => {
      const matchesCategory = !category || item.category === category;
      const matchesPageBrand = !brand || item.brand === brand;
      const matchesSearch = `${item.name} ${item.category} ${item.brand} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase());
      const matchesBrand = brandFilter === "All brands" || item.brand === brandFilter;
      return matchesCategory && matchesPageBrand && matchesSearch && matchesBrand && item.price <= priceLimit && (category || brand || query || brandFilter !== "All brands" || priceLimit !== 300000 ? true : item.featured);
    });
    const sorted = filtered.sort((a, b) => sortOrder === "price-low" ? a.price - b.price : sortOrder === "price-high" ? b.price - a.price : sortOrder === "rating" ? b.rating - a.rating : Number(b.featured) - Number(a.featured));
    const defaultHomeListing = !category && !brand && !query.trim() && brandFilter === "All brands" && priceLimit === 300000;
    return defaultHomeListing ? sorted.slice(0, 4) : sorted;
  }, [brand, brandFilter, catalog, category, priceLimit, query, sortOrder]);

  const addToCart = (product: Product) => {
    if (product.inStock === false || product.stock === 0) {
      toast.error(`${product.name} is currently out of stock`);
      return;
    }
    if (product.stock !== undefined && (cart[product.id] ?? 0) >= product.stock) {
      toast.info(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available`);
      return;
    }
    setCart((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + 1 }));
    toast.success(`${product.name} added to your bag`, {
      action: { label: "View bag", onClick: () => setPanel("cart") },
    });
  };

  const changeQuantity = (id: number, amount: number) => setCart((current) => {
    const next = { ...current };
    const quantity = (next[id] ?? 0) + amount;
    if (quantity <= 0) delete next[id];
    else next[id] = quantity;
    return next;
  });

  const toggleCompare = (id: number) => setCompared((current) => {
    if (current.includes(id)) return current.filter((value) => value !== id);
    if (current.length >= 4) {
      toast.info("Compare up to four products at a time");
      return current;
    }
    return [...current, id];
  });

  const handleCheckout = () => {
    setOrderPlaced("");
    setPanel("checkout");
  };

  const placeOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const orderNumber = `FM-${Math.floor(10000 + Math.random() * 90000)}`;
    setOrderPlaced(orderNumber);
    setCart({});
  };

  const focusProducts = () => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const compareProducts = catalog.filter((item) => compared.includes(item.id));
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const categoryDetails = categories.find((item) => item.name === category);
  const homeShowcases = homeShowcaseSections.map((showcase) => ({
    ...showcase,
    products: catalog.filter((product) => product.category === showcase.category).slice(0, 8),
  }));

  return (
    <>
      <div className="announcement" role="region" aria-label="Store announcements">
        <div className="announcement-track">
          <div className="announcement-content">
            <span>Good tech. Better days.</span>
            <span>Free delivery on orders over KSh 10,000 <span className="announcement-divider">·</span> Need a hand? <Button type="button" variant="link" onClick={() => setPanel("account")}>We’re here for you</Button></span>
          </div>
          <div className="announcement-content" aria-hidden="true">
            <span>Good tech. Better days.</span>
            <span>Free delivery on orders over KSh 10,000 <span className="announcement-divider">·</span> Need a hand?</span>
          </div>
        </div>
      </div>
      <header className="site-header">
        <div className="header-main">
          <Link className="brand" href="/" aria-label="Foremore tech home">
            <Image src={brandLogo} alt="" width={181} height={46} priority />
          </Link>
          <form className="search-bar" role="search" onSubmit={(event) => { event.preventDefault(); focusProducts(); }}>
            <InputGroup className="header-search-group">
              <InputGroupAddon align="inline-start" className="header-search-icon"><Icon name="search" size={19} /></InputGroupAddon>
              <InputGroupInput className="header-search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, brands, and more..." aria-label="Search products" />
              <InputGroupAddon align="inline-end" className="header-search-action"><InputGroupButton type="submit" className="search-submit">Search <Icon name="arrow" size={15} /></InputGroupButton></InputGroupAddon>
            </InputGroup>
          </form>
          <div className="header-actions">
            <ThemeToggle />
            <Button type="button" variant="ghost" className="header-action" onClick={() => setPanel("account")}><Icon name="user" /><span>Account</span></Button>
            <Button type="button" variant="ghost" className="header-action" onClick={() => setPanel("tracking")}><Icon name="truck" /><span>Track order</span></Button>
            <Button type="button" variant="ghost" className="header-action bag-action" onClick={() => setPanel("cart")}><span className="bag-icon"><Icon name="bag" /><i>{cartCount}</i></span><span>Bag</span></Button>
          </div>
          <Button type="button" variant="ghost" className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Icon name="menu" /></Button>
        </div>
        <nav className={`category-nav ${menuOpen ? "menu-open" : ""}`} aria-label="Product categories">
          <Link className={!category && !brand ? "nav-active" : ""} href="/">Discover</Link>
          {categories.map((item) => <Link className={category === item.name ? "nav-active" : ""} key={item.slug} href={`/category/${item.slug}`}>{item.name}</Link>)}
          <Button type="button" variant="ghost" className="mobile-account-link" onClick={() => { setPanel("account"); setMenuOpen(false); }}><Icon name="user" size={15} /> My account</Button>
          <Button type="button" variant="link" onClick={() => { setPanel("tracking"); setMenuOpen(false); }}>Order tracking <Icon name="arrow" size={15} /></Button>
        </nav>
      </header>

      <main className={category ? undefined : "home-main"}>
        {catalogUnavailable && <div className="catalog-status" role="status">Live stock is unavailable. Showing the preview catalog until PostgreSQL is configured.</div>}
        {!category && !brand && <section className="hero hero-fullbleed">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> Your next favourite thing</span>
            <h1>Better tech.<br /><em>Better every day.</em></h1>
            <p>Thoughtful picks for the way you work, play, and make things happen. Good advice, great gear, no guesswork.</p>
            <Button type="button" variant="default" size="lg" className="button button-primary hero-cta" onClick={focusProducts}>
              <span>Find your next upgrade</span>
              <span className="hero-cta-icon"><Icon name="arrow" size={17} /></span>
            </Button>
            <div className="hero-trust"><span><Icon name="check" size={15} /> Carefully chosen</span><span><Icon name="check" size={15} /> Here when you need us</span></div>
          </div>
          <ProductCarousel items={heroProducts} layout="home" label="Featured products" />
          <div className="hero-sticker"><span>THE WORK<br />ANYWHERE<br />EDIT</span><b>✳</b></div>
          <div className="hero-counter"><b>01</b><span>—</span><span>Fresh finds for your setup</span></div>
        </section>}

        {category && categoryDetails && <section className="category-hero">
          <ProductCarousel items={heroProducts} layout="category" label={`${category} products`} />
          <div className="category-hero-copy">
            <Badge variant="secondary" className="category-hero-badge">{category} collection</Badge>
            <h1>Find your next favourite.</h1>
            <p>{categoryDetails.note}. Thoughtfully selected {category.toLowerCase()} gear for your everyday.</p>
            <Button type="button" variant="default" size="lg" className="button button-primary hero-cta category-hero-cta" onClick={focusProducts}>
              <span>Shop {category}</span>
              <span className="hero-cta-icon"><Icon name="arrow" size={17} /></span>
            </Button>
          </div>
        </section>}

        {brand && <section className="category-hero brand-hero">
          <ProductCarousel items={heroProducts} layout="category" label={`${brand} products`} />
          <div className="category-hero-copy">
            <Badge variant="secondary" className="category-hero-badge">Official brand collection</Badge>
            <h1>{brand}</h1>
            <p>Explore thoughtfully selected {brand} technology for work, play, and everyday life.</p>
            <Button type="button" variant="default" size="lg" className="button button-primary hero-cta category-hero-cta" onClick={focusProducts}>
              <span>Shop {brand}</span>
              <span className="hero-cta-icon"><Icon name="arrow" size={17} /></span>
            </Button>
          </div>
        </section>}

        {!category && !brand && homeShowcases.map((showcase) => (
          <section className="category-showcase" key={showcase.category} aria-labelledby={`${showcase.slug}-showcase-title`}>
            <div className="section-heading category-showcase-heading">
              <div>
                <span className="eyebrow">{showcase.eyebrow}</span>
                <h2 id={`${showcase.slug}-showcase-title`}>{showcase.title}</h2>
                <p>{showcase.description}</p>
              </div>
              <Link href={`/category/${showcase.slug}`} className="underlined-link">Shop all {showcase.category.toLowerCase()} <Icon name="arrow" size={16} /></Link>
            </div>
            <div className="product-grid category-showcase-grid">
              {showcase.products.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} onQuickView={setSelectedProduct} compared={compared.includes(product.id)} onCompare={toggleCompare} saved={saved.includes(product.id)} onSave={(id) => setSaved((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])} />)}
            </div>
          </section>
        ))}

        {!category && !brand && <section className="category-section">
          <div className="section-heading"><div><span className="eyebrow">A good place to start</span><h2>Shop by category</h2></div><Link href="/category/desktop" className="underlined-link">Explore everything <Icon name="arrow" size={16} /></Link></div>
          <div className="category-grid">{categories.map((item, index) => <Link key={item.slug} href={`/category/${item.slug}`} className={`category-tile tile-${index + 1}`}><span className="category-symbol">{item.icon}</span><span><b>{item.name}</b><small>{item.note}</small></span><Icon name="arrow" size={17} /></Link>)}</div>
        </section>}

        {!category && !brand && <section className="promo-strip">
          <div className="promo-copy"><span className="eyebrow">A little more for less</span><h2>Make room for<br />a better setup.</h2><p>Save up to KSh 15,000 on selected favourites.</p><Button type="button" variant="link" className="promo-link" onClick={focusProducts}>Shop the offer <Icon name="arrow" size={16} /></Button></div>
          <div className="promo-art" role="img" aria-label="Laptop and accessories offer" />
          <div className="promo-tag">THE<br />SETUP<br />SALE <span>✳</span></div>
        </section>}

        <section className="collection-section" ref={listRef}>
          <div className="section-heading collection-heading"><div><span className="eyebrow">{brand ? `${brand} collection` : category ? `Made for your ${category.toLowerCase()}` : "The good stuff"}</span><h2>{brand ? brand : category ? category : query ? "Search results" : "Trending right now"}</h2><p>{brand ? `Products from ${brand}` : category ? categoryDetails?.note : "A few customer favourites worth a closer look."}</p></div>
            <Button type="button" variant="outline" className="filter-button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><Icon name="filter" size={17} /> Filters <span className="filter-count">{(brandFilter !== "All brands" ? 1 : 0) + (priceLimit < 300000 ? 1 : 0)}</span></Button>
          </div>
          <div className="collection-toolbar">
            <span>{visibleProducts.length} {visibleProducts.length === 1 ? "find" : "finds"} to explore</span>
            <div className="toolbar-controls">
              <div className="toolbar-control"><Label htmlFor="brand-filter">Brand</Label><Select value={brandFilter} onValueChange={(value) => updateBrandFilter(value ?? "All brands")}><SelectTrigger id="brand-filter" size="sm" aria-label="Filter by brand"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All brands">All brands</SelectItem>{brandOptions.map((brand) => <SelectItem key={brand} value={brand}>{brand}</SelectItem>)}</SelectContent></Select></div>
              <div className="toolbar-control"><Label htmlFor="sort-products">Sort by</Label><Select value={sortOrder} onValueChange={(value) => { if (value) setSortOrder(value as SortOrder); }}><SelectTrigger id="sort-products" size="sm" aria-label="Sort products"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="featured">Featured</SelectItem><SelectItem value="price-low">Price: low to high</SelectItem><SelectItem value="price-high">Price: high to low</SelectItem><SelectItem value="rating">Top rated</SelectItem></SelectContent></Select></div>
            </div>
          </div>
          {filtersOpen && <div className="advanced-filters"><div><b>Price range</b><span>Up to {formatPrice(priceLimit)}</span><Slider min={5000} max={300000} step={5000} value={[priceLimit]} onValueChange={(value) => setPriceLimit(typeof value === "number" ? value : value[0] ?? 5000)} aria-label="Maximum price" /></div><Button type="button" variant="link" onClick={() => { updateBrandFilter("All brands"); setPriceLimit(300000); setSortOrder("featured"); }}>Clear all filters</Button></div>}
          {visibleProducts.length > 0 ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} onQuickView={setSelectedProduct} compared={compared.includes(product.id)} onCompare={toggleCompare} saved={saved.includes(product.id)} onSave={(id) => setSaved((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])} />)}</div> : <div className="no-results"><span className="empty-cart-icon"><Icon name="search" size={25} /></span><h3>No products found just yet</h3><p>Try a different search or clear your filters.</p><Button type="button" variant="outline" className="button button-outline" onClick={() => { setQuery(""); updateBrandFilter("All brands"); setPriceLimit(300000); }}>Clear search & filters</Button></div>}
          <div className="collection-footnote"><span>Good things take time to pick.</span><Link href="/category/accessories">Keep exploring <Icon name="arrow" size={15} /></Link></div>
        </section>

        {!category && !brand && <section className="recommendation-banner"><div className="recommendation-copy"><span className="eyebrow">Not sure where to start?</span><h2>Good advice.<br /><em>Zero pressure.</em></h2><p>Tell us what you need and we’ll help you find the right fit. No jargon, just genuinely helpful humans.</p><Button type="button" variant="outline" className="button button-outline" onClick={() => setPanel("account")}>Talk to our team <Icon name="arrow" size={17} /></Button></div><div className="recommendation-image" role="img" aria-label="A welcoming workspace with helpful technology" /><div className="recommendation-note">A LITTLE HELP<br />GOES A LONG WAY</div></section>}

        <FeaturedBrands />

        <section className="service-row">
          <div><span className="service-icon"><Icon name="truck" size={20} /></span><span><b>Delivery, made easy</b><small>Free delivery over KSh 10,000</small></span></div>
          <div><span className="service-icon"><Icon name="shield" size={20} /></span><span><b>Good gear, guaranteed</b><small>Genuine products, always</small></span></div>
          <div><span className="service-icon"><Icon name="headphones" size={20} /></span><span><b>Real humans, real help</b><small>Here before and after checkout</small></span></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand"><Link className="brand" href="/" aria-label="Foremore Tech home"><Image src={brandLogo} alt="" width={181} height={46} /></Link><p>Good tech for the everyday.<br />Thoughtfully picked, always.</p></div>
          <div className="footer-links"><div><b>Find your thing</b>{categories.map((item) => <Link key={item.slug} href={`/category/${item.slug}`}>{item.name}</Link>)}</div><div><b>Here to help</b><Button type="button" variant="link" onClick={() => setPanel("tracking")}>Track an order</Button><Button type="button" variant="link" onClick={() => setPanel("account")}>Your account</Button><Button type="button" variant="link" onClick={() => setPanel("account")}>Contact us</Button></div><div><b>A note from us</b><p>Thoughtful tech, good people, and a little more joy in your everyday.</p></div></div>
        </div>
        <div className="footer-bottom"><span>© 2025 Foremore Tech. Made for everyday.</span><span>Thoughtful tech, always. <b>✳</b></span></div>
      </footer>

      {compared.length > 0 && <div className="compare-tray"><span><Icon name="compare" size={18} /> <b>{compared.length} selected</b> to compare</span><div>{compareProducts.slice(0, 3).map((item) => <span key={item.id} className="tray-product">{item.name}<Button type="button" variant="ghost" size="icon-xs" onClick={() => toggleCompare(item.id)} aria-label={`Remove ${item.name} from comparison`}>×</Button></span>)}{compareProducts.length > 3 && <span>+{compareProducts.length - 3} more</span>}</div><Button type="button" className="button button-primary" disabled={compared.length < 2} onClick={() => setShowCompare(true)}>Compare now <Icon name="arrow" size={16} /></Button><Button type="button" variant="link" className="tray-clear" onClick={() => setCompared([])}>Clear</Button></div>}

      {selectedProduct && <ProductDetails product={selectedProduct} catalog={catalog} onClose={() => setSelectedProduct(null)} onAdd={addToCart} onQuickView={setSelectedProduct} />}
      {showCompare && <ComparisonModal items={compareProducts} onClose={() => setShowCompare(false)} onRemove={toggleCompare} onAdd={addToCart} />}
      <Drawer panel={panel} onClose={() => setPanel(null)} catalog={catalog} cart={cart} onQuantity={changeQuantity} onCheckout={handleCheckout} onPlaceOrder={placeOrder} orderPlaced={orderPlaced} onOpenTracking={() => setPanel("tracking")} />
    </>
  );
}
