/* Velocart Technical Blogs Hub & Reader */
document.addEventListener('DOMContentLoaded', async () => {
  VC.renderHeader('blogs');
  VC.renderFooter();

  const listWrap = document.getElementById('blogs-list-grid');
  const postWrap = document.getElementById('blog-post-root');

  if (listWrap) {
    try {
      const { blogs } = await VC.api('/api/blogs');
      listWrap.innerHTML = blogs
        .map(
          (b, idx) => `
        <article class="vc-card vc-card-hover overflow-hidden flex flex-col ${idx === 0 ? 'lg:col-span-2 lg:flex-row' : ''} group vc-reveal">
          <a href="/blog-post.html?slug=${encodeURIComponent(b.slug)}" class="block ${idx === 0 ? 'lg:w-1/2 aspect-video lg:aspect-auto' : 'aspect-video'} bg-slate-100 dark:bg-slate-900 overflow-hidden shrink-0">
            <img src="${VC.escapeHtml(b.cover_image)}" alt="${VC.escapeHtml(b.title)}"
              onerror="this.src='/images/blog-edge-ai.jpg'"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </a>
          <div class="p-6 flex flex-col flex-1 justify-center">
            <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
              <span>${VC.escapeHtml(b.category)}</span>
              <span class="text-slate-300 dark:text-slate-600">•</span>
              <span class="text-slate-500 dark:text-slate-400">${VC.escapeHtml(b.read_time)}</span>
              ${idx === 0 ? '<span class="ml-auto px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px]">Featured</span>' : ''}
            </div>
            <h2 class="font-display font-extrabold ${idx === 0 ? 'text-2xl sm:text-3xl' : 'text-xl'} text-slate-900 dark:text-white leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-3">
              <a href="/blog-post.html?slug=${encodeURIComponent(b.slug)}">${VC.escapeHtml(b.title)}</a>
            </h2>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">${VC.escapeHtml(b.excerpt)}</p>
            <div class="flex flex-wrap gap-1.5 mb-5">
              ${(b.tags || []).map((t) => `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">#${VC.escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <p class="font-semibold text-slate-900 dark:text-white">${VC.escapeHtml(b.author_name)}</p>
                <p class="text-slate-400">${VC.escapeHtml(b.published_at)}</p>
              </div>
              <a href="/blog-post.html?slug=${encodeURIComponent(b.slug)}" class="vc-btn-secondary py-2 px-4 text-xs">Read Article →</a>
            </div>
          </div>
        </article>`
        )
        .join('');
      VC.initScrollReveal();
    } catch (err) {
      listWrap.innerHTML = `<p class="text-rose-500 col-span-full text-center py-10">${VC.escapeHtml(err.message)}</p>`;
    }
  }

  if (postWrap) {
    const slug = new URLSearchParams(location.search).get('slug');
    if (!slug) {
      location.href = '/blogs.html';
      return;
    }
    try {
      const { blog: b, related } = await VC.api(`/api/blogs/${encodeURIComponent(slug)}`);

      // SEO Meta + JSON-LD BlogPosting Schema
      document.title = `${b.title} | Velocart Tech Journal`;
      const md = document.querySelector('meta[name="description"]');
      if (md) md.content = b.meta_description;
      const mk = document.querySelector('meta[name="keywords"]');
      if (mk) mk.content = b.meta_keywords;

      const ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: b.title,
        description: b.meta_description,
        image: [new URL(b.cover_image, location.origin).href],
        datePublished: b.published_at,
        author: { '@type': 'Person', name: b.author_name },
        publisher: { '@type': 'Organization', name: 'Velocart' },
      });
      document.head.appendChild(ld);

      postWrap.innerHTML = `
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-2">
          <a href="/" class="hover:text-indigo-600">Home</a>
          <span>/</span>
          <a href="/blogs.html" class="hover:text-indigo-600">Blogs</a>
          <span>/</span>
          <span class="text-slate-900 dark:text-white truncate">${VC.escapeHtml(b.category)}</span>
        </nav>

        <header class="max-w-3xl mx-auto text-center mb-8">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold mb-4">
            <span>${VC.escapeHtml(b.category)}</span>
            <span>•</span>
            <span>${VC.escapeHtml(b.read_time)}</span>
          </div>
          <h1 class="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white mb-4">${VC.escapeHtml(b.title)}</h1>
          <p class="text-base sm:text-lg text-slate-600 dark:text-slate-400">${VC.escapeHtml(b.excerpt)}</p>
          <div class="mt-5 flex items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span class="font-semibold text-slate-900 dark:text-white">${VC.escapeHtml(b.author_name)}</span>
            <span>·</span>
            <span>${VC.escapeHtml(b.author_role)}</span>
            <span>·</span>
            <time datetime="${VC.escapeHtml(b.published_at)}">${VC.escapeHtml(b.published_at)}</time>
          </div>
        </header>

        <div class="max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-xl border border-slate-200/70 dark:border-slate-800 mb-10 aspect-video bg-slate-100 dark:bg-slate-900">
          <img src="${VC.escapeHtml(b.cover_image)}" alt="${VC.escapeHtml(b.title)}" class="w-full h-full object-cover" onerror="this.src='/images/blog-edge-ai.jpg'" />
        </div>

        <div class="max-w-3xl mx-auto vc-prose">${b.content_html}</div>

        <div class="max-w-3xl mx-auto mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap gap-2">
            ${(b.tags || []).map((t) => `<span class="px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">#${VC.escapeHtml(t)}</span>`).join('')}
          </div>
          <a href="/products.html" class="vc-btn-primary text-xs">Explore Shop Deals →</a>
        </div>

        ${
          related?.length
            ? `<section class="max-w-4xl mx-auto mt-16">
                 <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">More Technical Reads</h2>
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                   ${related
                     .map(
                       (r) => `
                     <a href="/blog-post.html?slug=${encodeURIComponent(r.slug)}" class="vc-card vc-card-hover overflow-hidden flex flex-col">
                       <img src="${VC.escapeHtml(r.cover_image)}" alt="${VC.escapeHtml(r.title)}" class="aspect-video object-cover" onerror="this.src='/images/blog-edge-ai.jpg'" />
                       <div class="p-4">
                         <p class="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400 mb-1">${VC.escapeHtml(r.category)} · ${VC.escapeHtml(r.read_time)}</p>
                         <h3 class="font-display font-bold text-base text-slate-900 dark:text-white">${VC.escapeHtml(r.title)}</h3>
                       </div>
                     </a>`
                     )
                     .join('')}
                 </div>
               </section>`
            : ''
        }
      `;
    } catch (err) {
      postWrap.innerHTML = `<div class="vc-card p-10 text-center"><h1 class="font-display font-bold text-xl">Article Not Found</h1><a href="/blogs.html" class="vc-btn-primary mt-4">Back to Blogs</a></div>`;
    }
  }
});
