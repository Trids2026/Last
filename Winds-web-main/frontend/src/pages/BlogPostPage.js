import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Calendar, User, ArrowLeft, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Default post content
const defaultPost = {
  id: "1",
  title: "From Unemployment to Entrepreneur: Adebayo's Journey",
  excerpt: "After completing our graphics design program, Adebayo started his own design studio.",
  content: `
    <p>Adebayo Oluwaseun joined the WINDS program in 2023, uncertain about his future. At 24, he had been unemployed for two years after completing his secondary education. Like many young Nigerians, he faced the challenge of having no marketable skills in an increasingly competitive job market.</p>
    
    <h2>The Beginning</h2>
    <p>"When I heard about WINDS, I was skeptical at first," Adebayo recalls. "I had tried several skill acquisition programs before, but none of them delivered on their promises. WINDS was different from day one."</p>
    
    <p>Adebayo enrolled in the Graphics Design track, where he learned Adobe Photoshop, Illustrator, and CorelDRAW. But the program went beyond technical skills – he also received training in client communication, project management, and business basics.</p>
    
    <h2>The Transformation</h2>
    <p>Within three months, Adebayo had completed several real-world projects through the program's partnership with local businesses. He built a portfolio that showcased his growing abilities and began to see himself as a professional designer.</p>
    
    <p>"The mentorship was invaluable," he says. "Our instructors didn't just teach us software – they taught us how to think like designers and entrepreneurs."</p>
    
    <h2>Today</h2>
    <p>Eight months after graduation, Adebayo runs his own design studio, "Bayo Creatives," with two other WINDS graduates. They serve clients across Nigeria, creating brand identities, marketing materials, and digital content.</p>
    
    <p>"I went from having no income to earning more than I ever imagined," Adebayo shares. "More importantly, I'm now able to create opportunities for others. That's what empowerment truly means."</p>
  `,
  author: "WINDS Team",
  image_url: "https://images.unsplash.com/photo-1657448740120-001a2345ab81?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHw0fHxhZnJpY2FuJTIwZW50cmVwcmVuZXVyJTIwbW9kZXJufGVufDB8fHx8MTc3NDM4OTM0M3ww&ixlib=rb-4.1.0&q=85",
  category: "impact",
  created_at: new Date().toISOString()
};

export default function BlogPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`${API}/blog/${id}`);
        setPost(response.data);
      } catch (error) {
        console.error('Failed to fetch post:', error);
        setPost(defaultPost);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-3/4 mb-4" />
            <div className="h-96 bg-slate-200 rounded mb-8" />
            <div className="space-y-4">
              <div className="h-4 bg-slate-200 rounded" />
              <div className="h-4 bg-slate-200 rounded" />
              <div className="h-4 bg-slate-200 rounded w-5/6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-20 bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Post Not Found</h1>
          <Link to="/blog" className="text-blue-600 hover:underline">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-slate-50" data-testid="blog-post-page">
      {/* Header */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-8 transition-colors"
            data-testid="back-to-blog"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Stories
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-medium capitalize mb-4">
              {post.category}
            </span>
            
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight mb-6">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-slate-500">
              <span className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {formatDate(post.created_at)}
              </span>
              <span className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {post.author}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Image */}
      <section className="relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <img
              src={post.image_url || defaultPost.image_url}
              alt={post.title}
              className="w-full h-64 sm:h-96 lg:h-[500px] object-cover rounded-3xl shadow-xl"
            />
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12">
            {/* Main Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-9"
            >
              <div 
                className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-p:text-slate-600 prose-a:text-blue-600"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </motion.div>

            {/* Sidebar */}
            <div className="lg:col-span-3">
              <div className="sticky top-28">
                <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                  <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Share2 className="w-5 h-5" />
                    Share This Story
                  </h3>
                  <div className="flex gap-3">
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                      data-testid="share-facebook"
                    >
                      <Facebook className="w-5 h-5" />
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${post.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-white hover:bg-sky-600 transition-colors"
                      data-testid="share-twitter"
                    >
                      <Twitter className="w-5 h-5" />
                    </a>
                    <a
                      href={`https://www.linkedin.com/shareArticle?mini=true&url=${shareUrl}&title=${post.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center text-white hover:bg-blue-800 transition-colors"
                      data-testid="share-linkedin"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            Want to Write Your Own Success Story?
          </h2>
          <p className="text-blue-100 mb-8">
            Join WINDS and start your journey towards empowerment today.
          </p>
          <Link
            to="/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 text-white font-semibold rounded-full hover:bg-amber-600 transition-all"
            data-testid="blog-apply-btn"
          >
            Apply Now
          </Link>
        </div>
      </section>
    </div>
  );
}
