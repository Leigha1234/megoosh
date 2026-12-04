import {supabase,formatDate} from './config.js';const slug=new URLSearchParams(location.search).get('slug');const msg=document.getElementById('message');if(!slug){msg.textContent='Article not found.';}else{const {data,error}=await supabase.from('website_blog_posts').select('title,content,excerpt,featured_image,published_at,author_name,seo_description').eq('slug',slug).eq('status','published').lte('published_at',new Date().toISOString()).maybeSingle();if(error||!data){document.getElementById('title').textContent='Article not found';msg.textContent=error?.message||'This article is unavailable.';}else{document.title=`${data.title} | megoosh`;document.getElementById('title').textContent=data.title;document.getElementById('meta').textContent=`${data.author_name||'Megoosh'} · ${formatDate(data.published_at)}`;document.getElementById('excerpt').textContent=data.excerpt||'';renderArticle(document.getElementById('body'), data.content);const hero=document.getElementById('hero');if(data.featured_image){hero.src=data.featured_image;hero.classList.remove('hidden');}const meta=document.createElement('meta');meta.name='description';meta.content=data.seo_description||data.excerpt||'';document.head.append(meta);}}

// Keep article content as safe text, promoting only the rescue label to a heading.
function renderArticle(host, content) {
  const source = String(content ?? '');
  const pattern = /^[ \t]*(?:#{1,6}[ \t]+)?(?:\*\*|__)?[‘“"']?(this[’']?\s+week[’']s\s+rescue)[’”"']?(?:\*\*|__)?[ \t]*[:–—-]?[ \t]*/gim;
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    host.append(document.createTextNode(source.slice(cursor, match.index)));
    const heading = document.createElement('h2');
    heading.className = 'rescue-heading';
    heading.textContent = 'This week’s rescue';
    host.append(heading);
    cursor = match.index + match[0].length;
    if (source[cursor] === '\r') cursor++;
    if (source[cursor] === '\n') cursor++;
  }
  host.append(document.createTextNode(source.slice(cursor)));
}
