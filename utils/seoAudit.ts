import { BlogState, SEOAuditResult } from '../types';

export const calculateSEOScore = (blog: BlogState): SEOAuditResult => {
  const issues: SEOAuditResult['issues'] = [];
  let scoreAccumulator = 0;
  let checksCount = 0;

  const title = blog.title || '';
  const shortDescription = blog.shortDescription || '';
  const body = blog.body || '';
  const seoFields = blog.seoFields || {
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    keywords: [],
    ogTitle: '',
    ogDescription: '',
    ogImage: ''
  };

  const addScore = (score: number) => {
    scoreAccumulator += score;
    checksCount++;
  };

  // 1. Title Length (Optimal: 40-70 chars for general optimization)
  const titleLen = title.length;
  let titleScore = 100;
  if (titleLen < 30) { titleScore = 40; issues.push({ severity: 'medium', message: 'Title is too short for search engines.', id: 'title-short' }); }
  else if (titleLen > 70) { titleScore = 70; issues.push({ severity: 'low', message: 'Title is slightly long, might get truncated.', id: 'title-long' }); }
  addScore(titleScore);

  // 2. Meta Description (Optimal: 120-160 chars)
  const metaDesc = seoFields.metaDescription || '';
  const metaDescLen = metaDesc.length;
  let metaDescScore = 100;
  if (metaDescLen === 0) { metaDescScore = 0; issues.push({ severity: 'high', message: 'Meta description is missing.', id: 'meta-desc-missing' }); }
  else if (metaDescLen < 120) { metaDescScore = 60; issues.push({ severity: 'medium', message: 'Meta description is too short.', id: 'meta-desc-short' }); }
  else if (metaDescLen > 160) { metaDescScore = 70; issues.push({ severity: 'low', message: 'Meta description is too long.', id: 'meta-desc-long' }); }
  addScore(metaDescScore);

  // 3. Image Alt Text
  const imgTags: string[] = (body.match(/<img[^>]+>/g) || []);
  const imgsWithAlt = imgTags.filter(img => img.includes('alt=') && !img.includes('alt=""'));
  const bodyAltScore = imgTags.length === 0 ? 100 : Math.round((imgsWithAlt.length / imgTags.length) * 100);
  if (bodyAltScore < 100 && imgTags.length > 0) {
    issues.push({ severity: 'high', message: `${imgTags.length - imgsWithAlt.length} images in body missing alt text.`, id: 'img-alt' });
  }
  addScore(bodyAltScore);

  // 4. Word Count (Aim 600+)
  const textContent = body.replace(/<[^>]*>/g, ' ');
  const wordCount = textContent.split(/\s+/).filter(w => w.length > 0).length;
  let wordCountScore = 100;
  if (wordCount < 300) {
    wordCountScore = 30;
    issues.push({ severity: 'high', message: 'Critical: Content is too thin (under 300 words).', id: 'word-count-low' });
  } else if (wordCount < 600) {
    wordCountScore = 70;
    issues.push({ severity: 'medium', message: 'Consider adding more content (aim for 600+ words).', id: 'word-count-mid' });
  }
  addScore(wordCountScore);

  // 5. Keyword Presence (Simple check against title)
  let keywordScore = 100;
  if (seoFields.keywords.length > 0) {
    const primary = seoFields.keywords[0].toLowerCase();
    if (!title.toLowerCase().includes(primary)) {
      keywordScore = 50;
      issues.push({ severity: 'medium', message: `Primary keyword "${primary}" missing from title.`, id: 'keyword-title' });
    }
  } else {
    keywordScore = 0;
    issues.push({ severity: 'medium', message: 'No keywords defined.', id: 'no-keywords' });
  }
  addScore(keywordScore);

  // 6. Heading Structure
  const headings = (body.match(/<h[1-6][^>]*>/g) || []);
  const hasH1 = body.includes('<h1');
  let headingScore = 100;
  if (hasH1) {
    headingScore -= 50;
    issues.push({ severity: 'medium', message: 'Main content has an H1 tag. H1 should be reserved for the post title (outside body).', id: 'h1-in-body' });
  }
  if (headings.length === 0) {
    headingScore -= 50;
    issues.push({ severity: 'medium', message: 'No subheadings (H2, H3) found in content.', id: 'no-headings' });
  }
  addScore(Math.max(0, headingScore));

  // 7. Links
  const links = (body.match(/<a[^>]+href=[^>]+>/g) || []);
  const internalLinks = links.filter(l => l.includes('childrenkare.com') || l.includes('href="/"') || l.includes('href="/blog'));
  const externalLinks = links.length - internalLinks.length;
  let linkScore = 100;
  if (internalLinks.length === 0) {
    linkScore -= 30;
    issues.push({ severity: 'low', message: 'Add at least one internal link.', id: 'no-internal-links' });
  }
  if (externalLinks === 0) {
    linkScore -= 20;
    issues.push({ severity: 'low', message: 'Consider adding an external authority link.', id: 'no-external-links' });
  }
  addScore(Math.max(0, linkScore));

  // 8. Social Tags
  let socialScore = 100;
  if (!seoFields.ogTitle || !seoFields.ogDescription || !seoFields.ogImage) {
    socialScore = 50;
    issues.push({ severity: 'low', message: 'Incomplete Social Share (OpenGraph) tags.', id: 'social-tags' });
  }
  addScore(socialScore);

  // Calculate Average
  const average = scoreAccumulator / checksCount;
  let grade: SEOAuditResult['overallSEOGrade'] = 'F';
  if (average >= 90) grade = 'A';
  else if (average >= 80) grade = 'B';
  else if (average >= 70) grade = 'C';
  else if (average >= 60) grade = 'D';

  return {
    titleLengthScore: titleScore,
    metaDescriptionScore: metaDescScore,
    keywordPresenceScore: keywordScore,
    headingStructureQuality: headingScore,
    slugReadabilityScore: 100,
    imageAltCompleteness: bodyAltScore,
    externalLinkCount: externalLinks,
    internalLinkCount: internalLinks.length,
    readabilityScore: wordCountScore,
    estimatedWordCount: wordCount,
    canonicalUrlCheck: !!seoFields.canonicalUrl,
    socialTagsScore: socialScore,
    shortDescriptionScore: metaDescScore,
    overallSEOGrade: grade,
    issues,
  };
};