import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Heart, ShoppingCart, Star, Store, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Product, Review } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, wishlistIds, refreshCustomerBadges } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Review form
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [prod, rev] = await Promise.all([api.getProduct(id), api.getProductReviews(id)]);
      setProduct(prod);
      setReviews(rev.items);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Loading product...</div>;
  if (!product) return <div className="py-12 text-center text-sm text-rose-600">{error || 'Product not found'}</div>;

  const isWishlisted = wishlistIds.includes(product.id);
  const images = product.images?.length
    ? product.images
    : [{ url: `https://picsum.photos/seed/${product.id}/600/600` }];

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    if (user.role !== 'customer') return setError('Only customer accounts can purchase items.');
    setError('');
    setMessage('');
    try {
      await api.addToCart(product.id, quantity);
      await refreshCustomerBadges();
      setMessage('Added to shopping cart!');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleWishlist = async () => {
    if (!user) return navigate('/login');
    if (user.role !== 'customer') return;
    if (isWishlisted) await api.removeFromWishlist(product.id);
    else await api.addToWishlist(product.id);
    await refreshCustomerBadges();
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmittingReview(true);
    setError('');
    try {
      await api.createReview(product.id, { rating, title, comment });
      setTitle('');
      setComment('');
      await loadData();
      setMessage('Thank you! Your review has been posted.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image gallery */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={images[selectedImage]?.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${
                    selectedImage === idx ? 'border-indigo-600' : 'border-slate-200'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {product.category && (
              <Link
                to={`/products?categoryId=${product.category.id}`}
                className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700"
              >
                {product.category.name}
              </Link>
            )}
            <Link
              to={`/products?vendorId=${product.vendorId}`}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 hover:bg-slate-200"
            >
              <Store className="h-3.5 w-3.5" />
              <span>{product.vendor?.storeName || 'Marketplace Store'}</span>
            </Link>
          </div>

          <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="h-5 w-5 fill-current" />
              <span className="font-bold text-slate-900">
                {product.ratingAvg ? product.ratingAvg.toFixed(1) : 'No ratings yet'}
              </span>
            </div>
            <span className="text-sm text-slate-500">({product.ratingCount} reviews)</span>
          </div>

          <div className="text-3xl font-extrabold text-slate-900">
            ₹{product.price.toLocaleString('en-IN')}
          </div>

          <p className="leading-relaxed text-slate-600">{product.description}</p>

          <div className="text-sm">
            {product.stock > 0 ? (
              <span className="font-semibold text-emerald-600">In Stock ({product.stock} available)</span>
            ) : (
              <span className="font-semibold text-rose-600">Out of Stock</span>
            )}
          </div>

          {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
          {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-lg font-medium text-slate-600 hover:text-slate-900"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="px-3 py-2 text-lg font-medium text-slate-600 hover:text-slate-900"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:bg-slate-300"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Add to Cart</span>
            </button>

            {user?.role === 'customer' && (
              <button
                onClick={handleWishlist}
                className={`rounded-xl border p-3 transition ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
                title="Toggle Wishlist"
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews & Ratings */}
      <section className="grid gap-8 border-t border-slate-200 pt-8 lg:grid-cols-3">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-4xl font-extrabold text-slate-900">
              {product.ratingAvg ? product.ratingAvg.toFixed(1) : '0.0'}
              <span className="text-base font-normal text-slate-400"> / 5</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Based on {product.ratingCount} review(s)</p>
          </div>

          {user?.role === 'customer' && (
            <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">Write a Review</h3>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Review headline"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Share your experience with this product..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No reviews yet. Be the first to review this product!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{rev.customerName || 'Customer'}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {(user?.id === rev.customerId || user?.role === 'admin') && (
                      <button
                        onClick={async () => {
                          await api.deleteReview(rev.id);
                          await loadData();
                          setMessage('Review deleted');
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete review"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {rev.title && <h4 className="mt-2 text-sm font-bold text-slate-900">{rev.title}</h4>}
                {rev.comment && <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
