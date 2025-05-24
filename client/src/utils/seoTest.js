// SEO Testing Utility for Liquor Online
// Run this in browser console to test SEO implementation

export const testSEO = () => {
  console.log('🔍 SEO Testing for Liquor Online');
  console.log('================================');
  
  // Test basic meta tags
  const title = document.title;
  const description = document.querySelector('meta[name="description"]')?.content;
  const keywords = document.querySelector('meta[name="keywords"]')?.content;
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  
  console.log('📄 Basic SEO Tags:');
  console.log('Title:', title);
  console.log('Description:', description);
  console.log('Keywords:', keywords);
  console.log('Canonical:', canonical);
  
  // Test Open Graph tags
  const ogTitle = document.querySelector('meta[property="og:title"]')?.content;
  const ogDescription = document.querySelector('meta[property="og:description"]')?.content;
  const ogImage = document.querySelector('meta[property="og:image"]')?.content;
  const ogUrl = document.querySelector('meta[property="og:url"]')?.content;
  
  console.log('\n📱 Open Graph Tags:');
  console.log('OG Title:', ogTitle);
  console.log('OG Description:', ogDescription);
  console.log('OG Image:', ogImage);
  console.log('OG URL:', ogUrl);
  
  // Test Twitter tags
  const twitterTitle = document.querySelector('meta[name="twitter:title"]')?.content;
  const twitterDescription = document.querySelector('meta[name="twitter:description"]')?.content;
  const twitterImage = document.querySelector('meta[name="twitter:image"]')?.content;
  
  console.log('\n🐦 Twitter Tags:');
  console.log('Twitter Title:', twitterTitle);
  console.log('Twitter Description:', twitterDescription);
  console.log('Twitter Image:', twitterImage);
  
  // Test structured data
  const structuredData = document.querySelector('script[type="application/ld+json"]');
  
  console.log('\n🏗️ Structured Data:');
  if (structuredData) {
    try {
      const data = JSON.parse(structuredData.textContent);
      console.log('Structured Data Type:', data['@type']);
      console.log('Structured Data:', data);
    } catch (e) {
      console.log('Error parsing structured data:', e);
    }
  } else {
    console.log('No structured data found');
  }
  
  // SEO Recommendations
  console.log('\n💡 SEO Health Check:');
  
  const issues = [];
  const recommendations = [];
  
  if (!title || title.length < 10) {
    issues.push('Title too short or missing');
  }
  if (title && title.length > 60) {
    recommendations.push('Consider shortening title (currently ' + title.length + ' chars)');
  }
  
  if (!description || description.length < 50) {
    issues.push('Description too short or missing');
  }
  if (description && description.length > 160) {
    recommendations.push('Consider shortening description (currently ' + description.length + ' chars)');
  }
  
  if (!canonical) {
    issues.push('Missing canonical URL');
  }
  
  if (!ogImage) {
    issues.push('Missing Open Graph image');
  }
  
  if (issues.length > 0) {
    console.log('❌ Issues found:');
    issues.forEach(issue => console.log('  -', issue));
  }
  
  if (recommendations.length > 0) {
    console.log('⚠️ Recommendations:');
    recommendations.forEach(rec => console.log('  -', rec));
  }
  
  if (issues.length === 0) {
    console.log('✅ No critical SEO issues found!');
  }
  
  console.log('\n🚀 SEO test complete!');
  
  return {
    title,
    description,
    keywords,
    canonical,
    openGraph: { title: ogTitle, description: ogDescription, image: ogImage, url: ogUrl },
    twitter: { title: twitterTitle, description: twitterDescription, image: twitterImage },
    structuredData: structuredData ? structuredData.textContent : null,
    issues,
    recommendations
  };
};

// Auto-run test if in development
if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
  // Add to window for easy console access
  window.testSEO = testSEO;
  console.log('🔧 SEO testing available! Run testSEO() in console');
} 