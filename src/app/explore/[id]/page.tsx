'use client';
import { PlanCard } from '@/components/Plans';


import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { FitForgeApi } from '@/services/api';
import { Star, ChevronRight, Check, AlertCircle, User, RefreshCw, MessageSquare } from 'lucide-react';

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

interface BlueprintDetail {
  _id: string;
  title: string;
  description: string;
  image: string;
  price: number;
  rating: number;
  location: string;
  category: string;
  createdBy: string;
  createdAt: string;
}

export default function BlueprintDetailsPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { data: session } = useSession();

  const [item, setItem] = useState<BlueprintDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [related, setRelated] = useState<BlueprintDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking states
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const fetchDetails = useCallback(async () => {
    try {
      const itemRes = await FitForgeApi.items.getById(id);
      if (itemRes.success && itemRes.data) {
        setItem(itemRes.data);
        
        // Fetch reviews
        const reviewsRes = await FitForgeApi.reviews.getByItem(id);
        if (reviewsRes.success && reviewsRes.data) {
          setReviews(reviewsRes.data);
        }

        // Fetch related items matching category
        const relatedRes = await FitForgeApi.items.getAll({
          category: itemRes.data.category,
          limit: 4
        });
        if (relatedRes.success && relatedRes.data) {
          setRelated(relatedRes.data.filter((r: BlueprintDetail) => r._id !== id));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Blueprint details not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) void Promise.resolve().then(fetchDetails);
  }, [id, fetchDetails]);

  const handleActivatePlan = async () => {
    if (!session) {
      router.push(`/auth/login?callbackUrl=/explore/${id}`);
      return;
    }

    setBookingLoading(true);
    setBookingSuccess('');
    setError('');

    try {
      const res = await FitForgeApi.bookings.create({
        itemId: id
      }, session.accessToken as string);

      if (res.success) {
        setBookingSuccess('Saved to My plans');
        setTimeout(() => {
          router.push('/dashboard/user/saved');
        }, 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to activate plan.');
      setBookingLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      setReviewError('Please login to leave comments.');
      return;
    }

    if (!comment.trim()) {
      setReviewError('Please type review feedback comments.');
      return;
    }

    setReviewLoading(true);
    setReviewError('');
    setReviewSuccess('');

    try {
      const res = await FitForgeApi.reviews.create({
        itemId: id,
        rating,
        comment
      }, session.accessToken as string);

      if (res.success) {
        setReviewSuccess('Your review has been added.');
        setComment('');
        // Reload details and reviews list
        await fetchDetails();
      }
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'You have already reviewed this routine.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <RefreshCw className="mx-auto h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading plan…</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-4 max-w-sm">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h3 className="font-display font-bold text-lg text-foreground">Plan unavailable</h3>
            <p className="text-sm text-muted-foreground">This plan may have been removed.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Cover visual header */}
        <div className="relative border border-border/60 rounded-2xl overflow-hidden shadow-xl min-h-72 sm:min-h-80 flex items-end">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${item.image || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200'})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
          
          <div className="relative p-6 sm:p-8 text-white space-y-3 z-10 w-full flex flex-col sm:flex-row justify-between sm:items-end gap-4">
            <div>
              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-volt text-black uppercase tracking-wider mb-2">
                {item.category}
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">{item.title}</h1>
              <div className="flex items-center gap-4 text-xs text-white/70 mt-1.5">
                <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {item.rating || '0.0'} ({reviews.length} reviews)</span>
                <span>•</span>
                <span>{item.location}</span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col gap-2">
              {bookingSuccess ? (
                <div className="bg-accent-neon/20 border border-accent-neon/40 text-accent font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 animate-pulse">
                  <Check className="h-4 w-4" /> {bookingSuccess}
                </div>
              ) : (
                <button
                  onClick={handleActivatePlan}
                  disabled={bookingLoading}
                  className="px-6 py-3 rounded-xl bg-volt text-black font-bold hover:brightness-95 transition-all shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 text-sm flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {bookingLoading ? 'Saving…' : 'Save plan'} <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 flex items-center gap-2 text-sm text-red-500">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (Details, Previews, Related) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="border border-border/60 rounded-2xl bg-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-foreground">Plan overview</h2>
              <p className="whitespace-pre-wrap leading-7">{item.description}</p>
              
              <dl className="grid grid-cols-2 gap-4 border-t border-border pt-5">
                <div><dt className="text-sm text-muted-foreground">Location</dt><dd className="font-semibold">{item.location}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Price</dt><dd className="font-semibold">{item.price ? '$' + item.price.toFixed(2) : 'Free'}</dd></div>
              </dl>
            </div>
            <div className="rounded-2xl bg-muted p-6">
              <h2 className="text-xl font-bold">Make this plan yours</h2>
              <p className="my-3 text-sm leading-6">Save this plan, then open your copy to edit it or ask the coach for a revision. You can review every suggestion before saving.</p>
              <Link href="/dashboard/user/saved" className="font-bold text-primary">Go to my plans →</Link>
            </div>
          </div>
          {/* Right Column (Reviews & Ratings feedback submission) */}
          <div className="space-y-6">
            {/* Submit review */}
            <div className="border border-border/60 rounded-2xl bg-card p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-1.5">
                <MessageSquare className="h-5 w-5 text-primary" /> Leave a review
              </h3>

              {reviewSuccess && (
                <div className="rounded-xl bg-accent-neon/15 border border-accent-neon/20 p-3 flex items-center gap-2 text-sm text-accent">
                  <Check className="h-4 w-4 shrink-0" />
                  <p>{reviewSuccess}</p>
                </div>
              )}

              {reviewError && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 flex items-center gap-2 text-sm text-red-500">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>{reviewError}</p>
                </div>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Rating selection stars */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Your rating
                  </label>
                  <div className="flex flex-wrap">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        aria-label={star === 1 ? "1 star" : star + " stars"}
                        aria-pressed={rating === star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-2 hover:scale-110 sm:p-2.5 transition-transform cursor-pointer"
                      >
                        <Star 
                          className={`h-6 w-6 ${
                            star <= rating 
                              ? 'fill-amber-500 text-amber-500' 
                              : 'text-muted-foreground/30 hover:text-amber-500/50'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Review
                  </label>
                  <textarea aria-label="Review"
                    required
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What worked well? What would you change?"
                    className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary placeholder-muted-foreground/50 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-volt text-black font-bold hover:brightness-95 transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {reviewLoading ? 'Submitting...' : 'Submit review'}
                </button>
              </form>
            </div>

            {/* Reviews feeds */}
            <div className="border border-border/60 rounded-2xl bg-card p-6 space-y-4 max-h-[400px] overflow-y-auto">
              <h3 className="font-display text-lg font-bold text-foreground">Member reviews</h3>
              
              {reviews.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Be the first to review this plan.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="p-3 border border-border/40 rounded-xl space-y-2 text-xs bg-muted/10">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-1">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-[10px]">
                            {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : <User className="h-3 w-3" />}
                          </div>
                          <span className="font-semibold text-foreground truncate max-w-[100px]">{rev.user?.name || 'Athlete'}</span>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-amber-500 text-amber-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related plans */}
        {related.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-border/40">
            <h2 className="font-display text-xl font-bold text-foreground">Related plans</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map(item => <PlanCard key={item._id} item={item}/>)}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
